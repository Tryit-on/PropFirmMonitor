import { Account, Trade } from "@shared/schema";

export interface AccountMetrics {
  // Balance Metrics
  currentBalance: number;
  initialBalance: number;
  totalProfitLoss: number;
  totalProfitLossPercent: number;
  
  // Drawdown Metrics
  dailyDrawdown: number;
  dailyDrawdownPercent: number;
  totalDrawdown: number;
  totalDrawdownPercent: number;
  maxDailyLoss: number;
  maxTotalDrawdown: number;
  
  // Trade Statistics
  totalTrades: number;
  openTrades: number;
  closedTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  
  // Performance Metrics
  profitFactor: number;
  expectancy: number;
  avgWin: number;
  avgLoss: number;
  largestWin: number;
  largestLoss: number;
  
  // Risk Metrics
  riskRewardRatio: number;
  dailyTradesCount: number;
  
  // Equity Curve Data
  equityCurve: Array<{ date: string; balance: number }>;
}

export function calculateAccountMetrics(
  account: Account,
  trades: Trade[]
): AccountMetrics {
  const initialBalance = parseFloat(account.initialBalance);
  const currentBalance = parseFloat(account.currentBalance);
  const maxDailyLoss = parseFloat(account.maxDailyLoss);
  const maxTotalDrawdown = parseFloat(account.maxTotalDrawdown);
  
  // Filter trades
  const closedTrades = trades.filter((t) => t.status === "closed");
  const openTrades = trades.filter((t) => t.status === "open");
  
  // Calculate total P/L
  const totalPL = closedTrades.reduce(
    (sum, t) => sum + parseFloat(t.profitLoss || "0"),
    0
  );
  const totalPLPercent = initialBalance > 0 ? (totalPL / initialBalance) * 100 : 0;
  
  // Calculate daily P/L
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const dailyTrades = closedTrades.filter((t) => {
    if (!t.closedAt) return false;
    const tradeDate = new Date(t.closedAt);
    tradeDate.setHours(0, 0, 0, 0);
    return tradeDate.getTime() === today.getTime();
  });
  
  const dailyPL = dailyTrades.reduce(
    (sum, t) => sum + parseFloat(t.profitLoss || "0"),
    0
  );
  
  // Drawdown calculations
  const dailyDrawdown = Math.abs(Math.min(dailyPL, 0));
  const dailyDrawdownPercent = maxDailyLoss > 0 ? (dailyDrawdown / maxDailyLoss) * 100 : 0;
  const totalDrawdown = Math.max(0, initialBalance - currentBalance);
  const totalDrawdownPercent = maxTotalDrawdown > 0 ? (totalDrawdown / maxTotalDrawdown) * 100 : 0;
  
  // Win/Loss statistics
  const winningTrades = closedTrades.filter(
    (t) => parseFloat(t.profitLoss || "0") > 0
  );
  const losingTrades = closedTrades.filter(
    (t) => parseFloat(t.profitLoss || "0") < 0
  );
  
  const winRate = closedTrades.length > 0
    ? (winningTrades.length / closedTrades.length) * 100
    : 0;
  
  // Average win/loss
  const totalWins = winningTrades.reduce(
    (sum, t) => sum + parseFloat(t.profitLoss || "0"),
    0
  );
  const totalLosses = Math.abs(
    losingTrades.reduce((sum, t) => sum + parseFloat(t.profitLoss || "0"), 0)
  );
  
  const avgWin = winningTrades.length > 0 ? totalWins / winningTrades.length : 0;
  const avgLoss = losingTrades.length > 0 ? totalLosses / losingTrades.length : 0;
  
  // Profit Factor
  const profitFactor = totalLosses > 0 ? totalWins / totalLosses : totalWins > 0 ? 999 : 0;
  
  // Expectancy
  const expectancy = closedTrades.length > 0
    ? (winRate / 100) * avgWin - ((100 - winRate) / 100) * avgLoss
    : 0;
  
  // Largest win/loss
  const largestWin = winningTrades.length > 0
    ? Math.max(...winningTrades.map((t) => parseFloat(t.profitLoss || "0")))
    : 0;
  const largestLoss = losingTrades.length > 0
    ? Math.abs(Math.min(...losingTrades.map((t) => parseFloat(t.profitLoss || "0"))))
    : 0;
  
  // Risk/Reward Ratio
  const riskRewardRatio = avgLoss > 0 ? avgWin / avgLoss : 0;
  
  // Equity Curve
  const equityCurve = calculateEquityCurve(initialBalance, closedTrades);
  
  return {
    currentBalance,
    initialBalance,
    totalProfitLoss: totalPL,
    totalProfitLossPercent: totalPLPercent,
    dailyDrawdown,
    dailyDrawdownPercent,
    totalDrawdown,
    totalDrawdownPercent,
    maxDailyLoss,
    maxTotalDrawdown,
    totalTrades: closedTrades.length,
    openTrades: openTrades.length,
    closedTrades: closedTrades.length,
    winningTrades: winningTrades.length,
    losingTrades: losingTrades.length,
    winRate,
    profitFactor,
    expectancy,
    avgWin,
    avgLoss,
    largestWin,
    largestLoss,
    riskRewardRatio,
    dailyTradesCount: dailyTrades.length,
    equityCurve,
  };
}

function calculateEquityCurve(
  initialBalance: number,
  closedTrades: Trade[]
): Array<{ date: string; balance: number }> {
  // Sort trades by close date
  const sortedTrades = [...closedTrades]
    .filter((t) => t.closedAt)
    .sort((a, b) => new Date(a.closedAt!).getTime() - new Date(b.closedAt!).getTime());
  
  const curve: Array<{ date: string; balance: number }> = [
    { date: "Start", balance: initialBalance }
  ];
  
  let runningBalance = initialBalance;
  
  sortedTrades.forEach((trade) => {
    runningBalance += parseFloat(trade.profitLoss || "0");
    curve.push({
      date: new Date(trade.closedAt!).toLocaleDateString(),
      balance: runningBalance,
    });
  });
  
  return curve;
}
