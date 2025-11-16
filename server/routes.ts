import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertAccountSchema, insertTradeSchema, insertChallengeSchema, insertAiWarningSchema } from "@shared/schema";
import { analyzeRisk } from "./openai-service";
import { calculateAccountMetrics } from "./metrics-service";

export async function registerRoutes(app: Express): Promise<Server> {
  // Account routes
  app.get("/api/accounts", async (req, res) => {
    try {
      const accounts = await storage.getAccounts();
      res.json(accounts);
    } catch (error) {
      console.error("Error fetching accounts:", error);
      res.status(500).json({ error: "Failed to fetch accounts" });
    }
  });

  app.get("/api/accounts/:id", async (req, res) => {
    try {
      const account = await storage.getAccount(req.params.id);
      if (!account) {
        return res.status(404).json({ error: "Account not found" });
      }
      res.json(account);
    } catch (error) {
      console.error("Error fetching account:", error);
      res.status(500).json({ error: "Failed to fetch account" });
    }
  });

  app.post("/api/accounts", async (req, res) => {
    try {
      const validatedData = insertAccountSchema.parse(req.body);
      const account = await storage.createAccount(validatedData);
      res.status(201).json(account);
    } catch (error) {
      console.error("Error creating account:", error);
      res.status(400).json({ error: "Invalid account data" });
    }
  });

  app.put("/api/accounts/:id", async (req, res) => {
    try {
      const account = await storage.updateAccount(req.params.id, req.body);
      if (!account) {
        return res.status(404).json({ error: "Account not found" });
      }
      res.json(account);
    } catch (error) {
      console.error("Error updating account:", error);
      res.status(500).json({ error: "Failed to update account" });
    }
  });

  app.delete("/api/accounts/:id", async (req, res) => {
    try {
      await storage.deleteAccount(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting account:", error);
      res.status(500).json({ error: "Failed to delete account" });
    }
  });

  // Trade routes
  app.get("/api/trades", async (req, res) => {
    try {
      const accountId = req.query.accountId as string;
      if (!accountId) {
        return res.status(400).json({ error: "accountId query parameter is required" });
      }
      const trades = await storage.getTrades(accountId);
      res.json(trades);
    } catch (error) {
      console.error("Error fetching trades:", error);
      res.status(500).json({ error: "Failed to fetch trades" });
    }
  });

  app.post("/api/trades", async (req, res) => {
    try {
      const validatedData = insertTradeSchema.parse(req.body);
      const trade = await storage.createTrade(validatedData);
      
      // Update account balance if trade is closed
      if (validatedData.status === "closed" && validatedData.profitLoss) {
        const account = await storage.getAccount(validatedData.accountId);
        if (account) {
          const newBalance = parseFloat(account.currentBalance) + parseFloat(validatedData.profitLoss);
          await storage.updateAccount(validatedData.accountId, {
            currentBalance: newBalance.toString(),
          });
        }
      }
      
      res.status(201).json(trade);
    } catch (error) {
      console.error("Error creating trade:", error);
      res.status(400).json({ error: "Invalid trade data" });
    }
  });

  app.put("/api/trades/:id", async (req, res) => {
    try {
      const existingTrade = await storage.getTrade(req.params.id);
      if (!existingTrade) {
        return res.status(404).json({ error: "Trade not found" });
      }

      const trade = await storage.updateTrade(req.params.id, req.body);
      
      // Update account balance if trade is being closed
      if (req.body.status === "closed" && req.body.profitLoss && existingTrade.status !== "closed") {
        const account = await storage.getAccount(existingTrade.accountId);
        if (account) {
          const newBalance = parseFloat(account.currentBalance) + parseFloat(req.body.profitLoss);
          await storage.updateAccount(existingTrade.accountId, {
            currentBalance: newBalance.toString(),
          });
        }
      }
      
      res.json(trade);
    } catch (error) {
      console.error("Error updating trade:", error);
      res.status(500).json({ error: "Failed to update trade" });
    }
  });

  app.delete("/api/trades/:id", async (req, res) => {
    try {
      await storage.deleteTrade(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting trade:", error);
      res.status(500).json({ error: "Failed to delete trade" });
    }
  });

  // Challenge routes
  app.get("/api/challenges", async (req, res) => {
    try {
      const accountId = req.query.accountId as string;
      if (!accountId) {
        return res.status(400).json({ error: "accountId query parameter is required" });
      }
      const challenges = await storage.getChallenges(accountId);
      res.json(challenges);
    } catch (error) {
      console.error("Error fetching challenges:", error);
      res.status(500).json({ error: "Failed to fetch challenges" });
    }
  });

  app.post("/api/challenges", async (req, res) => {
    try {
      const validatedData = insertChallengeSchema.parse(req.body);
      const challenge = await storage.createChallenge(validatedData);
      res.status(201).json(challenge);
    } catch (error) {
      console.error("Error creating challenge:", error);
      res.status(400).json({ error: "Invalid challenge data" });
    }
  });

  app.put("/api/challenges/:id", async (req, res) => {
    try {
      const challenge = await storage.updateChallenge(req.params.id, req.body);
      if (!challenge) {
        return res.status(404).json({ error: "Challenge not found" });
      }
      res.json(challenge);
    } catch (error) {
      console.error("Error updating challenge:", error);
      res.status(500).json({ error: "Failed to update challenge" });
    }
  });

  // AI Warning routes
  app.get("/api/warnings", async (req, res) => {
    try {
      const accountId = req.query.accountId as string;
      if (!accountId) {
        return res.status(400).json({ error: "accountId query parameter is required" });
      }
      const warnings = await storage.getWarnings(accountId);
      res.json(warnings);
    } catch (error) {
      console.error("Error fetching warnings:", error);
      res.status(500).json({ error: "Failed to fetch warnings" });
    }
  });

  app.post("/api/warnings/generate/:accountId", async (req, res) => {
    try {
      const account = await storage.getAccount(req.params.accountId);
      if (!account) {
        return res.status(404).json({ error: "Account not found" });
      }

      const trades = await storage.getTrades(req.params.accountId);
      const riskAnalysis = await analyzeRisk(account, trades);

      const createdWarnings = [];
      for (const analysis of riskAnalysis) {
        const warning = await storage.createWarning({
          accountId: req.params.accountId,
          warningType: analysis.warningType,
          severity: analysis.severity,
          message: analysis.message,
          recommendation: analysis.recommendation,
          dismissed: false,
        });
        createdWarnings.push(warning);
      }

      res.status(201).json(createdWarnings);
    } catch (error) {
      console.error("Error generating warnings:", error);
      res.status(500).json({ error: "Failed to generate warnings" });
    }
  });

  app.put("/api/warnings/:id/dismiss", async (req, res) => {
    try {
      await storage.dismissWarning(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error dismissing warning:", error);
      res.status(500).json({ error: "Failed to dismiss warning" });
    }
  });

  // Metrics routes
  app.get("/api/metrics/:accountId", async (req, res) => {
    try {
      const account = await storage.getAccount(req.params.accountId);
      if (!account) {
        return res.status(404).json({ error: "Account not found" });
      }

      const trades = await storage.getTrades(req.params.accountId);
      const metrics = calculateAccountMetrics(account, trades);
      
      res.json(metrics);
    } catch (error) {
      console.error("Error calculating metrics:", error);
      res.status(500).json({ error: "Failed to calculate metrics" });
    }
  });

  // Prop Firm Config routes
  app.get("/api/prop-firm-configs", async (req, res) => {
    try {
      const configs = await storage.getPropFirmConfigs();
      res.json(configs);
    } catch (error) {
      console.error("Error fetching prop firm configs:", error);
      res.status(500).json({ error: "Failed to fetch configs" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
