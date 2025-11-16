import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { Trade } from "@shared/schema";

interface EquityCurveChartProps {
  trades: Trade[];
  initialBalance: number;
}

export function EquityCurveChart({ trades, initialBalance }: EquityCurveChartProps) {
  const chartData = trades
    .filter((t) => t.status === "closed" && t.closedAt)
    .sort((a, b) => new Date(a.closedAt!).getTime() - new Date(b.closedAt!).getTime())
    .reduce((acc: any[], trade, index) => {
      const previousBalance = index === 0 ? initialBalance : acc[index - 1].balance;
      const newBalance = previousBalance + parseFloat(trade.profitLoss || "0");
      
      acc.push({
        date: new Date(trade.closedAt!).toLocaleDateString(),
        balance: newBalance,
        profit: parseFloat(trade.profitLoss || "0"),
      });
      
      return acc;
    }, []);

  if (chartData.length === 0) {
    chartData.push({
      date: new Date().toLocaleDateString(),
      balance: initialBalance,
      profit: 0,
    });
  }

  return (
    <Card data-testid="card-equity-curve">
      <CardHeader>
        <CardTitle>Equity Curve</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis
              dataKey="date"
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
            />
            <YAxis
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
              tickFormatter={(value) => `$${value.toLocaleString()}`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "6px",
              }}
              formatter={(value: number) => [`$${value.toFixed(2)}`, "Balance"]}
            />
            <ReferenceLine
              y={initialBalance}
              stroke="hsl(var(--muted-foreground))"
              strokeDasharray="3 3"
              label={{ value: "Initial Balance", position: "right" }}
            />
            <Line
              type="monotone"
              dataKey="balance"
              stroke="hsl(var(--chart-1))"
              strokeWidth={2}
              dot={{ fill: "hsl(var(--chart-1))", r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
