"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback } from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";

const INSTRUMENTS = ["forex", "futures", "crypto", "indices", "commodities", "stocks"];
const MODELS = [
  { value: "2-step", label: "2-Step" },
  { value: "1-step", label: "1-Step" },
  { value: "instant", label: "Instant Funded" },
];
const ACCOUNT_SIZES = [
  { value: "small", label: "< $25k" },
  { value: "mid", label: "$25k–$100k" },
  { value: "large", label: "$100k–$200k" },
  { value: "xlarge", label: "$200k+" },
];
const SORT_OPTIONS = [
  { value: "price_asc", label: "Cheapest first" },
  { value: "payout_desc", label: "Highest payout split" },
  { value: "drawdown_desc", label: "Most lenient drawdown" },
  { value: "name_asc", label: "Alphabetical" },
];

export function FirmFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const setParam = useCallback(
    (key: string, value: string, multi = false) => {
      const params = new URLSearchParams(searchParams.toString());
      if (multi) {
        const existing = params.getAll(key);
        if (existing.includes(value)) {
          params.delete(key);
          existing.filter((v) => v !== value).forEach((v) => params.append(key, v));
        } else {
          params.append(key, value);
        }
      } else {
        if (params.get(key) === value) {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      }
      router.push(`${pathname}?${params.toString()}`);
    },
    [router, pathname, searchParams]
  );

  const clearAll = () => router.push(pathname);

  const active = (key: string, value: string) =>
    searchParams.getAll(key).includes(value) || searchParams.get(key) === value;

  const hasFilters = searchParams.toString().length > 0;

  return (
    <aside className="w-full md:w-56 shrink-0 space-y-6">
      <div className="flex items-center justify-between">
        <p className="font-medium text-sm">Filters</p>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearAll} className="h-auto py-0 text-xs">
            Clear all
          </Button>
        )}
      </div>

      <div>
        <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-2 block">
          Sort By
        </Label>
        <div className="space-y-1.5">
          {SORT_OPTIONS.map((s) => (
            <button
              key={s.value}
              onClick={() => setParam("sort", s.value)}
              className={`block w-full text-left text-sm px-2 py-1.5 rounded-md transition-colors ${
                searchParams.get("sort") === s.value
                  ? "bg-emerald-500/10 text-emerald-600"
                  : "hover:bg-muted text-muted-foreground"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-2 block">
          Evaluation Model
        </Label>
        <div className="space-y-2">
          {MODELS.map((m) => (
            <div key={m.value} className="flex items-center gap-2">
              <Checkbox
                id={`model-${m.value}`}
                checked={active("model", m.value)}
                onCheckedChange={() => setParam("model", m.value, true)}
              />
              <label htmlFor={`model-${m.value}`} className="text-sm cursor-pointer">
                {m.label}
              </label>
            </div>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-2 block">
          Instruments
        </Label>
        <div className="space-y-2">
          {INSTRUMENTS.map((i) => (
            <div key={i} className="flex items-center gap-2">
              <Checkbox
                id={`inst-${i}`}
                checked={active("instrument", i)}
                onCheckedChange={() => setParam("instrument", i, true)}
              />
              <label htmlFor={`inst-${i}`} className="text-sm capitalize cursor-pointer">
                {i}
              </label>
            </div>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-2 block">
          Account Size
        </Label>
        <div className="space-y-2">
          {ACCOUNT_SIZES.map((s) => (
            <div key={s.value} className="flex items-center gap-2">
              <Checkbox
                id={`size-${s.value}`}
                checked={active("size", s.value)}
                onCheckedChange={() => setParam("size", s.value, true)}
              />
              <label htmlFor={`size-${s.value}`} className="text-sm cursor-pointer">
                {s.label}
              </label>
            </div>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-2 block">
          Features
        </Label>
        <div className="flex items-center gap-2">
          <Checkbox
            id="free-retry"
            checked={searchParams.get("freeRetry") === "1"}
            onCheckedChange={() => setParam("freeRetry", "1")}
          />
          <label htmlFor="free-retry" className="text-sm cursor-pointer">
            Free retry
          </label>
        </div>
      </div>
    </aside>
  );
}
