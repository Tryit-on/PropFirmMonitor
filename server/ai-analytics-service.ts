import OpenAI from "openai";
import { Account, Trade } from "@shared/schema";
import { calculateAccountMetrics } from "./metrics-service";

const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL || undefined,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY,
});

export async function generateAdvancedAnalytics(account: Account, trades: Trade[]) {
  try {
    const metrics = calculateAccountMetrics(account, trades);
    const closedTrades = trades.filter((t) => t.status === "closed");

    const hourlyStats: Record<number, { wins: number; losses: number; totalPL: number; count: number }> = {};
    const dayStats: Record<string, { wins: number; losses: number; totalPL: number; count: number }> = {};
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

    for (const trade of closedTrades) {
      const pl = parseFloat(trade.profitLoss || "0");
      const date = trade.closedAt ? new Date(trade.closedAt) : new Date(trade.openedAt);
      const hour = date.getHours();
      const day = dayNames[date.getDay()];

      if (!hourlyStats[hour]) hourlyStats[hour] = { wins: 0, losses: 0, totalPL: 0, count: 0 };
      hourlyStats[hour].count++;
      hourlyStats[hour].totalPL += pl;
      if (pl > 0) hourlyStats[hour].wins++;
      else hourlyStats[hour].losses++;

      if (!dayStats[day]) dayStats[day] = { wins: 0, losses: 0, totalPL: 0, count: 0 };
      dayStats[day].count++;
      dayStats[day].totalPL += pl;
      if (pl > 0) dayStats[day].wins++;
      else dayStats[day].losses++;
    }

    const hourlyBreakdown = Object.entries(hourlyStats).map(([hour, s]) => ({
      hour: parseInt(hour),
      winRate: s.count > 0 ? ((s.wins / s.count) * 100).toFixed(1) : "0",
      avgPL: s.count > 0 ? (s.totalPL / s.count).toFixed(2) : "0",
      tradeCount: s.count,
    }));

    const dailyBreakdown = Object.entries(dayStats).map(([day, s]) => ({
      day,
      winRate: s.count > 0 ? ((s.wins / s.count) * 100).toFixed(1) : "0",
      avgPL: s.count > 0 ? (s.totalPL / s.count).toFixed(2) : "0",
      tradeCount: s.count,
    }));

    const prompt = `You are an expert trading performance analyst and behavioral psychologist specializing in prop firm trading. Analyze the following comprehensive trading data and provide deep insights.

Account Information:
- Prop Firm: ${account.propFirm}
- Account Type: ${account.accountType}
- Initial Balance: $${metrics.initialBalance.toFixed(2)}
- Current Balance: $${metrics.currentBalance.toFixed(2)}
- Max Daily Loss Limit: $${metrics.maxDailyLoss.toFixed(2)}
- Max Total Drawdown Limit: $${metrics.maxTotalDrawdown.toFixed(2)}
- Status: ${account.status}
- Phase: ${account.phase || "N/A"}

Performance Metrics:
- Total P/L: $${metrics.totalProfitLoss.toFixed(2)} (${metrics.totalProfitLossPercent.toFixed(1)}%)
- Win Rate: ${metrics.winRate.toFixed(1)}%
- Profit Factor: ${metrics.profitFactor.toFixed(2)}
- Expectancy: $${metrics.expectancy.toFixed(2)}
- Average Win: $${metrics.avgWin.toFixed(2)}
- Average Loss: $${metrics.avgLoss.toFixed(2)}
- Largest Win: $${metrics.largestWin.toFixed(2)}
- Largest Loss: $${metrics.largestLoss.toFixed(2)}
- Risk/Reward Ratio: ${metrics.riskRewardRatio.toFixed(2)}
- Total Closed Trades: ${metrics.closedTrades}
- Open Trades: ${metrics.openTrades}

Drawdown Status:
- Daily Drawdown: $${metrics.dailyDrawdown.toFixed(2)} (${metrics.dailyDrawdownPercent.toFixed(1)}% of limit)
- Total Drawdown: $${metrics.totalDrawdown.toFixed(2)} (${metrics.totalDrawdownPercent.toFixed(1)}% of limit)

Performance by Hour of Day:
${JSON.stringify(hourlyBreakdown, null, 2)}

Performance by Day of Week:
${JSON.stringify(dailyBreakdown, null, 2)}

Provide a comprehensive JSON analysis with the following structure:
{
  "summary": "Overall performance narrative in 2-3 sentences covering key strengths and weaknesses",
  "tradingPatterns": [
    {"pattern": "Pattern name", "description": "Detailed description", "impact": "positive|negative|neutral"}
  ],
  "behavioralInsights": [
    {"insight": "Insight title", "evidence": "Supporting evidence from the data", "severity": "info|warning|critical"}
  ],
  "performanceByTimeOfDay": [
    {"hour": 9, "winRate": 65.0, "avgPL": 125.50, "tradeCount": 20}
  ],
  "performanceByDayOfWeek": [
    {"day": "Monday", "winRate": 55.0, "avgPL": -50.25, "tradeCount": 15}
  ],
  "improvementSuggestions": ["Actionable recommendation 1", "Actionable recommendation 2"]
}

Focus on detecting:
- Overtrading patterns (too many trades per day/session)
- Revenge trading behavior (rapid trades after losses)
- Time-based performance patterns (best/worst hours and days)
- Position sizing consistency
- Risk management adherence
- Psychological patterns (fear, greed, FOMO)

Return ONLY the JSON object.`;

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_completion_tokens: 4096,
    });

    const content = response.choices[0]?.message?.content || "{}";
    return JSON.parse(content);
  } catch (error) {
    console.error("Error generating advanced analytics:", error);
    return {
      summary: "Unable to generate AI analysis at this time. Please try again later.",
      tradingPatterns: [],
      behavioralInsights: [],
      performanceByTimeOfDay: [],
      performanceByDayOfWeek: [],
      improvementSuggestions: [],
    };
  }
}
