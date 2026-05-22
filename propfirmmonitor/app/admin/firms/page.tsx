import { getAllFirmsForAdmin } from "@/lib/db/queries";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AdminFirmToggle } from "./firm-toggle";

export const dynamic = "force-dynamic";

export default async function AdminFirmsPage() {
  const allFirms = await getAllFirmsForAdmin();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">Firms ({allFirms.length})</h2>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Model</TableHead>
            <TableHead>Max DD</TableHead>
            <TableHead>Payout %</TableHead>
            <TableHead>Challenges</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {allFirms.map((firm) => (
            <TableRow key={firm.id}>
              <TableCell className="font-medium">{firm.name}</TableCell>
              <TableCell>
                <Badge variant="outline">{firm.details?.evaluationModel ?? "—"}</Badge>
              </TableCell>
              <TableCell>{firm.details?.maxDrawdownPct ? `${firm.details.maxDrawdownPct}%` : "—"}</TableCell>
              <TableCell>{firm.details?.payoutSplitPct ? `${firm.details.payoutSplitPct}%` : "—"}</TableCell>
              <TableCell>{firm.challenges.length}</TableCell>
              <TableCell>
                <Badge variant={firm.isActive ? "default" : "secondary"}>
                  {firm.isActive ? "Active" : "Inactive"}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <a href={`/firms/${firm.slug}`} target="_blank" className={buttonVariants({ variant: "ghost", size: "sm" })}>View</a>
                  <AdminFirmToggle firmId={firm.id} isActive={firm.isActive ?? true} />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
