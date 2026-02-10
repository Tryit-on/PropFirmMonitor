import { useQuery } from "@tanstack/react-query";
import { Account } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Copy, Download, Check, ExternalLink } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Integrations() {
  const [selectedAccountId, setSelectedAccountId] = useState<string>("");
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: accounts = [] } = useQuery<Account[]>({
    queryKey: ["/api/accounts"],
  });

  const baseUrl = typeof window !== "undefined" 
    ? window.location.origin 
    : "";

  const mt4WebhookUrl = selectedAccountId 
    ? `${baseUrl}/api/webhook/mt4/${selectedAccountId}`
    : "Select an account to generate webhook URL";

  const mt5WebhookUrl = selectedAccountId 
    ? `${baseUrl}/api/webhook/mt4/${selectedAccountId}`
    : "Select an account to generate webhook URL";

  const tvWebhookUrl = selectedAccountId 
    ? `${baseUrl}/api/webhook/tradingview/${selectedAccountId}`
    : "Select an account to generate webhook URL";

  const tradovateWebhookUrl = selectedAccountId 
    ? `${baseUrl}/api/webhook/tradovate/${selectedAccountId}`
    : "Select an account to generate webhook URL";

  const tradelockerWebhookUrl = selectedAccountId 
    ? `${baseUrl}/api/webhook/tradelocker/${selectedAccountId}`
    : "Select an account to generate webhook URL";

  const copyToClipboard = async (text: string, type: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }

      setCopiedUrl(type);
      setTimeout(() => setCopiedUrl(null), 2000);
      
      toast({
        title: "Copied!",
        description: "Webhook URL copied to clipboard",
      });
    } catch (error) {
      console.error("Failed to copy:", error);
      toast({
        title: "Failed to copy",
        description: "Please manually copy the URL",
        variant: "destructive",
      });
    }
  };

  const downloadEA = (type: "mt4" | "mt5") => {
    const link = document.createElement("a");
    if (type === "mt4") {
      link.href = "/mt4_propwatch_ea.mq4";
      link.download = "PropWatch_TradeSync_EA.mq4";
    } else {
      link.href = "/mt5_propwatch_ea.mq5";
      link.download = "PropWatch_TradeSync_EA.mq5";
    }
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({
      title: "Downloaded",
      description: `${type.toUpperCase()} Expert Advisor downloaded successfully`,
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Platform Integrations</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Connect your trading platforms to automatically sync trades
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Select Trading Account</CardTitle>
          <CardDescription>
            Choose which account you want to sync trades to
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label>Trading Account</Label>
            <Select value={selectedAccountId} onValueChange={setSelectedAccountId}>
              <SelectTrigger data-testid="select-account">
                <SelectValue placeholder="Select an account" />
              </SelectTrigger>
              <SelectContent>
                {accounts.map((account) => (
                  <SelectItem key={account.id} value={account.id}>
                    {account.name} - {account.propFirm}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="mt4" className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="mt4">MT4</TabsTrigger>
          <TabsTrigger value="mt5">MT5</TabsTrigger>
          <TabsTrigger value="tradingview">TradingView</TabsTrigger>
          <TabsTrigger value="tradovate">Tradovate</TabsTrigger>
          <TabsTrigger value="tradelocker">TradeLocker</TabsTrigger>
          <TabsTrigger value="ctrader">cTrader</TabsTrigger>
        </TabsList>

        {/* MT4 Tab */}
        <TabsContent value="mt4" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <CardTitle>MetaTrader 4 Integration</CardTitle>
                  <CardDescription className="mt-2">
                    Install our Expert Advisor to automatically sync all your MT4 trades
                  </CardDescription>
                </div>
                <Badge variant="default">Forex / CFD</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium mb-3">Step 1: Download Expert Advisor</h3>
                  <Button onClick={() => downloadEA("mt4")} data-testid="button-download-mt4-ea">
                    <Download className="h-4 w-4 mr-2" />
                    Download MT4 EA (.mq4)
                  </Button>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-3">Step 2: Install in MT4</h3>
                  <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
                    <li>Open MT4 terminal</li>
                    <li>Click File → Open Data Folder</li>
                    <li>Navigate to MQL4 → Experts</li>
                    <li>Copy the downloaded .mq4 file to this folder</li>
                    <li>Restart MT4 or click Refresh in Navigator panel</li>
                  </ol>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-3">Step 3: Configure Webhook URL</h3>
                  <div className="space-y-2">
                    <Label>Your MT4 Webhook URL</Label>
                    <div className="flex gap-2">
                      <Input
                        value={mt4WebhookUrl}
                        readOnly
                        className="font-mono text-xs"
                        data-testid="input-mt4-webhook"
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => copyToClipboard(mt4WebhookUrl, "mt4")}
                        disabled={!selectedAccountId}
                        data-testid="button-copy-mt4"
                      >
                        {copiedUrl === "mt4" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Paste this URL into the EA settings (WebhookURL parameter)
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-3">Step 4: Enable WebRequest</h3>
                  <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
                    <li>In MT4, go to Tools → Options → Expert Advisors</li>
                    <li>Check "Allow WebRequest for listed URLs"</li>
                    <li>Add: {baseUrl || "your-app-url"}</li>
                    <li>Click OK</li>
                  </ol>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-3">Step 5: Attach EA to Chart</h3>
                  <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
                    <li>Drag PropWatch EA from Navigator onto any chart</li>
                    <li>Paste your webhook URL in the WebhookURL field</li>
                    <li>Click OK</li>
                    <li>Verify the smiley face appears in top-right corner</li>
                  </ol>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* MT5 Tab */}
        <TabsContent value="mt5" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <CardTitle>MetaTrader 5 Integration</CardTitle>
                  <CardDescription className="mt-2">
                    Install our Expert Advisor to automatically sync all your MT5 trades
                  </CardDescription>
                </div>
                <Badge variant="default">Forex / Stocks / Futures</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium mb-3">Step 1: Download Expert Advisor</h3>
                  <Button onClick={() => downloadEA("mt5")} data-testid="button-download-mt5-ea">
                    <Download className="h-4 w-4 mr-2" />
                    Download MT5 EA (.mq5)
                  </Button>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-3">Step 2: Install in MT5</h3>
                  <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
                    <li>Open MT5 terminal</li>
                    <li>Click File → Open Data Folder</li>
                    <li>Navigate to MQL5 → Experts</li>
                    <li>Copy the downloaded .mq5 file to this folder</li>
                    <li>Open MetaEditor and compile the EA (F7)</li>
                    <li>Restart MT5 or click Refresh in Navigator panel</li>
                  </ol>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-3">Step 3: Configure Webhook URL</h3>
                  <div className="space-y-2">
                    <Label>Your MT5 Webhook URL</Label>
                    <div className="flex gap-2">
                      <Input
                        value={mt5WebhookUrl}
                        readOnly
                        className="font-mono text-xs"
                        data-testid="input-mt5-webhook"
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => copyToClipboard(mt5WebhookUrl, "mt5")}
                        disabled={!selectedAccountId}
                        data-testid="button-copy-mt5"
                      >
                        {copiedUrl === "mt5" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Paste this URL into the EA settings (WebhookURL parameter)
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-3">Step 4: Enable WebRequest</h3>
                  <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
                    <li>In MT5, go to Tools → Options → Expert Advisors</li>
                    <li>Check "Allow WebRequest for listed URLs"</li>
                    <li>Add: {baseUrl || "your-app-url"}</li>
                    <li>Click OK</li>
                  </ol>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-3">Step 5: Attach EA to Chart</h3>
                  <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
                    <li>Drag PropWatch EA from Navigator onto any chart</li>
                    <li>In the "Common" tab, enable "Allow Algo Trading"</li>
                    <li>In the "Inputs" tab, paste your webhook URL</li>
                    <li>Click OK</li>
                    <li>Verify the EA icon appears in top-right corner</li>
                  </ol>
                </div>

                <div className="bg-blue-500/10 border border-blue-500/20 rounded-md p-4">
                  <p className="text-sm font-medium text-blue-700 dark:text-blue-400">
                    MT5 Supports More Markets
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    MT5 can track Forex, Stocks, Futures, and CFDs from a single platform
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TradingView Tab */}
        <TabsContent value="tradingview" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <CardTitle>TradingView Alerts</CardTitle>
                  <CardDescription className="mt-2">
                    Configure TradingView alerts to send trade signals to PropWatch
                  </CardDescription>
                </div>
                <Badge variant="default">Webhook</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium mb-3">Step 1: Get Your Webhook URL</h3>
                  <div className="space-y-2">
                    <Label>Your Webhook URL</Label>
                    <div className="flex gap-2">
                      <Input
                        value={tvWebhookUrl}
                        readOnly
                        className="font-mono text-xs"
                        data-testid="input-tv-webhook"
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => copyToClipboard(tvWebhookUrl, "tv")}
                        disabled={!selectedAccountId}
                        data-testid="button-copy-tv"
                      >
                        {copiedUrl === "tv" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-3">Step 2: Create Alert in TradingView</h3>
                  <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
                    <li>Open TradingView chart</li>
                    <li>Click Alert button (clock icon)</li>
                    <li>Set your alert conditions</li>
                    <li>In Notifications tab, enable "Webhook URL"</li>
                    <li>Paste your webhook URL from above</li>
                  </ol>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-3">Step 3: Configure Alert Message</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    Use this JSON format in your alert message:
                  </p>
                  <div className="bg-muted p-3 rounded-md font-mono text-xs overflow-x-auto">
                    <pre>{`{
  "ticker": "{{ticker}}",
  "action": "buy",
  "contracts": 0.01,
  "price": {{close}},
  "sl": {{low}},
  "tp": {{high}}
}`}</pre>
                  </div>
                </div>

                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-md p-4">
                  <p className="text-sm font-medium text-yellow-700 dark:text-yellow-500">
                    Note: TradingView Premium required
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Webhook alerts are only available on TradingView Pro, Pro+ and Premium plans
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tradovate Tab */}
        <TabsContent value="tradovate" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <CardTitle>Tradovate Integration</CardTitle>
                  <CardDescription className="mt-2">
                    Sync your futures trades from Tradovate to PropWatch
                  </CardDescription>
                </div>
                <Badge variant="default">Futures</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium mb-3">Your Tradovate Webhook URL</h3>
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <Input
                        value={tradovateWebhookUrl}
                        readOnly
                        className="font-mono text-xs"
                        data-testid="input-tradovate-webhook"
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => copyToClipboard(tradovateWebhookUrl, "tradovate")}
                        disabled={!selectedAccountId}
                        data-testid="button-copy-tradovate"
                      >
                        {copiedUrl === "tradovate" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-3">Integration Options</h3>
                  <div className="space-y-3">
                    <div className="bg-muted/50 p-4 rounded-md">
                      <p className="text-sm font-medium">Option 1: Use a Webhook Service</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Services like PickMyTrade or AlertDragon can bridge TradingView to Tradovate 
                        and also send webhooks to PropWatch for tracking.
                      </p>
                    </div>
                    <div className="bg-muted/50 p-4 rounded-md">
                      <p className="text-sm font-medium">Option 2: Custom Integration</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Build a custom script using Tradovate's API that sends trade data to our webhook.
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-3">Webhook Payload Format</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    Send trade data in this JSON format:
                  </p>
                  <div className="bg-muted p-3 rounded-md font-mono text-xs overflow-x-auto">
                    <pre>{`{
  "symbol": "MES",
  "action": "buy",
  "quantity": 1,
  "price": 4500.25,
  "sl": 4490.00,
  "tp": 4520.00,
  "status": "open"
}`}</pre>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-3">For Closed Trades</h3>
                  <div className="bg-muted p-3 rounded-md font-mono text-xs overflow-x-auto">
                    <pre>{`{
  "symbol": "MES",
  "action": "buy",
  "quantity": 1,
  "price": 4500.25,
  "exitPrice": 4515.50,
  "profitLoss": 305.00,
  "status": "closed"
}`}</pre>
                  </div>
                </div>

                <div className="bg-orange-500/10 border border-orange-500/20 rounded-md p-4">
                  <p className="text-sm font-medium text-orange-700 dark:text-orange-400">
                    Tradovate API Access Required
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Tradovate API access costs $29.99/month and requires a funded live account.
                    Consider using a webhook bridge service for easier setup.
                  </p>
                  <a 
                    href="https://api.tradovate.com/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline inline-flex items-center mt-2"
                  >
                    Tradovate API Docs <ExternalLink className="h-3 w-3 ml-1" />
                  </a>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TradeLocker Tab */}
        <TabsContent value="tradelocker" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <CardTitle>TradeLocker Integration</CardTitle>
                  <CardDescription className="mt-2">
                    Sync trades from TradeLocker to PropWatch via webhook
                  </CardDescription>
                </div>
                <Badge variant="default">Forex / CFD / Crypto</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium mb-3">Your TradeLocker Webhook URL</h3>
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <Input
                        value={tradelockerWebhookUrl}
                        readOnly
                        className="font-mono text-xs"
                        data-testid="input-tradelocker-webhook"
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => copyToClipboard(tradelockerWebhookUrl, "tradelocker")}
                        disabled={!selectedAccountId}
                        data-testid="button-copy-tradelocker"
                      >
                        {copiedUrl === "tradelocker" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-3">Integration Methods</h3>
                  <div className="space-y-3">
                    <div className="bg-muted/50 p-4 rounded-md">
                      <p className="text-sm font-medium">Option 1: TradeLocker API</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Use TradeLocker's REST API to build a custom bridge that sends trade events to this webhook URL. Requires API credentials from your broker.
                      </p>
                    </div>
                    <div className="bg-muted/50 p-4 rounded-md">
                      <p className="text-sm font-medium">Option 2: TradingView Alerts</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        If your broker supports TradeLocker with TradingView, set up TradingView alerts pointing to this webhook to track trades executed via TradeLocker.
                      </p>
                    </div>
                    <div className="bg-muted/50 p-4 rounded-md">
                      <p className="text-sm font-medium">Option 3: Manual Webhook Script</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Run a lightweight script that polls TradeLocker for new trades and forwards them to PropWatch.
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-3">Open Trade Payload</h3>
                  <div className="bg-muted p-3 rounded-md font-mono text-xs overflow-x-auto">
                    <pre>{`{
  "symbol": "EURUSD",
  "side": "buy",
  "quantity": 0.10,
  "price": 1.0852,
  "stopLoss": 1.0800,
  "takeProfit": 1.0920,
  "status": "open"
}`}</pre>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-3">Closed Trade Payload</h3>
                  <div className="bg-muted p-3 rounded-md font-mono text-xs overflow-x-auto">
                    <pre>{`{
  "symbol": "EURUSD",
  "side": "buy",
  "quantity": 0.10,
  "price": 1.0852,
  "exitPrice": 1.0910,
  "profitLoss": 58.00,
  "status": "closed"
}`}</pre>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-3">Python Bridge Example</h3>
                  <div className="bg-muted p-3 rounded-md font-mono text-xs overflow-x-auto">
                    <pre>{`import requests, time

TL_API = "https://api.tradelocker.com"
TL_TOKEN = "your_api_token"
WEBHOOK = "YOUR_WEBHOOK_URL"

headers = {"Authorization": f"Bearer {TL_TOKEN}"}

while True:
    positions = requests.get(
        f"{TL_API}/trade/positions",
        headers=headers
    ).json()

    for pos in positions.get("d", []):
        requests.post(WEBHOOK, json={
            "symbol": pos["tradableInstrument"],
            "side": pos["side"].lower(),
            "quantity": pos["qty"],
            "price": pos["avgPrice"],
            "status": "open"
        })

    time.sleep(30)`}</pre>
                  </div>
                </div>

                <div className="bg-purple-500/10 border border-purple-500/20 rounded-md p-4">
                  <p className="text-sm font-medium text-purple-700 dark:text-purple-400">
                    TradeLocker API Access
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    API access is provided through your broker. Contact your broker to get TradeLocker API credentials. The API supports REST and WebSocket connections.
                  </p>
                  <a
                    href="https://tradelocker.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline inline-flex items-center mt-2"
                  >
                    TradeLocker Website <ExternalLink className="h-3 w-3 ml-1" />
                  </a>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* cTrader Tab */}
        <TabsContent value="ctrader" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <CardTitle>cTrader Integration</CardTitle>
                  <CardDescription className="mt-2">
                    Sync your cTrader trades via webhook
                  </CardDescription>
                </div>
                <Badge variant="default">Forex / CFD</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium mb-3">Your cTrader Webhook URL</h3>
                  <div className="flex gap-2">
                    <Input
                      value={tvWebhookUrl}
                      readOnly
                      className="font-mono text-xs"
                      data-testid="input-ctrader-webhook"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => copyToClipboard(tvWebhookUrl, "ctrader")}
                      disabled={!selectedAccountId}
                      data-testid="button-copy-ctrader"
                    >
                      {copiedUrl === "ctrader" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-3">cBot Integration</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    Create a cBot that sends HTTP POST requests to our webhook when trades open/close.
                  </p>
                  <div className="bg-muted p-3 rounded-md font-mono text-xs overflow-x-auto">
                    <pre>{`// cBot C# Example
var json = $@"{{
  ""ticker"": ""{Symbol.Name}"",
  ""action"": ""{position.TradeType}"",
  ""contracts"": {position.VolumeInUnits / 100000.0},
  ""price"": {position.EntryPrice}
}}";

var client = new WebClient();
client.Headers[HttpRequestHeader.ContentType] = "application/json";
client.UploadString("YOUR_WEBHOOK_URL", json);`}</pre>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-3">JSON Payload Format</h3>
                  <p className="text-sm text-muted-foreground">
                    Use the same JSON format as TradingView alerts:
                  </p>
                  <div className="bg-muted p-3 rounded-md font-mono text-xs overflow-x-auto mt-2">
                    <pre>{`{
  "ticker": "EURUSD",
  "action": "buy",
  "contracts": 0.01,
  "price": 1.0850,
  "sl": 1.0800,
  "tp": 1.0900
}`}</pre>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
