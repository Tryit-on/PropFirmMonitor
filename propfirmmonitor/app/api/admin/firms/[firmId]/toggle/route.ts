import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { firms } from "@/lib/db/schema";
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
  { params }: { params: Promise<{ firmId: string }> }
) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { firmId } = await params;
  const id = parseInt(firmId, 10);

  const [firm] = await db.select().from(firms).where(eq(firms.id, id));
  if (!firm) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await db.update(firms).set({ isActive: !firm.isActive }).where(eq(firms.id, id));

  return NextResponse.json({ success: true });
}
