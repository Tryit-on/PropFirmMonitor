import { db } from "@/lib/db";
import { affiliateClicks } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function recordAffiliateClick({
  firmId,
  sourcePage,
  utmSource,
  utmMedium,
  sessionId,
}: {
  firmId: number;
  sourcePage?: string;
  utmSource?: string;
  utmMedium?: string;
  sessionId?: string;
}) {
  await db.insert(affiliateClicks).values({
    firmId,
    sourcePage: sourcePage ?? null,
    utmSource: utmSource ?? null,
    utmMedium: utmMedium ?? null,
    sessionId: sessionId ?? null,
  });
}

export async function getClicksForFirm(firmId: number) {
  return db
    .select()
    .from(affiliateClicks)
    .where(eq(affiliateClicks.firmId, firmId));
}
