import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  userAccounts,
  accountBalanceHistory,
  firmDetails,
  users,
} from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { Resend } from "resend";

function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

const schema = z.object({ balance: z.number().positive() });

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ accountId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = parseInt(session.user.id, 10);
  const { accountId } = await params;
  const id = parseInt(accountId, 10);

  const account = await db.query.userAccounts.findFirst({
    where: and(eq(userAccounts.id, id), eq(userAccounts.userId, userId)),
    with: { firm: { with: { details: true } } },
  });

  if (!account) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const { balance } = parsed.data;
  const starting = parseFloat(account.startingBalance ?? "0");
  const hwm = Math.max(parseFloat(account.highWaterMark ?? "0"), balance);

  const maxDD = parseFloat(account.firm.details?.maxDrawdownPct ?? "0");
  const currentDrawdownPct =
    maxDD > 0 ? String(Math.max(0, ((starting - balance) / starting) * 100)) : "0";

  await db
    .update(userAccounts)
    .set({
      currentBalance: String(balance),
      highWaterMark: String(hwm),
      currentDrawdownPct,
      lastUpdated: new Date(),
    })
    .where(eq(userAccounts.id, id));

  await db.insert(accountBalanceHistory).values({
    userAccountId: id,
    balance: String(balance),
    drawdownPct: currentDrawdownPct,
  });

  // Alert check
  const threshold = account.drawdownAlertThreshold ?? 80;
  if (maxDD > 0) {
    const ddPct = parseFloat(currentDrawdownPct);
    const usedRatio = (ddPct / maxDD) * 100;

    if (usedRatio >= threshold) {
      const user = await db.query.users.findFirst({ where: eq(users.id, userId) });
      const resend = getResend();
      if (user?.email && resend) {
        await resend.emails.send({
          from: "alerts@propfirmmonitor.com",
          to: user.email,
          subject: `⚠️ Drawdown Alert: ${account.firm.name} account at ${ddPct.toFixed(1)}% drawdown`,
          html: `
            <p>Your ${account.firm.name} ${account.accountSize.toLocaleString()} account has reached <strong>${ddPct.toFixed(2)}%</strong> drawdown.</p>
            <p>Max allowed: <strong>${maxDD}%</strong></p>
            <p>You are at <strong>${usedRatio.toFixed(0)}%</strong> of your drawdown limit.</p>
            <p><a href="https://propfirmmonitor.com/dashboard">View your dashboard →</a></p>
          `,
        }).catch(() => {});
      }
    }
  }

  return NextResponse.json({ success: true });
}
