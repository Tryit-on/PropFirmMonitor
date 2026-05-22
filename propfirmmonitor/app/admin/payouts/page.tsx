import { db } from "@/lib/db";
import { payoutReports, firms } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import { AdminPayoutActions } from "./payout-actions";

export const dynamic = "force-dynamic";

export default async function AdminPayoutsPage() {
  const pending = await db.query.payoutReports.findMany({
    where: eq(payoutReports.verified, false),
    with: { firm: true },
    orderBy: (r, { desc }) => [desc(r.reportDate)],
  });

  const statusColors: Record<string, "default" | "secondary" | "destructive"> = {
    paid: "default",
    delayed: "secondary",
    denied: "destructive",
    pending: "secondary",
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Pending Payout Reports ({pending.length})</h2>
      {pending.length === 0 ? (
        <p className="text-muted-foreground text-sm">No reports pending moderation.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Firm</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Days to Pay</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Notes</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pending.map((report) => (
              <TableRow key={report.id}>
                <TableCell className="font-medium">{report.firm?.name}</TableCell>
                <TableCell>{report.amountUsd ? `$${report.amountUsd}` : "—"}</TableCell>
                <TableCell>{report.daysToPay ?? "—"}</TableCell>
                <TableCell>
                  <Badge variant={statusColors[report.status ?? "pending"]}>
                    {report.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  {report.reportDate ? format(new Date(report.reportDate), "MMM d, yyyy") : "—"}
                </TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">
                  {report.notes ?? "—"}
                </TableCell>
                <TableCell>
                  <AdminPayoutActions reportId={report.id} action="verify" />
                  <AdminPayoutActions reportId={report.id} action="reject" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
