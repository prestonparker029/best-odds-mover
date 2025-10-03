import { fetchUniverse, fetchSnapshot, StockSnapshot } from "./datasource";

type Scored = StockSnapshot & { score: number; rationale: string; risks: string; invalidate: string };

function score(s: StockSnapshot): Scored | null {
  // Hard filters
  if (s.fundamentals.marketCap < 2e9) return null;
  if (s.quote.advUsd < 50_000_000) return null;
  if (!(s.tech.above20 && s.tech.above50)) return null;
  if (s.tech.stretchPct > 0.20) return null; // "not >20% extended"

  // Heuristic scoring toward +10% weekly potential
  let score = 0;

  // Relative strength
  score += s.relStr3m * 100; // -20..50 → -20..50 pts

  // Options implied weekly move (8–12% sweet spot)
  if (s.options.weeklyImplMovePct >= 8 && s.options.weeklyImplMovePct <= 12) score += 18;
  else if (s.options.weeklyImplMovePct > 12) score += 12;
  else if (s.options.weeklyImplMovePct >= 6) score += 8;

  // Revisions
  score += Math.max(0, s.fundamentals.revRev * 100);  // up to +15
  score += Math.max(0, s.fundamentals.epsRev * 120);  // up to +24

  // Catalyst within 2 weeks
  if (s.calendar.earningsInDays !== undefined && s.calendar.earningsInDays <= 14) score += 12;

  // ATR vs price (juice but not chaos)
  const atrPct = s.quote.atr / s.quote.price;
  if (atrPct > 0.01 && atrPct < 0.06) score += 10;

  // Structure: HH/HL pattern
  if (s.tech.hhhl) score += 10;

  // Rationale & risks
  const rationale = [
    `RS strong (${s.relStr3m.toFixed(2)})`,
    `Weekly IV move ~${s.options.weeklyImplMovePct.toFixed(1)}%`,
    s.calendar.earningsInDays ? `Earnings in ${s.calendar.earningsInDays}d` : undefined,
    `ATR ~${(atrPct*100).toFixed(1)}%`,
    s.tech.hhhl ? "HH/HL structure" : undefined
  ].filter(Boolean).join(" • ");

  const risks = [
    s.options.weeklyImplMovePct > 12 ? "High IV → gap/whipsaw risk" : undefined,
    s.calendar.earningsInDays ? "Event risk (earnings)" : undefined,
    s.tech.stretchPct > 0.12 ? "Extended from MAs" : undefined
  ].filter(Boolean).join("; ") || "General market risk / headline risk";

  // Simple invalidation: below 20DMA proxy (~-2*ATR)
  const invalidate = `Lose ~2×ATR (~${(2*s.quote.atr).toFixed(2)}) from current structure or close back below 50DMA.`;

  return { ...s, score, rationale, risks, invalidate };
}

export async function runScreen(): Promise<Scored[]> {
  const universe = await fetchUniverse();
  const snapshots = await Promise.all(universe.map(fetchSnapshot));
  const scored = snapshots
    .map(score)
    .filter((x): x is NonNullable<typeof x> => !!x)
    .sort((a,b) => b.score - a.score)
    .slice(0, 5);
  return scored;
}
