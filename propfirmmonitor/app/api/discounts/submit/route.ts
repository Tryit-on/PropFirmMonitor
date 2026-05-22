import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { discountCodes } from "@/lib/db/schema";
import { z } from "zod";

const schema = z.object({
  firmId: z.number().int().positive(),
  code: z.string().min(2).max(50),
  discountPct: z.string().optional(),
  expiresAt: z.string().optional(),
  submittedBy: z.string().max(100).optional(),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const { firmId, code, discountPct, expiresAt, submittedBy } = parsed.data;

  await db.insert(discountCodes).values({
    firmId,
    code: code.toUpperCase().trim(),
    discountPct: discountPct || null,
    expiresAt: expiresAt ? new Date(expiresAt) : null,
    submittedBy: submittedBy || null,
    isVerified: false,
  });

  return NextResponse.json({ success: true });
}
