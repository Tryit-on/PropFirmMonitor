import { db } from "@/lib/db";
import { firms, discountCodes, payoutReports } from "@/lib/db/schema";
import { eq, count } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [firmCount] = await db.select({ count: count() }).from(firms).where(eq(firms.isActive, true));
  const [pendingCodes] = await db.select({ count: count() }).from(discountCodes).where(eq(discountCodes.isVerified, false));
  const [pendingPayouts] = await db.select({ count: count() }).from(payoutReports).where(eq(payoutReports.verified, false));

  const stats = [
    { label: "Active Firms", value: firmCount.count, href: "/admin/firms" },
    { label: "Pending Discount Codes", value: pendingCodes.count, href: "/admin/discounts" },
    { label: "Pending Payout Reports", value: pendingPayouts.count, href: "/admin/payouts" },
  ];

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {stats.map((s) => (
          <Link key={s.label} href={s.href}>
            <Card className="hover:border-emerald-500/50 transition-colors cursor-pointer">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{s.label}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{s.value}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
      <div className="text-sm text-muted-foreground">
        <p>Quick links:</p>
        <ul className="mt-2 space-y-1">
          <li><Link href="/admin/firms" className="text-emerald-500 hover:underline">Manage firms →</Link></li>
          <li><Link href="/admin/discounts" className="text-emerald-500 hover:underline">Verify discount codes →</Link></li>
          <li><Link href="/admin/payouts" className="text-emerald-500 hover:underline">Moderate payout reports →</Link></li>
        </ul>
      </div>
    </div>
  );
}
