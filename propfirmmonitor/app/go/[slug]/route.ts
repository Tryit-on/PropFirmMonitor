import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { firms, affiliateClicks } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { nanoid } from "nanoid";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const firm = await db.query.firms.findFirst({
    where: eq(firms.slug, slug),
  });

  if (!firm?.affiliateUrl) {
    return NextResponse.redirect(new URL("/firms", req.url));
  }

  const cookieStore = await cookies();
  let sessionId = cookieStore.get("pfm_session")?.value;
  if (!sessionId) sessionId = nanoid(16);

  const url = new URL(req.url);
  const source = url.searchParams.get("source") ?? url.searchParams.get("utm_source") ?? null;
  const medium = url.searchParams.get("utm_medium") ?? null;
  const referer = req.headers.get("referer");
  const sourcePage = referer ? new URL(referer).pathname : source;

  await db.insert(affiliateClicks).values({
    firmId: firm.id,
    sourcePage,
    utmSource: source,
    utmMedium: medium,
    sessionId,
  });

  const response = NextResponse.redirect(firm.affiliateUrl, 302);
  response.cookies.set("pfm_session", sessionId, {
    maxAge: 60 * 60 * 24 * 30,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });

  return response;
}
