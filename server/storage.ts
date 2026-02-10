import {
  accounts,
  trades,
  propFirmConfigs,
  challenges,
  aiWarnings,
  notifications,
  teams,
  teamMembers,
  teamInvites,
  aiAnalyticsReports,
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
  type Notification,
  type InsertNotification,
  type Team,
  type InsertTeam,
  type TeamMember,
  type InsertTeamMember,
  type TeamInvite,
  type InsertTeamInvite,
  type AiAnalyticsReport,
  type InsertAiAnalyticsReport,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";

export interface IStorage {
  getAccounts(): Promise<Account[]>;
  getAccount(id: string): Promise<Account | undefined>;
  createAccount(account: InsertAccount): Promise<Account>;
  updateAccount(id: string, account: Partial<InsertAccount>): Promise<Account | undefined>;
  deleteAccount(id: string): Promise<void>;

  getTrades(accountId: string): Promise<Trade[]>;
  getTrade(id: string): Promise<Trade | undefined>;
  createTrade(trade: InsertTrade): Promise<Trade>;
  updateTrade(id: string, trade: Partial<InsertTrade>): Promise<Trade | undefined>;
  deleteTrade(id: string): Promise<void>;

  getPropFirmConfigs(): Promise<PropFirmConfig[]>;
  getPropFirmConfig(id: string): Promise<PropFirmConfig | undefined>;
  createPropFirmConfig(config: InsertPropFirmConfig): Promise<PropFirmConfig>;

  getChallenges(accountId: string): Promise<Challenge[]>;
  getChallenge(id: string): Promise<Challenge | undefined>;
  createChallenge(challenge: InsertChallenge): Promise<Challenge>;
  updateChallenge(id: string, challenge: Partial<InsertChallenge>): Promise<Challenge | undefined>;

  getWarnings(accountId: string): Promise<AiWarning[]>;
  createWarning(warning: InsertAiWarning): Promise<AiWarning>;
  dismissWarning(id: string): Promise<void>;

  getNotifications(): Promise<Notification[]>;
  getUnreadNotificationCount(): Promise<number>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationRead(id: string): Promise<void>;
  markAllNotificationsRead(): Promise<void>;

  getTeams(): Promise<Team[]>;
  getTeam(id: string): Promise<Team | undefined>;
  createTeam(team: InsertTeam): Promise<Team>;
  deleteTeam(id: string): Promise<void>;
  getTeamMembers(teamId: string): Promise<TeamMember[]>;
  addTeamMember(member: InsertTeamMember): Promise<TeamMember>;
  removeTeamMember(id: string): Promise<void>;
  updateTeamMemberRole(id: string, role: string): Promise<TeamMember | undefined>;
  getTeamInvites(teamId: string): Promise<TeamInvite[]>;
  createTeamInvite(invite: InsertTeamInvite): Promise<TeamInvite>;
  updateTeamInviteStatus(id: string, status: string): Promise<TeamInvite | undefined>;

  getAiAnalyticsReports(accountId: string): Promise<AiAnalyticsReport[]>;
  createAiAnalyticsReport(report: InsertAiAnalyticsReport): Promise<AiAnalyticsReport>;
}

export class DatabaseStorage implements IStorage {
  async getAccounts(): Promise<Account[]> {
    return await db.select().from(accounts).orderBy(desc(accounts.createdAt));
  }

  async getAccount(id: string): Promise<Account | undefined> {
    const [account] = await db.select().from(accounts).where(eq(accounts.id, id));
    return account || undefined;
  }

  async createAccount(insertAccount: InsertAccount): Promise<Account> {
    const [account] = await db.insert(accounts).values(insertAccount).returning();
    return account;
  }

  async updateAccount(id: string, updateData: Partial<InsertAccount>): Promise<Account | undefined> {
    const [account] = await db.update(accounts).set(updateData).where(eq(accounts.id, id)).returning();
    return account || undefined;
  }

  async deleteAccount(id: string): Promise<void> {
    await db.delete(accounts).where(eq(accounts.id, id));
  }

  async getTrades(accountId: string): Promise<Trade[]> {
    return await db.select().from(trades).where(eq(trades.accountId, accountId)).orderBy(desc(trades.openedAt));
  }

  async getTrade(id: string): Promise<Trade | undefined> {
    const [trade] = await db.select().from(trades).where(eq(trades.id, id));
    return trade || undefined;
  }

  async createTrade(insertTrade: InsertTrade): Promise<Trade> {
    const [trade] = await db.insert(trades).values(insertTrade).returning();
    return trade;
  }

  async updateTrade(id: string, updateData: Partial<InsertTrade>): Promise<Trade | undefined> {
    const [trade] = await db.update(trades).set(updateData).where(eq(trades.id, id)).returning();
    return trade || undefined;
  }

  async deleteTrade(id: string): Promise<void> {
    await db.delete(trades).where(eq(trades.id, id));
  }

  async getPropFirmConfigs(): Promise<PropFirmConfig[]> {
    return await db.select().from(propFirmConfigs);
  }

  async getPropFirmConfig(id: string): Promise<PropFirmConfig | undefined> {
    const [config] = await db.select().from(propFirmConfigs).where(eq(propFirmConfigs.id, id));
    return config || undefined;
  }

  async createPropFirmConfig(insertConfig: InsertPropFirmConfig): Promise<PropFirmConfig> {
    const [config] = await db.insert(propFirmConfigs).values(insertConfig).returning();
    return config;
  }

  async getChallenges(accountId: string): Promise<Challenge[]> {
    return await db.select().from(challenges).where(eq(challenges.accountId, accountId)).orderBy(desc(challenges.startDate));
  }

  async getChallenge(id: string): Promise<Challenge | undefined> {
    const [challenge] = await db.select().from(challenges).where(eq(challenges.id, id));
    return challenge || undefined;
  }

  async createChallenge(insertChallenge: InsertChallenge): Promise<Challenge> {
    const [challenge] = await db.insert(challenges).values(insertChallenge).returning();
    return challenge;
  }

  async updateChallenge(id: string, updateData: Partial<InsertChallenge>): Promise<Challenge | undefined> {
    const [challenge] = await db.update(challenges).set(updateData).where(eq(challenges.id, id)).returning();
    return challenge || undefined;
  }

  async getWarnings(accountId: string): Promise<AiWarning[]> {
    return await db.select().from(aiWarnings).where(eq(aiWarnings.accountId, accountId)).orderBy(desc(aiWarnings.createdAt));
  }

  async createWarning(insertWarning: InsertAiWarning): Promise<AiWarning> {
    const [warning] = await db.insert(aiWarnings).values(insertWarning).returning();
    return warning;
  }

  async dismissWarning(id: string): Promise<void> {
    await db.update(aiWarnings).set({ dismissed: true }).where(eq(aiWarnings.id, id));
  }

  async getNotifications(): Promise<Notification[]> {
    return await db.select().from(notifications).orderBy(desc(notifications.createdAt)).limit(50);
  }

  async getUnreadNotificationCount(): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` }).from(notifications).where(eq(notifications.read, false));
    return Number(result[0]?.count || 0);
  }

  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const [notification] = await db.insert(notifications).values(insertNotification).returning();
    return notification;
  }

  async markNotificationRead(id: string): Promise<void> {
    await db.update(notifications).set({ read: true }).where(eq(notifications.id, id));
  }

  async markAllNotificationsRead(): Promise<void> {
    await db.update(notifications).set({ read: true }).where(eq(notifications.read, false));
  }

  async getTeams(): Promise<Team[]> {
    return await db.select().from(teams).orderBy(desc(teams.createdAt));
  }

  async getTeam(id: string): Promise<Team | undefined> {
    const [team] = await db.select().from(teams).where(eq(teams.id, id));
    return team || undefined;
  }

  async createTeam(insertTeam: InsertTeam): Promise<Team> {
    const [team] = await db.insert(teams).values(insertTeam).returning();
    return team;
  }

  async deleteTeam(id: string): Promise<void> {
    await db.delete(teams).where(eq(teams.id, id));
  }

  async getTeamMembers(teamId: string): Promise<TeamMember[]> {
    return await db.select().from(teamMembers).where(eq(teamMembers.teamId, teamId));
  }

  async addTeamMember(insertMember: InsertTeamMember): Promise<TeamMember> {
    const [member] = await db.insert(teamMembers).values(insertMember).returning();
    return member;
  }

  async removeTeamMember(id: string): Promise<void> {
    await db.delete(teamMembers).where(eq(teamMembers.id, id));
  }

  async updateTeamMemberRole(id: string, role: string): Promise<TeamMember | undefined> {
    const [member] = await db.update(teamMembers).set({ role }).where(eq(teamMembers.id, id)).returning();
    return member || undefined;
  }

  async getTeamInvites(teamId: string): Promise<TeamInvite[]> {
    return await db.select().from(teamInvites).where(eq(teamInvites.teamId, teamId)).orderBy(desc(teamInvites.createdAt));
  }

  async createTeamInvite(insertInvite: InsertTeamInvite): Promise<TeamInvite> {
    const [invite] = await db.insert(teamInvites).values(insertInvite).returning();
    return invite;
  }

  async updateTeamInviteStatus(id: string, status: string): Promise<TeamInvite | undefined> {
    const [invite] = await db.update(teamInvites).set({ status }).where(eq(teamInvites.id, id)).returning();
    return invite || undefined;
  }

  async getAiAnalyticsReports(accountId: string): Promise<AiAnalyticsReport[]> {
    return await db.select().from(aiAnalyticsReports).where(eq(aiAnalyticsReports.accountId, accountId)).orderBy(desc(aiAnalyticsReports.createdAt));
  }

  async createAiAnalyticsReport(insertReport: InsertAiAnalyticsReport): Promise<AiAnalyticsReport> {
    const [report] = await db.insert(aiAnalyticsReports).values(insertReport).returning();
    return report;
  }
}

export const storage = new DatabaseStorage();
