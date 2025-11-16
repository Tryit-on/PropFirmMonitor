import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trade } from "@shared/schema";
import { ArrowUp, ArrowDown } from "lucide-react";

interface TradesTableProps {
  trades: Trade[];
  title?: string;
}

export function TradesTable({ trades, title = "Recent Trades" }: TradesTableProps) {
  return (
    <Card data-testid="card-trades-table">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Symbol</TableHead>
                <TableHead>Direction</TableHead>
                <TableHead>Lot Size</TableHead>
                <TableHead className="text-right">Entry</TableHead>
                <TableHead className="text-right">Exit</TableHead>
                <TableHead className="text-right">P/L</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {trades.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground h-24">
                    No trades recorded yet
                  </TableCell>
                </TableRow>
              ) : (
                trades.map((trade) => (
                  <TableRow key={trade.id} data-testid={`row-trade-${trade.id}`}>
                    <TableCell className="font-medium">{trade.symbol}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {trade.direction === "buy" ? (
                          <ArrowUp className="h-3 w-3 text-chart-2" />
                        ) : (
                          <ArrowDown className="h-3 w-3 text-destructive" />
                        )}
                        <span className="uppercase text-xs">{trade.direction}</span>
                      </div>
                    </TableCell>
                    <TableCell className="tabular-nums">{trade.lotSize}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      ${parseFloat(trade.entryPrice).toFixed(5)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {trade.exitPrice ? `$${parseFloat(trade.exitPrice).toFixed(5)}` : "-"}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {trade.profitLoss ? (
                        <span className={parseFloat(trade.profitLoss) >= 0 ? "text-chart-2" : "text-destructive"}>
                          ${parseFloat(trade.profitLoss).toFixed(2)}
                        </span>
                      ) : (
                        "-"
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={trade.status === "open" ? "default" : "secondary"} className="text-xs">
                        {trade.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(trade.openedAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
