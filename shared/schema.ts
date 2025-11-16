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
