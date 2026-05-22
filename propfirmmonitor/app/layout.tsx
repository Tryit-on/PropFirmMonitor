import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Toaster } from "@/components/ui/sonner";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "PropFirmMonitor — Compare Prop Firms, Track Drawdowns",
    template: "%s | PropFirmMonitor",
  },
  description:
    "Compare prop trading firms, find discount codes, track your funded account drawdowns, and discover which prop firm is right for your trading style.",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://propfirmmonitor.com",
    siteName: "PropFirmMonitor",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <Toaster />
      </body>
    </html>
  );
}
