"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, Copy, ExternalLink } from "lucide-react";

export function CopyButton({
  code,
  firmSlug,
  codeId,
}: {
  code: string;
  firmSlug: string;
  codeId: number;
}) {
  const [copied, setCopied] = useState(false);

  async function handleClick() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);

    // Increment click counter
    fetch(`/api/discounts/${codeId}/click`, { method: "POST" }).catch(() => {});

    // Open affiliate link
    setTimeout(() => {
      window.open(`/go/${firmSlug}?source=discount`, "_blank");
    }, 300);
  }

  return (
    <Button size="sm" variant="outline" onClick={handleClick} className="shrink-0">
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 mr-1 text-emerald-500" />
          Copied!
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5 mr-1" />
          Copy & Visit
        </>
      )}
    </Button>
  );
}
