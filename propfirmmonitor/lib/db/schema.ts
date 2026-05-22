import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  decimal,
  jsonb,
  serial,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ─── Firms ────────────────────────────────────────────────────────────────────

export const firms = pgTable("firms", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  logoUrl: text("logo_url"),
  websiteUrl: text("website_url"),
  affiliateUrl: text("affiliate_url"),
  affiliateCommissionType: text("affiliate_commission_type").$type<"flat" | "percent" | "recurring">().default("flat"),
  affiliateCommissionValue: decimal("affiliate_commission_value", { precision: 10, scale: 2 }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const firmDetails = pgTable("firm_details", {
  id: serial("id").primaryKey(),
  firmId: integer("firm_id").notNull().references(() => firms.id, { onDelete: "cascade" }),
  maxDrawdownPct: decimal("max_drawdown_pct", { precision: 5, scale: 2 }),
  dailyDrawdownPct: decimal("daily_drawdown_pct", { precision: 5, scale: 2 }),
  profitTargetPct: decimal("profit_target_pct", { precision: 5, scale: 2 }),
  profitTargetPhase2Pct: decimal("profit_target_phase2_pct", { precision: 5, scale: 2 }),
  minTradingDays: integer("min_trading_days"),
  maxTradingDays: integer("max_trading_days"),
  instruments: jsonb("instruments").$type<string[]>().default([]),
  leverage: text("leverage"),
  accountSizes: jsonb("account_sizes").$type<number[]>().default([]),
  evaluationModel: text("evaluation_model").$type<"1-step" | "2-step" | "instant">().default("2-step"),
  payoutSplitPct: integer("payout_split_pct"),
  payoutFrequency: text("payout_frequency"),
  hasFreeRetry: boolean("has_free_retry").default(false),
  countryRestrictions: jsonb("country_restrictions").$type<string[]>().default([]),
  newsTrading: boolean("news_trading").default(false),
  weekendHolding: boolean("weekend_holding").default(false),
  eaAllowed: boolean("ea_allowed").default(true),
  copyTradingAllowed: boolean("copy_trading_allowed").default(false),
  scalingPlan: boolean("scaling_plan").default(false),
  headquartersCountry: text("headquarters_country"),
  founded: integer("founded"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ─── Challenges ───────────────────────────────────────────────────────────────

export const challenges = pgTable("challenges", {
  id: serial("id").primaryKey(),
  firmId: integer("firm_id").notNull().references(() => firms.id, { onDelete: "cascade" }),
  accountSize: integer("account_size").notNull(),
  challengePriceUsd: decimal("challenge_price_usd", { precision: 10, scale: 2 }).notNull(),
  phase: text("phase").$type<"evaluation" | "funded">().default("evaluation"),
  isActive: boolean("is_active").default(true),
});

// ─── Discount Codes ───────────────────────────────────────────────────────────

export const discountCodes = pgTable("discount_codes", {
  id: serial("id").primaryKey(),
  firmId: integer("firm_id").notNull().references(() => firms.id, { onDelete: "cascade" }),
  code: text("code").notNull(),
  discountPct: decimal("discount_pct", { precision: 5, scale: 2 }),
  discountFlatUsd: decimal("discount_flat_usd", { precision: 10, scale: 2 }),
  expiresAt: timestamp("expires_at"),
  isVerified: boolean("is_verified").default(false),
  verifiedAt: timestamp("verified_at"),
  clicks: integer("clicks").default(0),
  conversions: integer("conversions").default(0),
  submittedBy: text("submitted_by"),
  createdAt: timestamp("created_at").defaultNow(),
});

// ─── Affiliate Clicks ─────────────────────────────────────────────────────────

export const affiliateClicks = pgTable("affiliate_clicks", {
  id: serial("id").primaryKey(),
  firmId: integer("firm_id").notNull().references(() => firms.id, { onDelete: "cascade" }),
  sourcePage: text("source_page"),
  utmSource: text("utm_source"),
  utmMedium: text("utm_medium"),
  sessionId: text("session_id"),
  clickedAt: timestamp("clicked_at").defaultNow(),
  convertedAt: timestamp("converted_at"),
}, (t) => [index("idx_affiliate_clicks_firm").on(t.firmId)]);

// ─── Payout Reports ───────────────────────────────────────────────────────────

export const payoutReports = pgTable("payout_reports", {
  id: serial("id").primaryKey(),
  firmId: integer("firm_id").notNull().references(() => firms.id, { onDelete: "cascade" }),
  userId: integer("user_id"),
  amountUsd: decimal("amount_usd", { precision: 10, scale: 2 }),
  daysToPay: integer("days_to_pay"),
  status: text("status").$type<"paid" | "delayed" | "denied" | "pending">().default("pending"),
  verified: boolean("verified").default(false),
  reportDate: timestamp("report_date").defaultNow(),
  notes: text("notes"),
}, (t) => [index("idx_payout_reports_firm").on(t.firmId)]);

// ─── Users ────────────────────────────────────────────────────────────────────

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash"),
  name: text("name"),
  emailVerified: timestamp("email_verified"),
  image: text("image"),
  tradingStyle: text("trading_style"),
  preferredInstruments: jsonb("preferred_instruments").$type<string[]>().default([]),
  maxAccountSize: integer("max_account_size"),
  riskTolerance: text("risk_tolerance").$type<"conservative" | "moderate" | "aggressive">(),
  isAdmin: boolean("is_admin").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const accounts = pgTable("accounts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  provider: text("provider").notNull(),
  providerAccountId: text("provider_account_id").notNull(),
  refreshToken: text("refresh_token"),
  accessToken: text("access_token"),
  expiresAt: integer("expires_at"),
  tokenType: text("token_type"),
  scope: text("scope"),
  idToken: text("id_token"),
  sessionState: text("session_state"),
});

export const sessions = pgTable("sessions", {
  id: serial("id").primaryKey(),
  sessionToken: text("session_token").notNull().unique(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires").notNull(),
});

export const verificationTokens = pgTable("verification_tokens", {
  identifier: text("identifier").notNull(),
  token: text("token").notNull(),
  expires: timestamp("expires").notNull(),
});

// ─── User Funded Accounts ─────────────────────────────────────────────────────

export const userAccounts = pgTable("user_accounts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  firmId: integer("firm_id").notNull().references(() => firms.id, { onDelete: "cascade" }),
  accountSize: integer("account_size").notNull(),
  phase: text("phase").$type<"evaluation" | "funded">().default("evaluation"),
  startingBalance: decimal("starting_balance", { precision: 12, scale: 2 }),
  currentBalance: decimal("current_balance", { precision: 12, scale: 2 }),
  highWaterMark: decimal("high_water_mark", { precision: 12, scale: 2 }),
  currentDrawdownPct: decimal("current_drawdown_pct", { precision: 5, scale: 2 }).default("0"),
  dailyDrawdownUsedPct: decimal("daily_drawdown_used_pct", { precision: 5, scale: 2 }).default("0"),
  drawdownAlertThreshold: integer("drawdown_alert_threshold").default(80),
  dailyAlertThreshold: integer("daily_alert_threshold").default(80),
  notes: text("notes"),
  isActive: boolean("is_active").default(true),
  lastUpdated: timestamp("last_updated").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const accountBalanceHistory = pgTable("account_balance_history", {
  id: serial("id").primaryKey(),
  userAccountId: integer("user_account_id").notNull().references(() => userAccounts.id, { onDelete: "cascade" }),
  balance: decimal("balance", { precision: 12, scale: 2 }).notNull(),
  drawdownPct: decimal("drawdown_pct", { precision: 5, scale: 2 }),
  recordedAt: timestamp("recorded_at").defaultNow(),
});

// ─── Email Subscribers ────────────────────────────────────────────────────────

export const emailSubscribers = pgTable("email_subscribers", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  source: text("source"),
  quizInstruments: jsonb("quiz_instruments").$type<string[]>(),
  quizAccountSize: text("quiz_account_size"),
  isActive: boolean("is_active").default(true),
  subscribedAt: timestamp("subscribed_at").defaultNow(),
});

// ─── Relations ────────────────────────────────────────────────────────────────

export const firmsRelations = relations(firms, ({ one, many }) => ({
  details: one(firmDetails, { fields: [firms.id], references: [firmDetails.firmId] }),
  challenges: many(challenges),
  discountCodes: many(discountCodes),
  affiliateClicks: many(affiliateClicks),
  payoutReports: many(payoutReports),
  userAccounts: many(userAccounts),
}));

export const firmDetailsRelations = relations(firmDetails, ({ one }) => ({
  firm: one(firms, { fields: [firmDetails.firmId], references: [firms.id] }),
}));

export const challengesRelations = relations(challenges, ({ one }) => ({
  firm: one(firms, { fields: [challenges.firmId], references: [firms.id] }),
}));

export const discountCodesRelations = relations(discountCodes, ({ one }) => ({
  firm: one(firms, { fields: [discountCodes.firmId], references: [firms.id] }),
}));

export const payoutReportsRelations = relations(payoutReports, ({ one }) => ({
  firm: one(firms, { fields: [payoutReports.firmId], references: [firms.id] }),
}));

export const usersRelations = relations(users, ({ many }) => ({
  userAccounts: many(userAccounts),
  accounts: many(accounts),
  sessions: many(sessions),
}));

export const userAccountsRelations = relations(userAccounts, ({ one, many }) => ({
  user: one(users, { fields: [userAccounts.userId], references: [users.id] }),
  firm: one(firms, { fields: [userAccounts.firmId], references: [firms.id] }),
  balanceHistory: many(accountBalanceHistory),
}));
