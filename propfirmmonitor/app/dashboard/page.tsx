import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { userAccounts, firms, firmDetails } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { AccountCard } from "./account-card";
import { AddAccountForm } from "./add-account-form";
import { Button } from "@/components/ui/button";
import { getAllFirms } from "@/lib/db/queries";
import { Plus } from "lucide-react";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Account Monitor Dashboard" };

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const userId = parseInt(session.user.id, 10);

  const accounts = await db.query.userAccounts.findMany({
    where: and(eq(userAccounts.userId, userId), eq(userAccounts.isActive, true)),
    with: {
      firm: { with: { details: true } },
      balanceHistory: { orderBy: (h, { desc }) => [desc(h.recordedAt)], limit: 30 },
    },
    orderBy: (a, { desc }) => [desc(a.createdAt)],
  });

  const allFirms = await getAllFirms();

  return (
    <div className="container mx-auto max-w-7xl px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Account Monitor</h1>
          <p className="text-muted-foreground">
            Track your funded accounts and drawdown limits in real time.
          </p>
        </div>
        <AddAccountForm
          firms={allFirms.map((f) => ({
            id: f.id,
            name: f.name,
            details: f.details,
          }))}
          userId={userId}
          trigger={
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Account
            </Button>
          }
        />
      </div>

      {accounts.length === 0 ? (
        <div className="text-center py-24 border border-dashed rounded-xl">
          <p className="text-muted-foreground mb-4">
            No accounts tracked yet. Add your first funded account to start monitoring.
          </p>
          <AddAccountForm
            firms={allFirms.map((f) => ({
              id: f.id,
              name: f.name,
              details: f.details,
            }))}
            userId={userId}
            trigger={<Button><Plus className="h-4 w-4 mr-2" />Add Account</Button>}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {accounts.map((account) => (
            <AccountCard key={account.id} account={account} />
          ))}
        </div>
      )}
    </div>
  );
}
