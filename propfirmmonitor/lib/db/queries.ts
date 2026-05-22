import { db } from "./index";
import {
  firms,
  firmDetails,
  challenges,
  discountCodes,
  payoutReports,
  userAccounts,
  emailSubscribers,
} from "./schema";
import { eq, and, gte, lte, sql, desc, asc, inArray } from "drizzle-orm";

// ─── Firms ────────────────────────────────────────────────────────────────────

export async function getAllFirms() {
  return db.query.firms.findMany({
    where: eq(firms.isActive, true),
    with: {
      details: true,
      challenges: { where: eq(challenges.isActive, true) },
    },
    orderBy: asc(firms.name),
  });
}

export async function getFirmBySlug(slug: string) {
  return db.query.firms.findFirst({
    where: and(eq(firms.slug, slug), eq(firms.isActive, true)),
    with: {
      details: true,
      challenges: { where: eq(challenges.isActive, true) },
      discountCodes: {
        where: eq(discountCodes.isVerified, true),
        orderBy: desc(discountCodes.createdAt),
      },
      payoutReports: {
        where: eq(payoutReports.verified, true),
        orderBy: desc(payoutReports.reportDate),
        limit: 20,
      },
    },
  });
}

export async function getFirmById(id: number) {
  return db.query.firms.findFirst({
    where: eq(firms.id, id),
    with: { details: true, challenges: true },
  });
}

export async function getFirmsByIds(ids: number[]) {
  return db.query.firms.findMany({
    where: inArray(firms.id, ids),
    with: { details: true, challenges: { where: eq(challenges.isActive, true) } },
  });
}

export async function getAllFirmsForAdmin() {
  return db.query.firms.findMany({
    with: { details: true, challenges: true },
    orderBy: asc(firms.name),
  });
}

// ─── Payout Reputation ────────────────────────────────────────────────────────

export async function getPayoutStats(firmId: number) {
  const reports = await db
    .select()
    .from(payoutReports)
    .where(and(eq(payoutReports.firmId, firmId), eq(payoutReports.verified, true)));

  if (!reports.length) return { score: null, total: 0, avgDays: null, paidOnTime: 0 };

  const paid = reports.filter((r) => r.status === "paid");
  const score = Math.round((paid.length / reports.length) * 100);
  const days = paid.filter((r) => r.daysToPay !== null).map((r) => r.daysToPay!);
  const avgDays = days.length ? Math.round(days.reduce((a, b) => a + b, 0) / days.length) : null;

  return { score, total: reports.length, avgDays, paidOnTime: paid.length };
}

export async function getAllPayoutStats() {
  const allFirms = await db.select().from(firms).where(eq(firms.isActive, true));
  return Promise.all(
    allFirms.map(async (f) => ({
      firm: f,
      stats: await getPayoutStats(f.id),
    }))
  );
}

// ─── Discount Codes ───────────────────────────────────────────────────────────

export async function getActiveDiscountCodes() {
  return db.query.discountCodes.findMany({
    where: eq(discountCodes.isVerified, true),
    with: { firm: true },
    orderBy: desc(discountCodes.createdAt),
  });
}

export async function getDiscountCodesByFirmSlug(slug: string) {
  const firm = await db.query.firms.findFirst({ where: eq(firms.slug, slug) });
  if (!firm) return [];
  return db.query.discountCodes.findMany({
    where: eq(discountCodes.firmId, firm.id),
    orderBy: [desc(discountCodes.isVerified), desc(discountCodes.createdAt)],
  });
}

export async function getPendingDiscountCodes() {
  return db.query.discountCodes.findMany({
    where: eq(discountCodes.isVerified, false),
    with: { firm: true },
    orderBy: desc(discountCodes.createdAt),
  });
}

// ─── User Accounts ────────────────────────────────────────────────────────────

export async function getUserAccounts(userId: number) {
  return db.query.userAccounts.findMany({
    where: and(eq(userAccounts.userId, userId), eq(userAccounts.isActive, true)),
    with: {
      firm: { with: { details: true } },
      balanceHistory: { orderBy: (h, { desc }) => [desc(h.recordedAt)], limit: 30 },
    },
  });
}

// ─── Email Subscribers ────────────────────────────────────────────────────────

export async function addEmailSubscriber(
  email: string,
  source: string,
  quizData?: { instruments?: string[]; accountSize?: string }
) {
  await db
    .insert(emailSubscribers)
    .values({
      email,
      source,
      quizInstruments: quizData?.instruments ?? null,
      quizAccountSize: quizData?.accountSize ?? null,
    })
    .onConflictDoNothing();
}
