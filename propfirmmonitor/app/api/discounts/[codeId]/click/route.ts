import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { discountCodes } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ codeId: string }> }
) {
  const { codeId } = await params;
  await db
    .update(discountCodes)
    .set({ clicks: sql`${discountCodes.clicks} + 1` })
    .where(eq(discountCodes.id, parseInt(codeId, 10)));
  return NextResponse.json({ success: true });
}
