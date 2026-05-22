import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { userAccounts, firmDetails, accountBalanceHistory } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";

const schema = z.object({
  firmId: z.number().int().positive(),
  accountSize: z.number().int().positive(),
  phase: z.enum(["evaluation", "funded"]),
  startingBalance: z.number().positive(),
  currentBalance: z.number().positive(),
  drawdownAlertThreshold: z.number().int().min(50).max(100).default(80),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = parseInt(session.user.id, 10);
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const { firmId, accountSize, phase, startingBalance, currentBalance, drawdownAlertThreshold } =
    parsed.data;

  const details = await db.query.firmDetails.findFirst({
    where: eq(firmDetails.firmId, firmId),
  });

  const maxDD = parseFloat(details?.maxDrawdownPct ?? "0");
  const currentDrawdownPct =
    maxDD > 0
      ? String(Math.max(0, ((startingBalance - currentBalance) / startingBalance) * 100))
      : "0";

  const [account] = await db
    .insert(userAccounts)
    .values({
      userId,
      firmId,
      accountSize,
      phase,
      startingBalance: String(startingBalance),
      currentBalance: String(currentBalance),
      highWaterMark: String(Math.max(startingBalance, currentBalance)),
      currentDrawdownPct,
      dailyDrawdownUsedPct: "0",
      drawdownAlertThreshold,
    })
    .returning();

  await db.insert(accountBalanceHistory).values({
    userAccountId: account.id,
    balance: String(currentBalance),
    drawdownPct: currentDrawdownPct,
  });

  return NextResponse.json({ success: true, accountId: account.id });
}
