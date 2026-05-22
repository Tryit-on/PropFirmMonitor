import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { payoutReports } from "@/lib/db/schema";
import { z } from "zod";

const schema = z.object({
  firmId: z.number().int().positive(),
  status: z.enum(["paid", "delayed", "denied", "pending"]),
  amountUsd: z.number().positive().nullable().optional(),
  daysToPay: z.number().int().positive().nullable().optional(),
  notes: z.string().max(300).nullable().optional(),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const { firmId, status, amountUsd, daysToPay, notes } = parsed.data;

  await db.insert(payoutReports).values({
    firmId,
    status,
    amountUsd: amountUsd ? String(amountUsd) : null,
    daysToPay: daysToPay ?? null,
    notes: notes ?? null,
    verified: false,
  });

  return NextResponse.json({ success: true });
}
