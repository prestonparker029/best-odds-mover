import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "../../lib/db";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).end();
  const { email } = JSON.parse(req.body || "{}");
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ ok:false, error:"Invalid email" });
  try {
    await prisma.subscriber.upsert({
      where: { email },
      update: {},
      create: { email }
    });
    res.json({ ok:true });
  } catch (e:any) {
    res.status(500).json({ ok:false, error:e.message });
  }
}
