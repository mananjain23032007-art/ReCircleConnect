import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Package, MapPin } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Listing, User } from "@shared/schema";
import { wasteTypes } from "@shared/schema";

export default function FindResources() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedWasteType, setSelectedWasteType] = useState<string>("all");
  const [selectedLocation, setSelectedLocation] = useState<string>("all");
  const [selectedQuantity, setSelectedQuantity] = useState<string>("all");

  const { data: listings = [], isLoading } = useQuery<Listing[]>({
    queryKey: ["/api/listings"],
  });

  const { data: currentUser } = useQuery<User>({ queryKey: ["/api/user/me"] });

  const myListings = listings.filter(l => l.userId === currentUser?.id);
  const otherListings = listings.filter(l => l.userId !== currentUser?.id);

  const filteredListings = otherListings.filter(listing => {
    const matchesSearch = listing.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         listing.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesWasteType = selectedWasteType === "all" || listing.wasteType === selectedWasteType;
    const matchesLocation = selectedLocation === "all" || listing.location === selectedLocation;
    const matchesQuantity = selectedQuantity === "all" || 
      (selectedQuantity === "small" && listing.quantity < 100) ||
      (selectedQuantity === "medium" && listing.quantity >= 100 && listing.quantity < 1000) ||
      (selectedQuantity === "large" && listing.quantity >= 1000);
    
    return matchesSearch && matchesWasteType && matchesLocation && matchesQuantity && listing.status === "available";
  });

  const locations = Array.from(new Set(listings.map(l => l.location)));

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
          <h1 className="text-2xl font-semibold text-foreground">Find Resources</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Discover waste materials and resources from other businesses
          </p>
        </div>

        <Card className="p-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Search className="w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search by keyword, material type, or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1"
                data-testid="input-search-resources"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Select value={selectedWasteType} onValueChange={setSelectedWasteType}>
                <SelectTrigger data-testid="select-waste-type-filter">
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
                <SelectTrigger data-testid="select-location-filter">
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
                <SelectTrigger data-testid="select-quantity-filter">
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

            <Button className="w-full md:w-auto" data-testid="button-search-resources">
              <Search className="w-4 h-4 mr-2" />
              Search Resources
            </Button>
          </div>
        </Card>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-foreground">
              Available Resources ({filteredListings.length})
            </h2>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader className="pb-3">
                    <div className="h-6 bg-muted rounded w-3/4" />
                    <div className="h-4 bg-muted rounded w-1/2 mt-2" />
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="h-4 bg-muted rounded" />
                      <div className="h-4 bg-muted rounded w-5/6" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredListings.length === 0 ? (
            <Card className="p-12 text-center">
              <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No resources found</h3>
              <p className="text-sm text-muted-foreground">
                Try adjusting your search filters to find more listings
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredListings.map((listing) => (
                <Card key={listing.id} className="hover-elevate relative" data-testid={`card-resource-${listing.id}`}>
                  <Badge 
                    className={`absolute top-4 right-4 ${getStatusColor(listing.status)}`}
                  >
                    {listing.status}
                  </Badge>

                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg pr-20">{listing.title}</CardTitle>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="w-3 h-3" />
                      <span>{listing.location}</span>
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

                    <div className="flex gap-2">
                      <Button variant="default" className="flex-1" data-testid={`button-contact-${listing.id}`}>
                        Contact Seller
                      </Button>
                      <Button variant="outline" data-testid={`button-view-details-${listing.id}`}>
                        View Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
