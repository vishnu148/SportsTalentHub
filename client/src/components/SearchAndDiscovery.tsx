import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, MapPin, Star, Trophy, Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import { SPORTS_LIST } from "@shared/schema";
import CoachCard from "./CoachCard";
import CoachingRequestModal from "./CoachingRequestModal";

interface SearchFilters {
  query: string;
  sport: string;
  location: string;
  minRating: string;
  verified: boolean;
  sortBy: string;
}

export default function SearchAndDiscovery() {
  const [filters, setFilters] = useState<SearchFilters>({
    query: "",
    sport: "",
    location: "",
    minRating: "",
    verified: false,
    sortBy: "rating",
  });
  const [selectedCoach, setSelectedCoach] = useState<any>(null);
  const [showRequestModal, setShowRequestModal] = useState(false);

  // Search coaches
  const { data: searchResults = [], isLoading } = useQuery({
    queryKey: ['/api/coaches/search', filters],
    queryFn: getQueryFn({ on401: "throw" }),
    enabled: true,
  });

  // Popular sports for quick filters
  const popularSports = ["Basketball", "Football", "Soccer", "Tennis", "Swimming", "Track & Field"];

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      query: "",
      sport: "",
      location: "",
      minRating: "",
      verified: false,
      sortBy: "rating",
    });
  };

  const handleRequestCoaching = (coach: any) => {
    setSelectedCoach(coach);
    setShowRequestModal(true);
  };

  return (
    <div className="space-y-6" data-testid="container-search-discovery">
      {/* Search Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Find Your Perfect Coach
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Main Search Bar */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, sport, or specialization..."
                value={filters.query}
                onChange={(e) => handleFilterChange("query", e.target.value)}
                className="pl-10"
                data-testid="input-search-query"
              />
            </div>
            <Button variant="outline" className="px-3">
              <Filter className="h-4 w-4" />
            </Button>
          </div>

          {/* Quick Sport Filters */}
          <div className="flex flex-wrap gap-2">
            <span className="text-sm font-medium">Popular Sports:</span>
            {popularSports.map((sport) => (
              <Badge
                key={sport}
                variant={filters.sport === sport ? "default" : "outline"}
                className="cursor-pointer hover-elevate"
                onClick={() => handleFilterChange("sport", filters.sport === sport ? "" : sport)}
                data-testid={`badge-sport-${sport.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {sport}
              </Badge>
            ))}
          </div>

          {/* Advanced Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <Select value={filters.sport} onValueChange={(value) => handleFilterChange("sport", value)}>
              <SelectTrigger data-testid="select-sport-filter">
                <SelectValue placeholder="Any Sport" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Any Sport</SelectItem>
                {SPORTS_LIST.map((sport) => (
                  <SelectItem key={sport} value={sport}>
                    {sport}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Input
              placeholder="Location"
              value={filters.location}
              onChange={(e) => handleFilterChange("location", e.target.value)}
              data-testid="input-location-filter"
            />

            <Select value={filters.minRating} onValueChange={(value) => handleFilterChange("minRating", value)}>
              <SelectTrigger data-testid="select-rating-filter">
                <SelectValue placeholder="Min Rating" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Any Rating</SelectItem>
                <SelectItem value="4">4+ Stars</SelectItem>
                <SelectItem value="4.5">4.5+ Stars</SelectItem>
                <SelectItem value="5">5 Stars</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.sortBy} onValueChange={(value) => handleFilterChange("sortBy", value)}>
              <SelectTrigger data-testid="select-sort-filter">
                <SelectValue placeholder="Sort By" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rating">Highest Rated</SelectItem>
                <SelectItem value="experience">Most Experienced</SelectItem>
                <SelectItem value="athletes">Most Athletes</SelectItem>
                <SelectItem value="recent">Recently Active</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Filter Actions */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleFilterChange("verified", !filters.verified)}
                className={filters.verified ? "bg-primary text-primary-foreground" : ""}
                data-testid="button-verified-filter"
              >
                <Trophy className="h-4 w-4 mr-2" />
                Verified Only
              </Button>
            </div>
            <Button variant="ghost" size="sm" onClick={clearFilters} data-testid="button-clear-filters">
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Search Results
          </CardTitle>
          {!isLoading && searchResults.length > 0 && (
            <Badge variant="secondary" data-testid="badge-results-count">
              {searchResults.length} coaches found
            </Badge>
          )}
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-32 bg-muted rounded-lg"></div>
                </div>
              ))}
            </div>
          ) : searchResults.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No coaches found matching your criteria.</p>
              <p className="text-sm">Try adjusting your filters or search terms.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {searchResults.map((coach: any) => (
                <CoachCard
                  key={coach.id}
                  coach={coach}
                  onRequestCoaching={handleRequestCoaching}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Coaching Request Modal */}
      <CoachingRequestModal
        isOpen={showRequestModal}
        onClose={() => setShowRequestModal(false)}
        coach={selectedCoach}
      />
    </div>
  );
}