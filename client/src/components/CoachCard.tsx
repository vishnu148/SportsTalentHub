import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star, MapPin, Trophy, MessageCircle } from "lucide-react";

interface Coach {
  id: string;
  user_id: string;
  full_name: string;
  profile_image_url?: string;
  bio?: string;
  location?: string;
  experience_years?: number;
  specializations?: string[];
  rating?: number;
  total_athletes?: number;
  verified?: boolean;
}

interface CoachCardProps {
  coach: Coach;
  onRequestCoaching: (coach: Coach) => void;
}

export default function CoachCard({ coach, onRequestCoaching }: CoachCardProps) {
  const initials = coach.full_name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <Card className="hover-elevate" data-testid={`card-coach-${coach.id}`}>
      <CardContent className="p-4">
        <div className="flex items-start space-x-4">
          {/* Avatar */}
          <Avatar className="h-16 w-16 flex-shrink-0">
            <AvatarImage src={coach.profile_image_url} alt={coach.full_name} />
            <AvatarFallback className="bg-primary/10">{initials}</AvatarFallback>
          </Avatar>

          {/* Content */}
          <div className="flex-1 min-w-0 space-y-2">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-lg truncate" data-testid="text-coach-name">
                    {coach.full_name}
                  </h3>
                  {coach.verified && (
                    <Badge variant="secondary" className="text-xs">
                      <Trophy className="h-3 w-3 mr-1" />
                      Verified
                    </Badge>
                  )}
                </div>
                
                {coach.location && (
                  <div className="flex items-center text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 mr-1" />
                    {coach.location}
                  </div>
                )}
              </div>
              
              <Button
                onClick={() => onRequestCoaching(coach)}
                size="sm"
                data-testid="button-request-coaching"
              >
                <MessageCircle className="h-4 w-4 mr-2" />
                Connect
              </Button>
            </div>

            {/* Bio */}
            {coach.bio && (
              <p className="text-sm text-muted-foreground line-clamp-2">
                {coach.bio}
              </p>
            )}

            {/* Stats */}
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              {coach.experience_years && (
                <span data-testid="text-experience">
                  {coach.experience_years}+ years experience
                </span>
              )}
              {coach.rating && (
                <div className="flex items-center" data-testid="text-rating">
                  <Star className="h-4 w-4 mr-1 fill-current text-yellow-500" />
                  {coach.rating.toFixed(1)}
                </div>
              )}
              {coach.total_athletes && (
                <span data-testid="text-athletes">
                  {coach.total_athletes} athletes coached
                </span>
              )}
            </div>

            {/* Specializations */}
            {coach.specializations && coach.specializations.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {coach.specializations.slice(0, 4).map((sport) => (
                  <Badge key={sport} variant="outline" className="text-xs">
                    {sport}
                  </Badge>
                ))}
                {coach.specializations.length > 4 && (
                  <Badge variant="outline" className="text-xs">
                    +{coach.specializations.length - 4} more
                  </Badge>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}