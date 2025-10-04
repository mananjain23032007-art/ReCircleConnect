import { Home, Package, Search, Users, MessageSquare, BarChart3, Settings, Leaf } from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import type { User, Listing, Match, Message } from "@shared/schema";

export function AppSidebar() {
  const [location] = useLocation();

  const { data: currentUser } = useQuery<User>({ queryKey: ["/api/user/me"] });
  const { data: myListings } = useQuery<Listing[]>({ queryKey: ["/api/listings/my"] });
  const { data: matches } = useQuery<Match[]>({ queryKey: ["/api/matches"] });
  const { data: messages } = useQuery<Message[]>({ queryKey: ["/api/messages"] });

  const myListingsCount = myListings?.length || 0;
  const matchesCount = matches?.filter(m => m.status === "pending").length || 0;
  const unreadCount = messages?.filter(m => !m.read).length || 0;

  const menuItems = [
    { title: "Dashboard", url: "/", icon: Home },
    { title: "My Listings", url: "/my-listings", icon: Package, badge: myListingsCount },
    { title: "Find Resources", url: "/find-resources", icon: Search },
    { title: "Matches", url: "/matches", icon: Users, badge: matchesCount },
    { title: "Messages", url: "/messages", icon: MessageSquare, badge: unreadCount },
    { title: "Analytics", url: "/analytics", icon: BarChart3 },
    { title: "Settings", url: "/settings", icon: Settings },
  ];

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <div className="px-6 py-6">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                <Leaf className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">ReCircle</h1>
                <p className="text-xs text-muted-foreground">Circular Economy</p>
              </div>
            </div>
          </div>

          <SidebarGroupLabel className="px-6">Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => {
                const isActive = location === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive} data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
                      <Link href={item.url}>
                        <item.icon className="w-5 h-5" />
                        <span>{item.title}</span>
                        {item.badge !== undefined && item.badge > 0 && (
                          <Badge 
                            variant="default" 
                            className="ml-auto h-5 min-w-5 px-1.5 text-xs"
                            data-testid={`badge-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                          >
                            {item.badge}
                          </Badge>
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <Card className="p-4 bg-gradient-to-br from-green-900/20 to-emerald-900/20 border-green-500/20">
          <div className="flex items-start gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-green-500/20">
              <Leaf className="w-5 h-5 text-green-400" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-foreground mb-1">Green Impact</h3>
              <p className="text-xs text-muted-foreground line-clamp-2">
                You've helped divert{" "}
                <span className="text-green-400 font-medium">
                  {((currentUser?.wasteProcessed || 0) / 1000).toFixed(1)} tons
                </span>{" "}
                of waste this month!
              </p>
              <Button
                variant="outline"
                size="sm"
                className="w-full mt-3 border-green-500/30 hover:bg-green-500/10"
                asChild
                data-testid="button-view-impact-report"
              >
                <Link href="/analytics">View Impact Report</Link>
              </Button>
            </div>
          </div>
        </Card>
      </SidebarFooter>
    </Sidebar>
  );
}
