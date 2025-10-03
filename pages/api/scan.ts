import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "../../lib/db";
import { runScreen } from "../../lib/screener";
import { sendWeeklyEmail } from "../../lib/email";

function picksHtml(picks: Awaited<ReturnType<typeof runScreen>>) {
  const rows = picks.map(p => `
    <tr>
      <td style="padding:8px;border-bottom:1px solid #eee;"><strong>${p.ticker}</strong></td>
      <td style="padding:8px;border-bottom:1px solid #eee;">${p.rationale}</td>
      <td style="padding:8px;border-bottom:1px solid #eee;">${p.risks}</td>
      <td style="padding:8px;border-bottom:1px solid #eee;">${p.invalidate}</td>
    </tr>`).join("");
  return `
  <h2>Top 5 Weekly +10% Candidates</h2>
  <table cellpadding="0" cellspacing="0" style="border-collapse:collapse;width:100%;font-family:sans-serif;">
    <thead>
      <tr>
        <th align="left" style="padding:8px;border-bottom:2px solid #000;">Ticker</th>
        <th align="left" style="padding:8px;border-bottom:2px solid #000;">Why</th>
        <th align="left" style="padding:8px;border-bottom:2px solid #000;">Risks</th>
        <th align="left" style="padding:8px;border-bottom:2px solid #000;">Invalidation</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  <p style="color:#666;font-size:12px;">Not investment advice. Do your own research.</p>`;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Accept GET for cron, POST for manual run
  if (req.method !== "POST" && req.method !== "GET") return res.status(405).end();
  const picks = await runScreen();

  // Save to DB (for website display)
  for (const p of picks) {
    await prisma.pick.create({
      data: {
        ticker: p.ticker,
        rationale: p.rationale,
        risks: p.risks,
        invalidate: p.invalidate
      }
    });
  }

  // Email subscribers
  const subs = await prisma.subscriber.findMany({ select: { email: true } });
  const html = picksHtml(picks);
  await sendWeeklyEmail(subs.map(s => s.email), "Top 5 +10% Move Candidates (Weekly)", html);

  res.json({ ok:true, picks });
}
