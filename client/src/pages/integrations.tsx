import { useQuery } from "@tanstack/react-query";
import { Account } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Copy, Download, ExternalLink, Check } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Integrations() {
  const [selectedAccountId, setSelectedAccountId] = useState<string>("");
  const [copiedMT4, setCopiedMT4] = useState(false);
  const [copiedTV, setCopiedTV] = useState(false);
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

  const tvWebhookUrl = selectedAccountId 
    ? `${baseUrl}/api/webhook/tradingview/${selectedAccountId}`
    : "Select an account to generate webhook URL";

  const copyToClipboard = async (text: string, type: "mt4" | "tv") => {
    try {
      // Try modern clipboard API first
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        // Fallback for non-HTTPS contexts
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }

      if (type === "mt4") {
        setCopiedMT4(true);
        setTimeout(() => setCopiedMT4(false), 2000);
      } else {
        setCopiedTV(true);
        setTimeout(() => setCopiedTV(false), 2000);
      }
      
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

  const downloadMT4EA = () => {
    const link = document.createElement("a");
    link.href = "/mt4_propwatch_ea.mq4";
    link.download = "PropWatch_TradeSync_EA.mq4";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({
      title: "Downloaded",
      description: "MT4 Expert Advisor downloaded successfully",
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
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="mt4">MT4 / MT5</TabsTrigger>
          <TabsTrigger value="tradingview">TradingView</TabsTrigger>
          <TabsTrigger value="ctrader">cTrader</TabsTrigger>
        </TabsList>

        <TabsContent value="mt4" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>MT4 / MT5 Integration</CardTitle>
                  <CardDescription className="mt-2">
                    Install our Expert Advisor to automatically sync all your trades
                  </CardDescription>
                </div>
                <Badge variant="default">Automated</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium mb-3">Step 1: Download Expert Advisor</h3>
                  <Button onClick={downloadMT4EA} data-testid="button-download-ea">
                    <Download className="h-4 w-4 mr-2" />
                    Download PropWatch EA
                  </Button>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-3">Step 2: Install in MT4/MT5</h3>
                  <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
                    <li>Open MT4/MT5 terminal</li>
                    <li>Click File → Open Data Folder</li>
                    <li>Navigate to MQL4 → Experts (or MQL5 → Experts)</li>
                    <li>Copy the downloaded .mq4 file to this folder</li>
                    <li>Restart MT4/MT5 or click Refresh in Navigator panel</li>
                  </ol>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-3">Step 3: Configure Webhook URL</h3>
                  <div className="space-y-2">
                    <Label>Your Webhook URL</Label>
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
                        {copiedMT4 ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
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
                    <li>In MT4/MT5, go to Tools → Options → Expert Advisors</li>
                    <li>Check "Allow WebRequest for listed URLs"</li>
                    <li>Add: {baseUrl}</li>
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

        <TabsContent value="tradingview" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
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
                        {copiedTV ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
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
                  <div className="bg-muted p-3 rounded-md font-mono text-xs">
                    {`{
  "ticker": "{{ticker}}",
  "action": "buy",
  "contracts": 0.01,
  "price": {{close}},
  "sl": {{low}},
  "tp": {{high}}
}`}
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

        <TabsContent value="ctrader" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>cTrader Integration</CardTitle>
              <CardDescription className="mt-2">
                Use the same webhook URL format as TradingView
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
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
                    onClick={() => copyToClipboard(tvWebhookUrl, "tv")}
                    disabled={!selectedAccountId}
                  >
                    {copiedTV ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Configure your cTrader cBot or automation to send trade data to this webhook endpoint using the same JSON format as TradingView.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
