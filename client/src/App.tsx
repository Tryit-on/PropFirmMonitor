import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import RiskMonitor from "@/pages/risk-monitor";
import Challenges from "@/pages/challenges";
import Calculators from "@/pages/calculators";
import Accounts from "@/pages/accounts";
import Settings from "@/pages/settings";
import NewAccount from "@/pages/new-account";
import AccountSettings from "@/pages/account-settings";
import Integrations from "@/pages/integrations";
import Pricing from "@/pages/pricing";
import AiAnalytics from "@/pages/ai-analytics";
import TeamManagement from "@/pages/team";
import { useEffect } from "react";
import { NotificationBell } from "@/components/notification-bell";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/risk-monitor" component={RiskMonitor} />
      <Route path="/challenges" component={Challenges} />
      <Route path="/calculators" component={Calculators} />
      <Route path="/accounts" component={Accounts} />
      <Route path="/account/:id/settings" component={AccountSettings} />
      <Route path="/integrations" component={Integrations} />
      <Route path="/ai-analytics" component={AiAnalytics} />
      <Route path="/team" component={TeamManagement} />
      <Route path="/pricing" component={Pricing} />
      <Route path="/settings" component={Settings} />
      <Route path="/new-account" component={NewAccount} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    const theme = localStorage.getItem("theme");
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    }
  }, []);

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SidebarProvider style={style as React.CSSProperties}>
          <div className="flex h-screen w-full">
            <AppSidebar />
            <div className="flex flex-col flex-1 overflow-hidden">
              <header className="flex items-center justify-between gap-2 p-4 border-b h-16">
                <SidebarTrigger data-testid="button-sidebar-toggle" />
                <NotificationBell />
              </header>
              <main className="flex-1 overflow-auto">
                <Router />
              </main>
            </div>
          </div>
        </SidebarProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
