import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertAccountSchema, insertTradeSchema, insertChallengeSchema, insertAiWarningSchema, insertNotificationSchema, insertTeamSchema, insertTeamMemberSchema, insertTeamInviteSchema } from "@shared/schema";
import { ZodError } from "zod";
import { analyzeRisk } from "./openai-service";
import { calculateAccountMetrics } from "./metrics-service";
import { generateAdvancedAnalytics } from "./ai-analytics-service";
import { getUncachableStripeClient, getStripePublishableKey } from "./stripeClient";
import { getPaddleClient, isPaddleConfigured } from "./paddleClient";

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
      
      try {
        const account = await storage.getAccount(validatedData.accountId);
        const pl = parseFloat(validatedData.profitLoss || "0");
        await storage.createNotification({
          type: "trade",
          title: pl >= 0 ? "Winning Trade Logged" : "Losing Trade Logged",
          message: `${validatedData.symbol} ${validatedData.direction} — P/L: ${pl >= 0 ? "+" : ""}${pl.toFixed(2)} on ${account?.name || "account"}`,
          severity: pl >= 0 ? "success" : "warning",
          accountId: validatedData.accountId,
          read: false,
          data: { tradeId: trade.id },
        });
      } catch (e) {
        // notification creation is non-critical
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

        try {
          await storage.createNotification({
            type: "ai_warning",
            title: `AI Warning: ${analysis.warningType}`,
            message: analysis.message,
            severity: analysis.severity,
            accountId: req.params.accountId,
            read: false,
            data: { warningId: warning.id },
          });
        } catch (e) {
          // notification creation is non-critical
        }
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

  // MT4/MT5 Webhook endpoint
  app.post("/api/webhook/mt4/:accountId", async (req, res) => {
    try {
      const { accountId } = req.params;
      const { symbol, direction, lotSize, entryPrice, status } = req.body;

      // Validate required fields
      if (!symbol || !direction || !lotSize || !entryPrice) {
        return res.status(400).json({ 
          error: "Missing required fields",
          required: ["symbol", "direction", "lotSize", "entryPrice"],
        });
      }

      // Verify account exists
      const account = await storage.getAccount(accountId);
      if (!account) {
        return res.status(404).json({ error: "Account not found" });
      }

      // Validate numeric fields
      const numLotSize = parseFloat(lotSize.toString());
      const numEntryPrice = parseFloat(entryPrice.toString());
      if (isNaN(numLotSize) || isNaN(numEntryPrice)) {
        return res.status(400).json({ error: "Invalid numeric values for lotSize or entryPrice" });
      }

      // Validate and normalize payload
      const validated = insertTradeSchema.parse({
        accountId,
        symbol: symbol,
        direction: direction,
        lotSize: numLotSize.toString(),
        entryPrice: numEntryPrice.toString(),
        exitPrice: req.body.exitPrice ? parseFloat(req.body.exitPrice).toString() : undefined,
        stopLoss: req.body.stopLoss ? parseFloat(req.body.stopLoss).toString() : undefined,
        takeProfit: req.body.takeProfit ? parseFloat(req.body.takeProfit).toString() : undefined,
        profitLoss: req.body.profitLoss ? parseFloat(req.body.profitLoss).toString() : undefined,
        status: status || "open",
        openedAt: req.body.openedAt ? new Date(req.body.openedAt) : new Date(),
        closedAt: req.body.closedAt ? new Date(req.body.closedAt) : undefined,
      });

      const trade = await storage.createTrade(validated);

      // Update account balance if trade is closed
      if (validated.status === "closed" && validated.profitLoss) {
        try {
          const profitLossValue = parseFloat(validated.profitLoss);
          if (!isNaN(profitLossValue) && isFinite(profitLossValue)) {
            const currentBalanceValue = parseFloat(account.currentBalance);
            const newBalance = (currentBalanceValue + profitLossValue).toString();
            
            await storage.updateAccount(accountId, {
              currentBalance: newBalance,
            });
          } else {
            console.warn("Invalid profitLoss value, skipping balance update");
          }
        } catch (balanceError) {
          console.error("Error updating account balance:", balanceError);
          // Continue - trade is created but balance update failed
        }
      }

      res.status(201).json({
        success: true,
        trade,
        message: "Trade synced successfully",
      });
    } catch (error) {
      console.error("Error processing MT4 webhook:", error);
      if (error instanceof Error && error.message.includes("parse")) {
        return res.status(400).json({ error: "Invalid trade data format" });
      }
      res.status(500).json({ error: "Failed to process trade data" });
    }
  });

  // MT5 Webhook endpoint — identical payload format to MT4
  app.post("/api/webhook/mt5/:accountId", async (req, res) => {
    try {
      const { accountId } = req.params;
      const { symbol, direction, lotSize, entryPrice, status } = req.body;

      if (!symbol || !direction || !lotSize || !entryPrice) {
        return res.status(400).json({
          error: "Missing required fields",
          required: ["symbol", "direction", "lotSize", "entryPrice"],
        });
      }

      const account = await storage.getAccount(accountId);
      if (!account) {
        return res.status(404).json({ error: "Account not found" });
      }

      const numLotSize = parseFloat(lotSize.toString());
      const numEntryPrice = parseFloat(entryPrice.toString());
      if (isNaN(numLotSize) || isNaN(numEntryPrice)) {
        return res.status(400).json({ error: "Invalid numeric values for lotSize or entryPrice" });
      }

      const validated = insertTradeSchema.parse({
        accountId,
        symbol,
        direction,
        lotSize: numLotSize.toString(),
        entryPrice: numEntryPrice.toString(),
        exitPrice: req.body.exitPrice ? parseFloat(req.body.exitPrice).toString() : undefined,
        stopLoss: req.body.stopLoss ? parseFloat(req.body.stopLoss).toString() : undefined,
        takeProfit: req.body.takeProfit ? parseFloat(req.body.takeProfit).toString() : undefined,
        profitLoss: req.body.profitLoss ? parseFloat(req.body.profitLoss).toString() : undefined,
        status: status || "open",
        openedAt: req.body.openedAt ? new Date(req.body.openedAt) : new Date(),
        closedAt: req.body.closedAt ? new Date(req.body.closedAt) : undefined,
      });

      const trade = await storage.createTrade(validated);

      if (validated.status === "closed" && validated.profitLoss) {
        try {
          const profitLossValue = parseFloat(validated.profitLoss);
          if (!isNaN(profitLossValue) && isFinite(profitLossValue)) {
            const newBalance = (parseFloat(account.currentBalance) + profitLossValue).toString();
            await storage.updateAccount(accountId, { currentBalance: newBalance });
          }
        } catch (balanceError) {
          console.error("Error updating account balance:", balanceError);
        }
      }

      res.status(201).json({ success: true, trade, message: "Trade synced successfully" });
    } catch (error) {
      console.error("Error processing MT5 webhook:", error);
      if (error instanceof Error && error.message.includes("parse")) {
        return res.status(400).json({ error: "Invalid trade data format" });
      }
      res.status(500).json({ error: "Failed to process trade data" });
    }
  });

  // TradingView / cTrader Webhook endpoint
  app.post("/api/webhook/tradingview/:accountId", async (req, res) => {
    try {
      const { accountId } = req.params;
      const { ticker, action, price } = req.body;

      // Validate required fields
      if (!ticker || !action || !price) {
        return res.status(400).json({ 
          error: "Missing required fields",
          required: ["ticker", "action", "price"],
        });
      }

      // Verify account exists
      const account = await storage.getAccount(accountId);
      if (!account) {
        return res.status(404).json({ error: "Account not found" });
      }

      // Validate numeric fields
      const numPrice = parseFloat(price.toString());
      const numContracts = req.body.contracts ? parseFloat(req.body.contracts.toString()) : 1;
      if (isNaN(numPrice) || isNaN(numContracts)) {
        return res.status(400).json({ error: "Invalid numeric values for price or contracts" });
      }

      // Validate and normalize payload
      const validated = insertTradeSchema.parse({
        accountId,
        symbol: ticker,
        direction: action?.toLowerCase() === "buy" || action?.toLowerCase() === "long" ? "buy" : "sell",
        lotSize: numContracts.toString(),
        entryPrice: numPrice.toString(),
        stopLoss: req.body.sl ? parseFloat(req.body.sl).toString() : undefined,
        takeProfit: req.body.tp ? parseFloat(req.body.tp).toString() : undefined,
        status: "open",
        openedAt: new Date(),
      });

      const trade = await storage.createTrade(validated);

      res.status(201).json({
        success: true,
        trade,
        message: "Trade synced from TradingView successfully",
      });
    } catch (error) {
      console.error("Error processing TradingView webhook:", error);
      if (error instanceof Error && error.message.includes("parse")) {
        return res.status(400).json({ error: "Invalid trade data format" });
      }
      res.status(500).json({ error: "Failed to process trade data" });
    }
  });

  // Tradovate Webhook endpoint (for futures trading)
  app.post("/api/webhook/tradovate/:accountId", async (req, res) => {
    try {
      const { accountId } = req.params;
      const { symbol, action, quantity, price, sl, tp, profitLoss, status } = req.body;

      // Validate required fields
      if (!symbol || !action || !price) {
        return res.status(400).json({ 
          error: "Missing required fields",
          required: ["symbol", "action", "price"],
        });
      }

      // Verify account exists
      const account = await storage.getAccount(accountId);
      if (!account) {
        return res.status(404).json({ error: "Account not found" });
      }

      // Validate numeric fields
      const numPrice = parseFloat(price.toString());
      const numQuantity = quantity ? parseFloat(quantity.toString()) : 1;
      if (isNaN(numPrice) || isNaN(numQuantity)) {
        return res.status(400).json({ error: "Invalid numeric values for price or quantity" });
      }

      // Determine trade status and direction
      const tradeStatus = status || "open";
      const direction = action?.toLowerCase() === "buy" || action?.toLowerCase() === "long" ? "buy" : "sell";

      // Validate and normalize payload
      const validated = insertTradeSchema.parse({
        accountId,
        symbol: symbol,
        direction: direction,
        lotSize: numQuantity.toString(),
        entryPrice: numPrice.toString(),
        exitPrice: req.body.exitPrice ? parseFloat(req.body.exitPrice).toString() : undefined,
        stopLoss: sl ? parseFloat(sl).toString() : undefined,
        takeProfit: tp ? parseFloat(tp).toString() : undefined,
        profitLoss: profitLoss ? parseFloat(profitLoss).toString() : undefined,
        status: tradeStatus,
        openedAt: req.body.openedAt ? new Date(req.body.openedAt) : new Date(),
        closedAt: req.body.closedAt ? new Date(req.body.closedAt) : undefined,
      });

      const trade = await storage.createTrade(validated);

      // Update account balance if trade is closed
      if (validated.status === "closed" && validated.profitLoss) {
        try {
          const profitLossValue = parseFloat(validated.profitLoss);
          if (!isNaN(profitLossValue) && isFinite(profitLossValue)) {
            const currentBalanceValue = parseFloat(account.currentBalance);
            const newBalance = (currentBalanceValue + profitLossValue).toString();
            
            await storage.updateAccount(accountId, {
              currentBalance: newBalance,
            });
          }
        } catch (balanceError) {
          console.error("Error updating account balance:", balanceError);
        }
      }

      res.status(201).json({
        success: true,
        trade,
        message: "Trade synced from Tradovate successfully",
      });
    } catch (error) {
      console.error("Error processing Tradovate webhook:", error);
      if (error instanceof Error && error.message.includes("parse")) {
        return res.status(400).json({ error: "Invalid trade data format" });
      }
      res.status(500).json({ error: "Failed to process trade data" });
    }
  });

  // TradeLocker Webhook endpoint
  app.post("/api/webhook/tradelocker/:accountId", async (req, res) => {
    try {
      const { accountId } = req.params;
      const { symbol, side, type, quantity, price, exitPrice, stopLoss, takeProfit, profitLoss, status } = req.body;

      const ticker = symbol || req.body.instrument || req.body.ticker;
      const action = side || req.body.action || req.body.direction;
      const numPrice = parseFloat((price || req.body.entryPrice || 0).toString());
      const numQuantity = quantity ? parseFloat(quantity.toString()) : (req.body.lotSize ? parseFloat(req.body.lotSize.toString()) : 0.01);

      if (!ticker || !action || !numPrice) {
        return res.status(400).json({
          error: "Missing required fields",
          required: ["symbol", "side/action", "price"],
        });
      }

      const account = await storage.getAccount(accountId);
      if (!account) {
        return res.status(404).json({ error: "Account not found" });
      }

      if (isNaN(numPrice) || isNaN(numQuantity)) {
        return res.status(400).json({ error: "Invalid numeric values" });
      }

      const direction = action?.toLowerCase() === "buy" || action?.toLowerCase() === "long" ? "buy" : "sell";
      const tradeStatus = status || "open";

      const validated = insertTradeSchema.parse({
        accountId,
        symbol: ticker,
        direction,
        lotSize: numQuantity.toString(),
        entryPrice: numPrice.toString(),
        exitPrice: exitPrice ? parseFloat(exitPrice.toString()).toString() : undefined,
        stopLoss: (stopLoss || req.body.sl) ? parseFloat((stopLoss || req.body.sl).toString()).toString() : undefined,
        takeProfit: (takeProfit || req.body.tp) ? parseFloat((takeProfit || req.body.tp).toString()).toString() : undefined,
        profitLoss: profitLoss ? parseFloat(profitLoss.toString()).toString() : undefined,
        status: tradeStatus,
        openedAt: req.body.openedAt ? new Date(req.body.openedAt) : new Date(),
        closedAt: req.body.closedAt ? new Date(req.body.closedAt) : undefined,
      });

      const trade = await storage.createTrade(validated);

      if (validated.status === "closed" && validated.profitLoss) {
        try {
          const plValue = parseFloat(validated.profitLoss);
          if (!isNaN(plValue) && isFinite(plValue)) {
            const currentBal = parseFloat(account.currentBalance);
            await storage.updateAccount(accountId, {
              currentBalance: (currentBal + plValue).toString(),
            });
          }
        } catch (balanceError) {
          console.error("Error updating account balance:", balanceError);
        }
      }

      res.status(201).json({
        success: true,
        trade,
        message: "Trade synced from TradeLocker successfully",
      });
    } catch (error) {
      console.error("Error processing TradeLocker webhook:", error);
      if (error instanceof Error && error.message.includes("parse")) {
        return res.status(400).json({ error: "Invalid trade data format" });
      }
      res.status(500).json({ error: "Failed to process trade data" });
    }
  });

  // Stripe: Get publishable key
  app.get("/api/stripe/publishable-key", async (_req, res) => {
    try {
      const key = await getStripePublishableKey();
      res.json({ publishableKey: key });
    } catch (error) {
      console.error("Error getting Stripe publishable key:", error);
      res.status(500).json({ error: "Failed to get Stripe key" });
    }
  });

  // Stripe: List subscription products with prices
  app.get("/api/stripe/products", async (_req, res) => {
    try {
      const stripe = await getUncachableStripeClient();

      const [productsResponse, pricesResponse] = await Promise.all([
        stripe.products.list({ active: true, limit: 100 }),
        stripe.prices.list({ active: true, limit: 100 }),
      ]);

      const pricesByProduct = new Map<string, any[]>();
      for (const price of pricesResponse.data) {
        const productId = typeof price.product === 'string' ? price.product : price.product.id;
        if (!pricesByProduct.has(productId)) pricesByProduct.set(productId, []);
        pricesByProduct.get(productId)!.push({
          id: price.id,
          unitAmount: price.unit_amount,
          currency: price.currency,
          recurring: price.recurring,
        });
      }

      const products = productsResponse.data.map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        metadata: p.metadata,
        prices: (pricesByProduct.get(p.id) || []).sort((a, b) => (a.unitAmount ?? 0) - (b.unitAmount ?? 0)),
      }));

      res.json({ products });
    } catch (error) {
      console.error("Error fetching products:", error);
      res.json({ products: [] });
    }
  });

  // Stripe: Create checkout session
  app.post("/api/stripe/checkout", async (req, res) => {
    try {
      const { priceId, email } = req.body;
      if (!priceId) {
        return res.status(400).json({ error: "Price ID required" });
      }

      const stripe = await getUncachableStripeClient();
      const baseUrl = `${req.protocol}://${req.get("host")}`;

      const sessionParams: any = {
        payment_method_types: ["card"],
        line_items: [{ price: priceId, quantity: 1 }],
        mode: "subscription",
        success_url: `${baseUrl}/pricing?session_id={CHECKOUT_SESSION_ID}&status=success`,
        cancel_url: `${baseUrl}/pricing?status=cancelled`,
        subscription_data: {
          trial_period_days: 30,
          description: "30-day free trial — you won't be charged until the trial ends.",
        },
      };

      if (email) {
        sessionParams.customer_email = email;
      }

      const session = await stripe.checkout.sessions.create(sessionParams);
      res.json({ url: session.url });
    } catch (error) {
      console.error("Error creating checkout session:", error);
      res.status(500).json({ error: "Failed to create checkout session" });
    }
  });

  // Stripe: Create customer portal session
  app.post("/api/stripe/portal", async (req, res) => {
    try {
      const { customerId } = req.body;
      if (!customerId) {
        return res.status(400).json({ error: "Customer ID required" });
      }

      const stripe = await getUncachableStripeClient();
      const baseUrl = `${req.protocol}://${req.get("host")}`;

      const session = await stripe.billingPortal.sessions.create({
        customer: customerId,
        return_url: `${baseUrl}/pricing`,
      });

      res.json({ url: session.url });
    } catch (error) {
      console.error("Error creating portal session:", error);
      res.status(500).json({ error: "Failed to create portal session" });
    }
  });

  // Paddle: Check if configured
  app.get("/api/paddle/status", (_req, res) => {
    const hasApiKey = isPaddleConfigured();
    const clientToken = process.env.PADDLE_CLIENT_TOKEN || null;
    res.json({
      configured: hasApiKey && !!clientToken,
      clientToken,
      environment: process.env.PADDLE_ENVIRONMENT || "sandbox",
    });
  });

  // Paddle: List subscription products with prices
  app.get("/api/paddle/products", async (_req, res) => {
    try {
      const paddle = getPaddleClient();
      if (!paddle) {
        return res.json({ products: [], configured: false });
      }

      const products: any[] = [];
      const productCollection = paddle.products.list({ status: ["active"], include: ["prices"] });

      for await (const product of productCollection) {
        const prices = (product as any).prices || [];
        const activePrices = prices
          .filter((p: any) => p.status === "active")
          .map((p: any) => ({
            id: p.id,
            unitAmount: parseInt(p.unitPrice?.amount || "0"),
            currency: (p.unitPrice?.currencyCode || "GBP").toLowerCase(),
            recurring: p.billingCycle ? {
              interval: p.billingCycle.interval,
              frequency: p.billingCycle.frequency,
            } : null,
          }));

        products.push({
          id: product.id,
          name: product.name,
          description: product.description || "",
          metadata: product.customData || {},
          prices: activePrices,
        });
      }

      res.json({ products, configured: true });
    } catch (error) {
      console.error("Error fetching Paddle products:", error);
      res.json({ products: [], configured: false });
    }
  });

  // Paddle: Generate transaction for checkout overlay
  app.post("/api/paddle/checkout", async (req, res) => {
    try {
      const paddle = getPaddleClient();
      if (!paddle) {
        return res.status(500).json({ error: "Paddle not configured" });
      }

      const { priceId, email } = req.body;
      if (!priceId) {
        return res.status(400).json({ error: "Price ID required" });
      }

      const transactionData: any = {
        items: [{ priceId, quantity: 1 }],
      };

      if (email) {
        transactionData.customer = { email };
      }

      const transaction = await paddle.transactions.create(transactionData);
      // Note: Paddle trial periods are configured at the price level in the Paddle dashboard.
      // Set a 30-day trial on each subscription price in the Paddle console for consistency with Stripe.
      res.json({
        transactionId: transaction.id,
        clientToken: process.env.PADDLE_CLIENT_TOKEN,
      });
    } catch (error) {
      console.error("Error creating Paddle transaction:", error);
      res.status(500).json({ error: "Failed to create checkout" });
    }
  });

  // Notification routes
  app.get("/api/notifications", async (_req, res) => {
    try {
      const notifs = await storage.getNotifications();
      res.json(notifs);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ error: "Failed to fetch notifications" });
    }
  });

  app.get("/api/notifications/unread-count", async (_req, res) => {
    try {
      const count = await storage.getUnreadNotificationCount();
      res.json({ count });
    } catch (error) {
      console.error("Error getting unread count:", error);
      res.json({ count: 0 });
    }
  });

  app.post("/api/notifications", async (req, res) => {
    try {
      const validated = insertNotificationSchema.parse(req.body);
      const notification = await storage.createNotification(validated);
      res.status(201).json(notification);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ error: "Invalid notification data", details: error.errors });
      }
      console.error("Error creating notification:", error);
      res.status(500).json({ error: "Failed to create notification" });
    }
  });

  app.post("/api/notifications/:id/read", async (req, res) => {
    try {
      await storage.markNotificationRead(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error marking notification read:", error);
      res.status(500).json({ error: "Failed to mark notification read" });
    }
  });

  app.post("/api/notifications/mark-all-read", async (_req, res) => {
    try {
      await storage.markAllNotificationsRead();
      res.status(204).send();
    } catch (error) {
      console.error("Error marking all notifications read:", error);
      res.status(500).json({ error: "Failed to mark all notifications read" });
    }
  });

  // Team routes
  app.get("/api/teams", async (_req, res) => {
    try {
      const allTeams = await storage.getTeams();
      res.json(allTeams);
    } catch (error) {
      console.error("Error fetching teams:", error);
      res.status(500).json({ error: "Failed to fetch teams" });
    }
  });

  app.post("/api/teams", async (req, res) => {
    try {
      const validated = insertTeamSchema.parse(req.body);
      const team = await storage.createTeam(validated);
      res.status(201).json(team);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ error: "Invalid team data", details: error.errors });
      }
      console.error("Error creating team:", error);
      res.status(500).json({ error: "Failed to create team" });
    }
  });

  app.delete("/api/teams/:id", async (req, res) => {
    try {
      await storage.deleteTeam(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting team:", error);
      res.status(500).json({ error: "Failed to delete team" });
    }
  });

  app.get("/api/teams/:id/members", async (req, res) => {
    try {
      const members = await storage.getTeamMembers(req.params.id);
      res.json(members);
    } catch (error) {
      console.error("Error fetching team members:", error);
      res.status(500).json({ error: "Failed to fetch team members" });
    }
  });

  app.post("/api/teams/:id/members", async (req, res) => {
    try {
      const validated = insertTeamMemberSchema.omit({ teamId: true }).parse(req.body);
      const member = await storage.addTeamMember({ ...validated, teamId: req.params.id });
      res.status(201).json(member);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ error: "Invalid member data", details: error.errors });
      }
      console.error("Error adding team member:", error);
      res.status(500).json({ error: "Failed to add team member" });
    }
  });

  app.patch("/api/team-members/:id/role", async (req, res) => {
    try {
      const member = await storage.updateTeamMemberRole(req.params.id, req.body.role);
      if (!member) return res.status(404).json({ error: "Member not found" });
      res.json(member);
    } catch (error) {
      console.error("Error updating member role:", error);
      res.status(500).json({ error: "Failed to update role" });
    }
  });

  app.delete("/api/team-members/:id", async (req, res) => {
    try {
      await storage.removeTeamMember(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error removing team member:", error);
      res.status(500).json({ error: "Failed to remove team member" });
    }
  });

  app.get("/api/teams/:id/invites", async (req, res) => {
    try {
      const invites = await storage.getTeamInvites(req.params.id);
      res.json(invites);
    } catch (error) {
      console.error("Error fetching invites:", error);
      res.status(500).json({ error: "Failed to fetch invites" });
    }
  });

  app.post("/api/teams/:id/invites", async (req, res) => {
    try {
      const validated = insertTeamInviteSchema.omit({ teamId: true }).parse(req.body);
      const invite = await storage.createTeamInvite({ ...validated, teamId: req.params.id });

      await storage.createNotification({
        type: "team_invite",
        title: "Team Invite Sent",
        message: `Invited ${validated.email} to join as ${validated.role}`,
        severity: "info",
        accountId: null,
        read: false,
        data: { inviteId: invite.id },
      });

      res.status(201).json(invite);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ error: "Invalid invite data", details: error.errors });
      }
      console.error("Error creating invite:", error);
      res.status(500).json({ error: "Failed to create invite" });
    }
  });

  app.patch("/api/team-invites/:id", async (req, res) => {
    try {
      const invite = await storage.updateTeamInviteStatus(req.params.id, req.body.status);
      if (!invite) return res.status(404).json({ error: "Invite not found" });
      res.json(invite);
    } catch (error) {
      console.error("Error updating invite:", error);
      res.status(500).json({ error: "Failed to update invite" });
    }
  });

  // AI Analytics routes
  app.get("/api/ai-analytics/:accountId", async (req, res) => {
    try {
      const reports = await storage.getAiAnalyticsReports(req.params.accountId);
      res.json(reports);
    } catch (error) {
      console.error("Error fetching AI analytics reports:", error);
      res.status(500).json({ error: "Failed to fetch reports" });
    }
  });

  app.post("/api/ai-analytics/:accountId/generate", async (req, res) => {
    try {
      const account = await storage.getAccount(req.params.accountId);
      if (!account) {
        return res.status(404).json({ error: "Account not found" });
      }

      const trades = await storage.getTrades(req.params.accountId);
      const analysis = await generateAdvancedAnalytics(account, trades);

      const report = await storage.createAiAnalyticsReport({
        accountId: req.params.accountId,
        reportType: "advanced",
        summary: analysis.summary,
        insights: {
          tradingPatterns: analysis.tradingPatterns,
          behavioralInsights: analysis.behavioralInsights,
        },
        recommendations: analysis.improvementSuggestions,
        metrics: {
          performanceByTimeOfDay: analysis.performanceByTimeOfDay,
          performanceByDayOfWeek: analysis.performanceByDayOfWeek,
        },
      });

      res.status(201).json(report);
    } catch (error) {
      console.error("Error generating AI analytics:", error);
      res.status(500).json({ error: "Failed to generate analytics" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
