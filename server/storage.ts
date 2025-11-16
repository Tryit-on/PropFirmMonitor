import {
  accounts,
  trades,
  propFirmConfigs,
  challenges,
  aiWarnings,
  type Account,
  type InsertAccount,
  type Trade,
  type InsertTrade,
  type PropFirmConfig,
  type InsertPropFirmConfig,
  type Challenge,
  type InsertChallenge,
  type AiWarning,
  type InsertAiWarning,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // Accounts
  getAccounts(): Promise<Account[]>;
  getAccount(id: string): Promise<Account | undefined>;
  createAccount(account: InsertAccount): Promise<Account>;
  updateAccount(id: string, account: Partial<InsertAccount>): Promise<Account | undefined>;
  deleteAccount(id: string): Promise<void>;

  // Trades
  getTrades(accountId: string): Promise<Trade[]>;
  getTrade(id: string): Promise<Trade | undefined>;
  createTrade(trade: InsertTrade): Promise<Trade>;
  updateTrade(id: string, trade: Partial<InsertTrade>): Promise<Trade | undefined>;
  deleteTrade(id: string): Promise<void>;

  // Prop Firm Configs
  getPropFirmConfigs(): Promise<PropFirmConfig[]>;
  getPropFirmConfig(id: string): Promise<PropFirmConfig | undefined>;
  createPropFirmConfig(config: InsertPropFirmConfig): Promise<PropFirmConfig>;

  // Challenges
  getChallenges(accountId: string): Promise<Challenge[]>;
  getChallenge(id: string): Promise<Challenge | undefined>;
  createChallenge(challenge: InsertChallenge): Promise<Challenge>;
  updateChallenge(id: string, challenge: Partial<InsertChallenge>): Promise<Challenge | undefined>;

  // AI Warnings
  getWarnings(accountId: string): Promise<AiWarning[]>;
  createWarning(warning: InsertAiWarning): Promise<AiWarning>;
  dismissWarning(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Accounts
  async getAccounts(): Promise<Account[]> {
    return await db.select().from(accounts).orderBy(desc(accounts.createdAt));
  }

  async getAccount(id: string): Promise<Account | undefined> {
    const [account] = await db.select().from(accounts).where(eq(accounts.id, id));
    return account || undefined;
  }

  async createAccount(insertAccount: InsertAccount): Promise<Account> {
    const [account] = await db
      .insert(accounts)
      .values(insertAccount)
      .returning();
    return account;
  }

  async updateAccount(id: string, updateData: Partial<InsertAccount>): Promise<Account | undefined> {
    const [account] = await db
      .update(accounts)
      .set(updateData)
      .where(eq(accounts.id, id))
      .returning();
    return account || undefined;
  }

  async deleteAccount(id: string): Promise<void> {
    await db.delete(accounts).where(eq(accounts.id, id));
  }

  // Trades
  async getTrades(accountId: string): Promise<Trade[]> {
    return await db
      .select()
      .from(trades)
      .where(eq(trades.accountId, accountId))
      .orderBy(desc(trades.openedAt));
  }

  async getTrade(id: string): Promise<Trade | undefined> {
    const [trade] = await db.select().from(trades).where(eq(trades.id, id));
    return trade || undefined;
  }

  async createTrade(insertTrade: InsertTrade): Promise<Trade> {
    const [trade] = await db
      .insert(trades)
      .values(insertTrade)
      .returning();
    return trade;
  }

  async updateTrade(id: string, updateData: Partial<InsertTrade>): Promise<Trade | undefined> {
    const [trade] = await db
      .update(trades)
      .set(updateData)
      .where(eq(trades.id, id))
      .returning();
    return trade || undefined;
  }

  async deleteTrade(id: string): Promise<void> {
    await db.delete(trades).where(eq(trades.id, id));
  }

  // Prop Firm Configs
  async getPropFirmConfigs(): Promise<PropFirmConfig[]> {
    return await db.select().from(propFirmConfigs);
  }

  async getPropFirmConfig(id: string): Promise<PropFirmConfig | undefined> {
    const [config] = await db.select().from(propFirmConfigs).where(eq(propFirmConfigs.id, id));
    return config || undefined;
  }

  async createPropFirmConfig(insertConfig: InsertPropFirmConfig): Promise<PropFirmConfig> {
    const [config] = await db
      .insert(propFirmConfigs)
      .values(insertConfig)
      .returning();
    return config;
  }

  // Challenges
  async getChallenges(accountId: string): Promise<Challenge[]> {
    return await db
      .select()
      .from(challenges)
      .where(eq(challenges.accountId, accountId))
      .orderBy(desc(challenges.startDate));
  }

  async getChallenge(id: string): Promise<Challenge | undefined> {
    const [challenge] = await db.select().from(challenges).where(eq(challenges.id, id));
    return challenge || undefined;
  }

  async createChallenge(insertChallenge: InsertChallenge): Promise<Challenge> {
    const [challenge] = await db
      .insert(challenges)
      .values(insertChallenge)
      .returning();
    return challenge;
  }

  async updateChallenge(id: string, updateData: Partial<InsertChallenge>): Promise<Challenge | undefined> {
    const [challenge] = await db
      .update(challenges)
      .set(updateData)
      .where(eq(challenges.id, id))
      .returning();
    return challenge || undefined;
  }

  // AI Warnings
  async getWarnings(accountId: string): Promise<AiWarning[]> {
    return await db
      .select()
      .from(aiWarnings)
      .where(eq(aiWarnings.accountId, accountId))
      .orderBy(desc(aiWarnings.createdAt));
  }

  async createWarning(insertWarning: InsertAiWarning): Promise<AiWarning> {
    const [warning] = await db
      .insert(aiWarnings)
      .values(insertWarning)
      .returning();
    return warning;
  }

  async dismissWarning(id: string): Promise<void> {
    await db
      .update(aiWarnings)
      .set({ dismissed: true })
      .where(eq(aiWarnings.id, id));
  }
}

export const storage = new DatabaseStorage();
