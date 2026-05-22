import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { discountCodes } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

function isAuthorized(req: NextRequest) {
  const auth = req.headers.get("authorization");
  if (!auth?.startsWith("Basic ")) return false;
  const decoded = Buffer.from(auth.slice(6), "base64").toString();
  const [u, p] = decoded.split(":");
  return u === process.env.ADMIN_USERNAME && p === process.env.ADMIN_PASSWORD;
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ codeId: string }> }
) {
  if (!isAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { codeId } = await params;
  await db
    .update(discountCodes)
    .set({ expiresAt: new Date(), isVerified: false })
    .where(eq(discountCodes.id, parseInt(codeId, 10)));
  return NextResponse.json({ success: true });
}
