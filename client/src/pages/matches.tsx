import { useQuery } from "@tanstack/react-query";
import { Users, TrendingUp, X, Check } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Match, Listing, User } from "@shared/schema";

type MatchWithDetails = Match & {
  listing?: Listing;
  user?: User;
};

export default function Matches() {
  const { data: matches = [], isLoading } = useQuery<MatchWithDetails[]>({
    queryKey: ["/api/matches/detailed"],
  });

  const pendingMatches = matches.filter(m => m.status === "pending");
  const acceptedMatches = matches.filter(m => m.status === "accepted");

  const getMatchScoreColor = (score: number) => {
    if (score >= 80) return "text-chart-3";
    if (score >= 60) return "text-chart-4";
    return "text-muted-foreground";
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-6 space-y-6 overflow-auto">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Matches</h1>
          <p className="text-sm text-muted-foreground mt-1">
            AI-powered connections between your listings and interested businesses
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Pending Matches
              </CardTitle>
              <div className="p-2 rounded-lg bg-chart-4/10">
                <Users className="w-5 h-5 text-chart-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground" data-testid="text-pending-matches">
                {pendingMatches.length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Active Connections
              </CardTitle>
              <div className="p-2 rounded-lg bg-chart-3/10">
                <TrendingUp className="w-5 h-5 text-chart-3" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground" data-testid="text-active-connections">
                {acceptedMatches.length}
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-foreground mb-4">Pending Matches</h2>

          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader>
                    <div className="h-6 bg-muted rounded w-3/4" />
                    <div className="h-4 bg-muted rounded w-1/2 mt-2" />
                  </CardHeader>
                  <CardContent>
                    <div className="h-4 bg-muted rounded" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : pendingMatches.length === 0 ? (
            <Card className="p-12 text-center">
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No pending matches</h3>
              <p className="text-sm text-muted-foreground">
                Our AI will notify you when it finds potential matches for your listings
              </p>
            </Card>
          ) : (
            <div className="space-y-4">
              {pendingMatches.map((match) => (
                <Card key={match.id} className="hover-elevate" data-testid={`card-match-${match.id}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{match.listing?.title || "Listing"}</CardTitle>
                        <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                          <span>Interested Business</span>
                          <span className="text-xs">•</span>
                          <Badge variant="outline" className="text-xs">
                            Match Score: <span className={`ml-1 font-semibold ${getMatchScoreColor(match.matchScore)}`}>
                              {match.matchScore}%
                            </span>
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {match.listing?.wasteType}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        {match.listing?.quantity} {match.listing?.quantityUnit}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        {match.listing?.location}
                      </Badge>
                    </div>

                    <p className="text-sm text-muted-foreground">
                      A business is interested in your {match.listing?.wasteType?.toLowerCase()} listing. 
                      The match score is based on waste type compatibility, location proximity, and quantity requirements.
                    </p>

                    <div className="flex gap-2">
                      <Button variant="default" className="flex-1" data-testid={`button-accept-${match.id}`}>
                        <Check className="w-4 h-4 mr-2" />
                        Accept Match
                      </Button>
                      <Button variant="outline" data-testid={`button-reject-${match.id}`}>
                        <X className="w-4 h-4 mr-2" />
                        Decline
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {acceptedMatches.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold text-foreground mb-4">Active Connections</h2>
            <div className="space-y-4">
              {acceptedMatches.map((match) => (
                <Card key={match.id} className="hover-elevate" data-testid={`card-connection-${match.id}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{match.listing?.title || "Listing"}</CardTitle>
                        <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                          <Badge className="bg-chart-3/15 text-chart-3 border-chart-3/30">
                            Active
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {match.listing?.wasteType}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        {match.listing?.quantity} {match.listing?.quantityUnit}
                      </Badge>
                    </div>

                    <Button variant="outline" className="w-full" data-testid={`button-message-${match.id}`}>
                      Send Message
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
