import { LayoutDashboard, Shield, Trophy, Calculator, BarChart3, Settings, Plus, Plug, CreditCard, Brain, Users } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";

const navItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Risk Monitor",
    url: "/risk-monitor",
    icon: Shield,
  },
  {
    title: "Challenge Tracker",
    url: "/challenges",
    icon: Trophy,
  },
  {
    title: "Calculators",
    url: "/calculators",
    icon: Calculator,
  },
  {
    title: "Accounts",
    url: "/accounts",
    icon: BarChart3,
  },
  {
    title: "AI Analytics",
    url: "/ai-analytics",
    icon: Brain,
  },
  {
    title: "Team",
    url: "/team",
    icon: Users,
  },
  {
    title: "Integrations",
    url: "/integrations",
    icon: Plug,
  },
  {
    title: "Pricing",
    url: "/pricing",
    icon: CreditCard,
  },
  {
    title: "Settings",
    url: "/settings",
    icon: Settings,
  },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary">
            <Shield className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">PropWatch</h2>
            <p className="text-xs text-muted-foreground">Risk Manager</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url} data-testid={`link-${item.title.toLowerCase().replace(' ', '-')}`}>
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <Link href="/new-account">
          <Button className="w-full" size="sm" data-testid="button-new-account">
            <Plus className="h-4 w-4 mr-2" />
            New Account
          </Button>
        </Link>
      </SidebarFooter>
    </Sidebar>
  );
}
