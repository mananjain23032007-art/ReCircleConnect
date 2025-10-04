import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Package, Users, TrendingUp, Award, Search, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "wouter";
import type { User, Listing, Match } from "@shared/schema";
import { wasteTypes } from "@shared/schema";

export default function Dashboard() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedWasteType, setSelectedWasteType] = useState<string>("all");
  const [selectedLocation, setSelectedLocation] = useState<string>("all");
  const [selectedQuantity, setSelectedQuantity] = useState<string>("all");

  const { data: currentUser } = useQuery<User>({ queryKey: ["/api/user/me"] });
  const { data: listings = [] } = useQuery<Listing[]>({ queryKey: ["/api/listings"] });
  const { data: myListings = [] } = useQuery<Listing[]>({ queryKey: ["/api/listings/my"] });
  const { data: matches = [] } = useQuery<Match[]>({ queryKey: ["/api/matches"] });

  const activeConnections = new Set(matches.map(m => m.userId)).size;

  const filteredListings = listings.filter(listing => {
    const matchesSearch = listing.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         listing.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesWasteType = selectedWasteType === "all" || listing.wasteType === selectedWasteType;
    const matchesLocation = selectedLocation === "all" || listing.location === selectedLocation;
    const matchesQuantity = selectedQuantity === "all" || 
      (selectedQuantity === "small" && listing.quantity < 100) ||
      (selectedQuantity === "medium" && listing.quantity >= 100 && listing.quantity < 1000) ||
      (selectedQuantity === "large" && listing.quantity >= 1000);
    
    return matchesSearch && matchesWasteType && matchesLocation && matchesQuantity;
  });

  const locations = Array.from(new Set(listings.map(l => l.location)));

  const stats = [
    {
      title: "Total Listings",
      value: myListings.length,
      icon: Package,
      color: "text-primary"
    },
    {
      title: "Active Connections",
      value: activeConnections,
      icon: Users,
      color: "text-chart-5"
    },
    {
      title: "Waste Processed",
      value: `${((currentUser?.wasteProcessed || 0) / 1000).toFixed(1)}t`,
      icon: TrendingUp,
      color: "text-chart-3"
    },
    {
      title: "Green Points",
      value: currentUser?.greenPoints || 0,
      icon: Award,
      color: "text-chart-4"
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available": return "bg-chart-3/15 text-chart-3 border-chart-3/30";
      case "pending": return "bg-chart-4/15 text-chart-4 border-chart-4/30";
      case "matched": return "bg-chart-5/15 text-chart-5 border-chart-5/30";
      case "completed": return "bg-muted text-muted-foreground border-border";
      default: return "bg-muted text-muted-foreground border-border";
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-6 space-y-6 overflow-auto">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Welcome back, {currentUser?.businessName || "User"}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <Card key={stat.title} className="hover-elevate" data-testid={`card-stat-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg bg-gradient-to-br from-${stat.color}/20 to-transparent`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground" data-testid={`text-stat-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
                  {stat.value}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="browse" className="space-y-6">
          <TabsList data-testid="tabs-dashboard">
            <TabsTrigger value="browse" data-testid="tab-browse-listings">Browse Listings</TabsTrigger>
            <TabsTrigger value="matches" data-testid="tab-ai-matches">AI Matches</TabsTrigger>
            <TabsTrigger value="profile" data-testid="tab-business-profile">Business Profile</TabsTrigger>
          </TabsList>

          <TabsContent value="browse" className="space-y-6">
            <Card className="p-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Search className="w-5 h-5 text-muted-foreground" />
                  <Input
                    placeholder="Search listings by keyword..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1"
                    data-testid="input-search"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Select value={selectedWasteType} onValueChange={setSelectedWasteType}>
                    <SelectTrigger data-testid="select-waste-type">
                      <SelectValue placeholder="Waste Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      {wasteTypes.map(type => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                    <SelectTrigger data-testid="select-location">
                      <SelectValue placeholder="Location" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Locations</SelectItem>
                      {locations.map(loc => (
                        <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={selectedQuantity} onValueChange={setSelectedQuantity}>
                    <SelectTrigger data-testid="select-quantity">
                      <SelectValue placeholder="Quantity Range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Quantities</SelectItem>
                      <SelectItem value="small">Small (&lt; 100kg)</SelectItem>
                      <SelectItem value="medium">Medium (100-1000kg)</SelectItem>
                      <SelectItem value="large">Large (&gt; 1000kg)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button className="w-full md:w-auto" data-testid="button-search">
                  <Search className="w-4 h-4 mr-2" />
                  Search
                </Button>
              </div>
            </Card>

            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-foreground">Available Listings</h2>
                <Button asChild data-testid="button-create-listing">
                  <Link href="/my-listings">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Listing
                  </Link>
                </Button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredListings.map((listing) => (
                  <Card key={listing.id} className="hover-elevate relative" data-testid={`card-listing-${listing.id}`}>
                    <Badge 
                      className={`absolute top-4 right-4 ${getStatusColor(listing.status)}`}
                      data-testid={`badge-status-${listing.id}`}
                    >
                      {listing.status}
                    </Badge>

                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">{listing.title}</CardTitle>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span>{currentUser?.businessName}</span>
                        <span className="text-xs">•</span>
                        <Badge variant="outline" className="text-xs">
                          {currentUser?.businessCategory}
                        </Badge>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="secondary" className="text-xs">
                          {listing.wasteType}
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          {listing.quantity} {listing.quantityUnit}
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          {listing.frequency}
                        </Badge>
                      </div>

                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {listing.description}
                      </p>

                      <Button variant="outline" className="w-full" data-testid={`button-view-${listing.id}`}>
                        View Details
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {filteredListings.length === 0 && (
                <Card className="p-12 text-center">
                  <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">No listings found</h3>
                  <p className="text-sm text-muted-foreground">
                    Try adjusting your search filters or create a new listing
                  </p>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="matches" className="space-y-6">
            <Card className="p-12 text-center">
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">AI-Powered Matches</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Our AI will analyze your listings and suggest perfect matches
              </p>
              <Button asChild>
                <Link href="/matches">View All Matches</Link>
              </Button>
            </Card>
          </TabsContent>

          <TabsContent value="profile" className="space-y-6">
            <Card className="p-6">
              <CardHeader className="px-0 pt-0">
                <CardTitle>Business Profile</CardTitle>
              </CardHeader>
              <CardContent className="px-0 pb-0 space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Business Name</label>
                  <p className="text-base text-foreground mt-1">{currentUser?.businessName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Category</label>
                  <p className="text-base text-foreground mt-1">{currentUser?.businessCategory}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Location</label>
                  <p className="text-base text-foreground mt-1">{currentUser?.location}</p>
                </div>
                <Button variant="outline" asChild className="w-full">
                  <Link href="/settings">Edit Profile</Link>
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
