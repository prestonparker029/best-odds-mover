import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "../../lib/db";

export default async function handler(_req: NextApiRequest, res: NextApiResponse) {
  const picks = await prisma.pick.findMany({ orderBy: { createdAt: "desc" }, take: 5 });
  res.json({ picks });
}
