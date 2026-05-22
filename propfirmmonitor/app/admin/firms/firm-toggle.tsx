"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminFirmToggle({
  firmId,
  isActive,
}: {
  firmId: number;
  isActive: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    await fetch(`/api/admin/firms/${firmId}/toggle`, { method: "POST" });
    router.refresh();
    setLoading(false);
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggle}
      disabled={loading}
      className="text-muted-foreground"
    >
      {isActive ? "Deactivate" : "Activate"}
    </Button>
  );
}
