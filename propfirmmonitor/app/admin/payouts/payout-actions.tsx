"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminPayoutActions({
  reportId,
  action,
}: {
  reportId: number;
  action: "verify" | "reject";
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleAction() {
    setLoading(true);
    await fetch(`/api/admin/payouts/${reportId}/${action}`, { method: "POST" });
    router.refresh();
    setLoading(false);
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleAction}
      disabled={loading}
      className={action === "reject" ? "text-destructive" : "text-emerald-500"}
    >
      {action === "verify" ? "Approve" : "Reject"}
    </Button>
  );
}
