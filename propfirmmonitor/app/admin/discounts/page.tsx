import { getPendingDiscountCodes, getActiveDiscountCodes } from "@/lib/db/queries";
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
import { AdminDiscountActions } from "./discount-actions";

export const dynamic = "force-dynamic";

export default async function AdminDiscountsPage() {
  const [pending, active] = await Promise.all([
    getPendingDiscountCodes(),
    getActiveDiscountCodes(),
  ]);

  return (
    <div className="space-y-10">
      <div>
        <h2 className="text-xl font-semibold mb-4">Pending Verification ({pending.length})</h2>
        {pending.length === 0 ? (
          <p className="text-muted-foreground text-sm">No codes awaiting verification.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Firm</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Discount</TableHead>
                <TableHead>Expires</TableHead>
                <TableHead>Submitted By</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pending.map((code) => (
                <TableRow key={code.id}>
                  <TableCell className="font-medium">{code.firm?.name}</TableCell>
                  <TableCell><code className="bg-muted px-2 py-0.5 rounded text-sm">{code.code}</code></TableCell>
                  <TableCell>
                    {code.discountPct ? `${code.discountPct}%` : ""}
                    {code.discountFlatUsd ? `$${code.discountFlatUsd}` : ""}
                  </TableCell>
                  <TableCell>
                    {code.expiresAt ? format(new Date(code.expiresAt), "MMM d, yyyy") : "No expiry"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{code.submittedBy ?? "Anonymous"}</TableCell>
                  <TableCell>
                    <AdminDiscountActions codeId={code.id} action="verify" />
                    <AdminDiscountActions codeId={code.id} action="reject" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Active Codes ({active.length})</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Firm</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Discount</TableHead>
              <TableHead>Clicks</TableHead>
              <TableHead>Expires</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {active.map((code) => (
              <TableRow key={code.id}>
                <TableCell className="font-medium">{code.firm?.name}</TableCell>
                <TableCell><code className="bg-muted px-2 py-0.5 rounded text-sm">{code.code}</code></TableCell>
                <TableCell>
                  {code.discountPct ? `${code.discountPct}%` : ""}
                  {code.discountFlatUsd ? `$${code.discountFlatUsd}` : ""}
                </TableCell>
                <TableCell>{code.clicks ?? 0}</TableCell>
                <TableCell>
                  {code.expiresAt ? format(new Date(code.expiresAt), "MMM d, yyyy") : "No expiry"}
                </TableCell>
                <TableCell>
                  <AdminDiscountActions codeId={code.id} action="expire" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
