import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { emailSubscribers } from "@/lib/db/schema";
import { z } from "zod";

const schema = z.object({
  email: z.string().email(),
  source: z.string().max(50).optional(),
  instruments: z.array(z.string()).optional(),
  accountSize: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  const { email, source, instruments, accountSize } = parsed.data;

  await db
    .insert(emailSubscribers)
    .values({
      email,
      source: source ?? null,
      quizInstruments: instruments ?? null,
      quizAccountSize: accountSize ?? null,
    })
    .onConflictDoNothing();

  return NextResponse.json({ success: true });
}
