import { useQuery } from "@tanstack/react-query";
import { TrendingUp, Award, Package, Users, Leaf } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { User, Transaction } from "@shared/schema";

export default function Analytics() {
  const { data: currentUser } = useQuery<User>({ queryKey: ["/api/user/me"] });
  const { data: transactions = [] } = useQuery<Transaction[]>({ queryKey: ["/api/transactions"] });

  const monthlyData = [
    { month: "Jan", waste: 120, credits: 45, deals: 3 },
    { month: "Feb", waste: 180, credits: 68, deals: 5 },
    { month: "Mar", waste: 240, credits: 90, deals: 7 },
    { month: "Apr", waste: 310, credits: 115, deals: 9 },
    { month: "May", waste: 280, credits: 105, deals: 8 },
    { month: "Jun", waste: 350, credits: 132, deals: 11 },
  ];

  const wasteTypeData = [
    { type: "Plastic", amount: 450 },
    { type: "Metal", amount: 320 },
    { type: "Glass", amount: 180 },
    { type: "Paper", amount: 260 },
    { type: "Electronic", amount: 140 },
  ];

  const totalCredits = transactions.reduce((sum, t) => sum + t.creditsEarned, 0);
  const totalDeals = transactions.length;
  const avgCreditsPerDeal = totalDeals > 0 ? Math.round(totalCredits / totalDeals) : 0;

  const stats = [
    {
      title: "Total Waste Diverted",
      value: `${((currentUser?.wasteProcessed || 0) / 1000).toFixed(1)}t`,
      icon: TrendingUp,
      color: "text-chart-3",
      change: "+12.5%",
    },
    {
      title: "Credits Earned",
      value: totalCredits || currentUser?.greenPoints || 0,
      icon: Award,
      color: "text-chart-4",
      change: "+8.2%",
    },
    {
      title: "Active Deals",
      value: totalDeals,
      icon: Package,
      color: "text-chart-1",
      change: "+15%",
    },
    {
      title: "Network Size",
      value: "24",
      icon: Users,
      color: "text-chart-5",
      change: "+6 this month",
    },
  ];

  return (
    <div className="flex flex-col h-full">
      <div className="p-6 space-y-6 overflow-auto">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Analytics</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track your environmental impact and business metrics
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <Card key={stat.title} className="hover-elevate" data-testid={`card-analytics-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg bg-gradient-to-br from-${stat.color}/20 to-transparent`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground mb-1">
                  {stat.value}
                </div>
                <p className="text-xs text-muted-foreground">
                  {stat.change}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Waste Diverted Over Time</CardTitle>
              <p className="text-sm text-muted-foreground">
                Monthly waste diversion in kilograms
              </p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="month" 
                    stroke="hsl(var(--muted-foreground))"
                    style={{ fontSize: '12px' }}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))"
                    style={{ fontSize: '12px' }}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      color: "hsl(var(--foreground))",
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="waste" 
                    stroke="hsl(var(--chart-3))" 
                    strokeWidth={2}
                    dot={{ fill: "hsl(var(--chart-3))" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Credits Earned</CardTitle>
              <p className="text-sm text-muted-foreground">
                Monthly credit accumulation
              </p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="month" 
                    stroke="hsl(var(--muted-foreground))"
                    style={{ fontSize: '12px' }}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))"
                    style={{ fontSize: '12px' }}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      color: "hsl(var(--foreground))",
                    }}
                  />
                  <Bar dataKey="credits" fill="hsl(var(--chart-4))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Waste by Type</CardTitle>
              <p className="text-sm text-muted-foreground">
                Total waste diverted by material type
              </p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={wasteTypeData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    type="number" 
                    stroke="hsl(var(--muted-foreground))"
                    style={{ fontSize: '12px' }}
                  />
                  <YAxis 
                    type="category" 
                    dataKey="type" 
                    stroke="hsl(var(--muted-foreground))"
                    style={{ fontSize: '12px' }}
                    width={80}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      color: "hsl(var(--foreground))",
                    }}
                  />
                  <Bar dataKey="amount" fill="hsl(var(--chart-1))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-900/20 to-emerald-900/20 border-green-500/20">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-green-500/20">
                  <Leaf className="w-6 h-6 text-green-400" />
                </div>
                <CardTitle>Environmental Impact</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <p className="text-sm text-muted-foreground mb-2">CO₂ Emissions Prevented</p>
                <p className="text-3xl font-bold text-green-400">
                  {((currentUser?.wasteProcessed || 0) * 2.1 / 1000).toFixed(1)} tons
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2">Equivalent Trees Planted</p>
                <p className="text-3xl font-bold text-green-400">
                  {Math.round((currentUser?.wasteProcessed || 0) * 0.15)}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2">Landfill Space Saved</p>
                <p className="text-3xl font-bold text-green-400">
                  {((currentUser?.wasteProcessed || 0) / 800).toFixed(1)} m³
                </p>
              </div>

              <div className="pt-4 border-t border-green-500/20">
                <p className="text-sm text-green-400 font-medium">
                  You're in the top 15% of sustainable businesses on ReCircle! 🌱
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
