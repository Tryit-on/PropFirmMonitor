import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings as SettingsIcon, Bell, Moon, Globe } from "lucide-react";
import { useState, useEffect } from "react";

export default function Settings() {
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState({
    riskAlerts: true,
    aiWarnings: true,
    challengeUpdates: true,
    dailySummary: false,
  });

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setDarkMode(isDark);
  }, []);

  const toggleDarkMode = (checked: boolean) => {
    setDarkMode(checked);
    if (checked) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-2">
        <SettingsIcon className="h-6 w-6" />
        <h1 className="text-2xl font-semibold">Settings</h1>
      </div>

      <div className="space-y-6 max-w-2xl">
        <Card data-testid="card-appearance">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Moon className="h-5 w-5" />
              Appearance
            </CardTitle>
            <CardDescription>Customize how the dashboard looks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="dark-mode">Dark Mode</Label>
                <p className="text-sm text-muted-foreground">
                  Enable dark theme for reduced eye strain
                </p>
              </div>
              <Switch
                id="dark-mode"
                checked={darkMode}
                onCheckedChange={toggleDarkMode}
                data-testid="switch-dark-mode"
              />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-notifications">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notifications
            </CardTitle>
            <CardDescription>Manage your notification preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="risk-alerts">Risk Alerts</Label>
                <p className="text-sm text-muted-foreground">
                  Get notified when approaching drawdown limits
                </p>
              </div>
              <Switch
                id="risk-alerts"
                checked={notifications.riskAlerts}
                onCheckedChange={(checked) =>
                  setNotifications({ ...notifications, riskAlerts: checked })
                }
                data-testid="switch-risk-alerts"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="ai-warnings">AI Warnings</Label>
                <p className="text-sm text-muted-foreground">
                  Receive AI-powered trading insights and warnings
                </p>
              </div>
              <Switch
                id="ai-warnings"
                checked={notifications.aiWarnings}
                onCheckedChange={(checked) =>
                  setNotifications({ ...notifications, aiWarnings: checked })
                }
                data-testid="switch-ai-warnings"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="challenge-updates">Challenge Updates</Label>
                <p className="text-sm text-muted-foreground">
                  Updates on challenge progress and milestones
                </p>
              </div>
              <Switch
                id="challenge-updates"
                checked={notifications.challengeUpdates}
                onCheckedChange={(checked) =>
                  setNotifications({ ...notifications, challengeUpdates: checked })
                }
                data-testid="switch-challenge-updates"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="daily-summary">Daily Summary</Label>
                <p className="text-sm text-muted-foreground">
                  End-of-day trading performance summary
                </p>
              </div>
              <Switch
                id="daily-summary"
                checked={notifications.dailySummary}
                onCheckedChange={(checked) =>
                  setNotifications({ ...notifications, dailySummary: checked })
                }
                data-testid="switch-daily-summary"
              />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-preferences">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Preferences
            </CardTitle>
            <CardDescription>General application preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Select defaultValue="usd">
                <SelectTrigger id="currency" data-testid="select-currency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="usd">USD ($)</SelectItem>
                  <SelectItem value="eur">EUR (€)</SelectItem>
                  <SelectItem value="gbp">GBP (£)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="timezone">Timezone</Label>
              <Select defaultValue="utc">
                <SelectTrigger id="timezone" data-testid="select-timezone">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="utc">UTC</SelectItem>
                  <SelectItem value="est">EST (New York)</SelectItem>
                  <SelectItem value="gmt">GMT (London)</SelectItem>
                  <SelectItem value="cet">CET (Europe)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button data-testid="button-save-settings">Save Preferences</Button>
        </div>
      </div>
    </div>
  );
}
