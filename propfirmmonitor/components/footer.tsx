import Link from "next/link";
import { TrendingUp } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border/40 mt-auto">
      <div className="container mx-auto max-w-7xl px-4 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 font-bold mb-3">
              <TrendingUp className="h-5 w-5 text-emerald-500" />
              <span>PropFirmMonitor</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              Compare prop firms, track drawdowns, and find the best funded account for your trading style.
            </p>
          </div>
          <div>
            <p className="font-medium text-sm mb-3">Directory</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/firms" className="hover:text-foreground transition-colors">All Firms</Link></li>
              <li><Link href="/compare" className="hover:text-foreground transition-colors">Compare</Link></li>
              <li><Link href="/quiz" className="hover:text-foreground transition-colors">Find My Firm</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-medium text-sm mb-3">Tools</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/discounts" className="hover:text-foreground transition-colors">Discount Codes</Link></li>
              <li><Link href="/payouts" className="hover:text-foreground transition-colors">Payout Tracker</Link></li>
              <li><Link href="/dashboard" className="hover:text-foreground transition-colors">Account Monitor</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-medium text-sm mb-3">Best Firms</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/best-prop-firms/forex" className="hover:text-foreground transition-colors">Best for Forex</Link></li>
              <li><Link href="/best-prop-firms/futures" className="hover:text-foreground transition-colors">Best for Futures</Link></li>
              <li><Link href="/best-prop-firms/instant-funded" className="hover:text-foreground transition-colors">Instant Funded</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border/40 mt-8 pt-6 text-xs text-muted-foreground flex flex-col md:flex-row justify-between gap-2">
          <p>© {new Date().getFullYear()} PropFirmMonitor. All rights reserved.</p>
          <p>
            Disclosure: Some links on this site are affiliate links. We may earn a commission at no extra cost to you.
          </p>
        </div>
      </div>
    </footer>
  );
}
