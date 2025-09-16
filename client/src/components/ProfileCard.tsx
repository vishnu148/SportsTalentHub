import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CheckCircle, MapPin, Calendar, Users, MessageCircle, UserPlus } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface ProfileCardProps {
  id: string;
  name: string;
  role: "athlete" | "coach";
  sport: string | string[];
  location?: string;
  profileImageUrl?: string;
  isVerified?: boolean;
  bio?: string;
  followersCount?: number;
  joinedDate: Date;
  badges?: string[];
  experienceYears?: number;
  onConnect?: () => void;
  onMessage?: () => void;
  isConnected?: boolean;
}

export default function ProfileCard({
  id,
  name,
  role,
  sport,
  location,
  profileImageUrl,
  isVerified = false,
  bio,
  followersCount = 0,
  joinedDate,
  badges = [],
  experienceYears,
  onConnect,
  onMessage,
  isConnected = false
}: ProfileCardProps) {
  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getSportDisplay = () => {
    if (Array.isArray(sport)) {
      return sport.join(', ');
    }
    return sport;
  };

  return (
    <Card className="hover-elevate" data-testid={`card-profile-${id}`}>
      <CardHeader className="pb-4">
        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={profileImageUrl} alt={name} />
            <AvatarFallback className="text-lg">{getInitials(name)}</AvatarFallback>
          </Avatar>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-lg truncate" data-testid={`text-name-${id}`}>
                {name}
              </h3>
              {isVerified && (
                <CheckCircle className="h-5 w-5 text-success flex-shrink-0" data-testid={`icon-verified-${id}`} />
              )}
            </div>
            
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <Badge variant={role === "coach" ? "default" : "secondary"}>
                {role === "coach" ? "Coach" : "Athlete"}
              </Badge>
              <span>•</span>
              <span className="truncate" data-testid={`text-sport-${id}`}>{getSportDisplay()}</span>
            </div>
            
            {location && (
              <div className="flex items-center gap-1 text-sm text-muted-foreground mb-2">
                <MapPin className="h-3 w-3" />
                <span className="truncate">{location}</span>
              </div>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        {bio && (
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2" data-testid={`text-bio-${id}`}>
            {bio}
          </p>
        )}
        
        {/* Stats */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
          {followersCount > 0 && (
            <div className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              <span>{followersCount} followers</span>
            </div>
          )}
          
          {experienceYears && (
            <div className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              <span>{experienceYears} years exp</span>
            </div>
          )}
          
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            <span>Joined {formatDistanceToNow(joinedDate, { addSuffix: true })}</span>
          </div>
        </div>
        
        {/* Badges */}
        {badges.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {badges.slice(0, 3).map((badge, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {badge}
              </Badge>
            ))}
            {badges.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{badges.length - 3} more
              </Badge>
            )}
          </div>
        )}
        
        {/* Actions */}
        <div className="flex gap-2">
          <Button 
            className="flex-1" 
            variant={isConnected ? "outline" : "default"}
            size="sm"
            onClick={onConnect}
            data-testid={`button-connect-${id}`}
          >
            <UserPlus className="h-4 w-4 mr-2" />
            {isConnected ? "Connected" : role === "coach" ? "Request Coaching" : "Follow"}
          </Button>
          
          <Button 
            variant="outline" 
            size="sm"
            onClick={onMessage}
            data-testid={`button-message-${id}`}
          >
            <MessageCircle className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}