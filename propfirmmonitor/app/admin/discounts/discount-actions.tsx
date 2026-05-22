"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminDiscountActions({
  codeId,
  action,
}: {
  codeId: number;
  action: "verify" | "reject" | "expire";
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const labels: Record<string, string> = {
    verify: "Verify",
    reject: "Reject",
    expire: "Expire",
  };

  async function handleAction() {
    setLoading(true);
    await fetch(`/api/admin/discounts/${codeId}/${action}`, { method: "POST" });
    router.refresh();
    setLoading(false);
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleAction}
      disabled={loading}
      className={action === "reject" || action === "expire" ? "text-destructive" : "text-emerald-500"}
    >
      {labels[action]}
    </Button>
  );
}
