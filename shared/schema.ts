import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const accounts = pgTable("accounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  propFirm: text("prop_firm").notNull(),
  accountType: text("account_type").notNull(),
  initialBalance: decimal("initial_balance", { precision: 12, scale: 2 }).notNull(),
  currentBalance: decimal("current_balance", { precision: 12, scale: 2 }).notNull(),
  maxDailyLoss: decimal("max_daily_loss", { precision: 12, scale: 2 }).notNull(),
  maxTotalDrawdown: decimal("max_total_drawdown", { precision: 12, scale: 2 }).notNull(),
  profitTarget: decimal("profit_target", { precision: 12, scale: 2 }),
  status: text("status").notNull().default("active"),
  phase: integer("phase").default(1),
  daysRemaining: integer("days_remaining"),
  teamId: varchar("team_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const trades = pgTable("trades", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  accountId: varchar("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
  symbol: text("symbol").notNull(),
  direction: text("direction").notNull(),
  lotSize: decimal("lot_size", { precision: 10, scale: 2 }).notNull(),
  entryPrice: decimal("entry_price", { precision: 12, scale: 5 }).notNull(),
  exitPrice: decimal("exit_price", { precision: 12, scale: 5 }),
  stopLoss: decimal("stop_loss", { precision: 12, scale: 5 }),
  takeProfit: decimal("take_profit", { precision: 12, scale: 5 }),
  profitLoss: decimal("profit_loss", { precision: 12, scale: 2 }),
  status: text("status").notNull().default("open"),
  openedAt: timestamp("opened_at").notNull().defaultNow(),
  closedAt: timestamp("closed_at"),
});

export const propFirmConfigs = pgTable("prop_firm_configs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  maxDailyLossPercent: decimal("max_daily_loss_percent", { precision: 5, scale: 2 }).notNull(),
  maxTotalDrawdownPercent: decimal("max_total_drawdown_percent", { precision: 5, scale: 2 }).notNull(),
  profitTargetPercent: decimal("profit_target_percent", { precision: 5, scale: 2 }),
  minTradingDays: integer("min_trading_days"),
  maxTradingDays: integer("max_trading_days"),
  rules: jsonb("rules"),
});

export const challenges = pgTable("challenges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  accountId: varchar("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
  phase: integer("phase").notNull(),
  startDate: timestamp("start_date").notNull().defaultNow(),
  endDate: timestamp("end_date"),
  status: text("status").notNull().default("active"),
  profitTarget: decimal("profit_target", { precision: 12, scale: 2 }).notNull(),
  currentProfit: decimal("current_profit", { precision: 12, scale: 2 }).notNull().default("0"),
  tradingDays: integer("trading_days").notNull().default(0),
  requirements: jsonb("requirements"),
});

export const aiWarnings = pgTable("ai_warnings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  accountId: varchar("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
  warningType: text("warning_type").notNull(),
  severity: text("severity").notNull(),
  message: text("message").notNull(),
  recommendation: text("recommendation"),
  dismissed: boolean("dismissed").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  severity: text("severity").notNull().default("info"),
  accountId: varchar("account_id"),
  read: boolean("read").notNull().default(false),
  data: jsonb("data"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const teams = pgTable("teams", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const teamMembers = pgTable("team_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  teamId: varchar("team_id").notNull().references(() => teams.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  email: text("email").notNull(),
  role: text("role").notNull().default("trader"),
  joinedAt: timestamp("joined_at").notNull().defaultNow(),
});

export const teamInvites = pgTable("team_invites", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  teamId: varchar("team_id").notNull().references(() => teams.id, { onDelete: "cascade" }),
  email: text("email").notNull(),
  role: text("role").notNull().default("trader"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const aiAnalyticsReports = pgTable("ai_analytics_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  accountId: varchar("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
  reportType: text("report_type").notNull(),
  summary: text("summary").notNull(),
  insights: jsonb("insights"),
  recommendations: jsonb("recommendations"),
  metrics: jsonb("metrics"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Relations
export const accountsRelations = relations(accounts, ({ many }) => ({
  trades: many(trades),
  challenges: many(challenges),
  warnings: many(aiWarnings),
}));

export const tradesRelations = relations(trades, ({ one }) => ({
  account: one(accounts, {
    fields: [trades.accountId],
    references: [accounts.id],
  }),
}));

export const challengesRelations = relations(challenges, ({ one }) => ({
  account: one(accounts, {
    fields: [challenges.accountId],
    references: [accounts.id],
  }),
}));

export const aiWarningsRelations = relations(aiWarnings, ({ one }) => ({
  account: one(accounts, {
    fields: [aiWarnings.accountId],
    references: [accounts.id],
  }),
}));

export const teamsRelations = relations(teams, ({ many }) => ({
  members: many(teamMembers),
  invites: many(teamInvites),
}));

export const teamMembersRelations = relations(teamMembers, ({ one }) => ({
  team: one(teams, {
    fields: [teamMembers.teamId],
    references: [teams.id],
  }),
}));

export const teamInvitesRelations = relations(teamInvites, ({ one }) => ({
  team: one(teams, {
    fields: [teamInvites.teamId],
    references: [teams.id],
  }),
}));

// Insert schemas
export const insertAccountSchema = createInsertSchema(accounts).omit({
  id: true,
  createdAt: true,
});

export const insertTradeSchema = createInsertSchema(trades).omit({
  id: true,
  openedAt: true,
});

export const insertPropFirmConfigSchema = createInsertSchema(propFirmConfigs).omit({
  id: true,
});

export const insertChallengeSchema = createInsertSchema(challenges).omit({
  id: true,
  startDate: true,
});

export const insertAiWarningSchema = createInsertSchema(aiWarnings).omit({
  id: true,
  createdAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export const insertTeamSchema = createInsertSchema(teams).omit({
  id: true,
  createdAt: true,
});

export const insertTeamMemberSchema = createInsertSchema(teamMembers).omit({
  id: true,
  joinedAt: true,
});

export const insertTeamInviteSchema = createInsertSchema(teamInvites).omit({
  id: true,
  createdAt: true,
});

export const insertAiAnalyticsReportSchema = createInsertSchema(aiAnalyticsReports).omit({
  id: true,
  createdAt: true,
});

// Types
export type Account = typeof accounts.$inferSelect;
export type InsertAccount = z.infer<typeof insertAccountSchema>;
export type Trade = typeof trades.$inferSelect;
export type InsertTrade = z.infer<typeof insertTradeSchema>;
export type PropFirmConfig = typeof propFirmConfigs.$inferSelect;
export type InsertPropFirmConfig = z.infer<typeof insertPropFirmConfigSchema>;
export type Challenge = typeof challenges.$inferSelect;
export type InsertChallenge = z.infer<typeof insertChallengeSchema>;
export type AiWarning = typeof aiWarnings.$inferSelect;
export type InsertAiWarning = z.infer<typeof insertAiWarningSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Team = typeof teams.$inferSelect;
export type InsertTeam = z.infer<typeof insertTeamSchema>;
export type TeamMember = typeof teamMembers.$inferSelect;
export type InsertTeamMember = z.infer<typeof insertTeamMemberSchema>;
export type TeamInvite = typeof teamInvites.$inferSelect;
export type InsertTeamInvite = z.infer<typeof insertTeamInviteSchema>;
export type AiAnalyticsReport = typeof aiAnalyticsReports.$inferSelect;
export type InsertAiAnalyticsReport = z.infer<typeof insertAiAnalyticsReportSchema>;
