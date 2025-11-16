import OpenAI from "openai";
import { Account, Trade } from "@shared/schema";

// This is using Replit's AI Integrations service, which provides OpenAI-compatible API access without requiring your own OpenAI API key.
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
});

interface RiskAnalysis {
  warningType: string;
  severity: "info" | "warning" | "critical";
  message: string;
  recommendation: string;
}

export async function analyzeRisk(
  account: Account,
  trades: Trade[]
): Promise<RiskAnalysis[]> {
  try {
    const closedTrades = trades.filter((t) => t.status === "closed");
    const openTrades = trades.filter((t) => t.status === "open");
    
    const totalPL = closedTrades.reduce((sum, t) => sum + parseFloat(t.profitLoss || "0"), 0);
    const currentBalance = parseFloat(account.currentBalance);
    const initialBalance = parseFloat(account.initialBalance);
    const maxDailyLoss = parseFloat(account.maxDailyLoss);
    const maxTotalDrawdown = parseFloat(account.maxTotalDrawdown);
    
    const dailyTrades = closedTrades.filter((t) => {
      const tradeDate = new Date(t.closedAt!);
      const today = new Date();
      return tradeDate.toDateString() === today.toDateString();
    });
    const dailyPL = dailyTrades.reduce((sum, t) => sum + parseFloat(t.profitLoss || "0"), 0);
    
    const winningTrades = closedTrades.filter((t) => parseFloat(t.profitLoss || "0") > 0);
    const winRate = closedTrades.length > 0 ? (winningTrades.length / closedTrades.length) * 100 : 0;
    
    const prompt = `You are a professional prop firm trading risk analyst. Analyze the following trading data and provide risk warnings if necessary.

Account Information:
- Prop Firm: ${account.propFirm}
- Initial Balance: $${initialBalance}
- Current Balance: $${currentBalance}
- Max Daily Loss Limit: $${maxDailyLoss}
- Max Total Drawdown Limit: $${maxTotalDrawdown}
- Account Status: ${account.status}
- Phase: ${account.phase || "N/A"}

Trading Statistics:
- Total P/L: $${totalPL.toFixed(2)}
- Daily P/L: $${dailyPL.toFixed(2)}
- Total Trades: ${closedTrades.length}
- Win Rate: ${winRate.toFixed(1)}%
- Open Positions: ${openTrades.length}
- Daily Trades Today: ${dailyTrades.length}

Risk Metrics:
- Daily Loss Used: $${Math.abs(Math.min(dailyPL, 0)).toFixed(2)} of $${maxDailyLoss} (${((Math.abs(Math.min(dailyPL, 0)) / maxDailyLoss) * 100).toFixed(1)}%)
- Total Drawdown: $${Math.abs(initialBalance - currentBalance).toFixed(2)} of $${maxTotalDrawdown} (${((Math.abs(initialBalance - currentBalance) / maxTotalDrawdown) * 100).toFixed(1)}%)

Analyze this data and return a JSON array of risk warnings. Each warning should have:
- warningType: Brief title (e.g., "High Daily Drawdown", "Excessive Trading", "Low Win Rate")
- severity: "info", "warning", or "critical"
- message: Clear explanation of the risk (1-2 sentences)
- recommendation: Actionable advice (1-2 sentences)

Only include warnings that are relevant. If trading is safe, return an empty array.
Focus on: drawdown proximity, lot size risks, overtrading, poor win rate, emotional trading patterns.

Return ONLY the JSON array, no other text.`;

    const response = await openai.chat.completions.create({
      model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_completion_tokens: 2048,
    });

    const content = response.choices[0]?.message?.content || "{}";
    const result = JSON.parse(content);
    
    return result.warnings || [];
  } catch (error) {
    console.error("Error analyzing risk with AI:", error);
    return [];
  }
}
