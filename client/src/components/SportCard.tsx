import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Play, Eye, Calendar } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface SportCardProps {
  sport: string;
  videoCount: number;
  latestScore?: number;
  thumbnailUrl?: string;
  lastActivity: Date;
  onClick?: () => void;
}

export default function SportCard({ 
  sport, 
  videoCount, 
  latestScore, 
  thumbnailUrl, 
  lastActivity,
  onClick 
}: SportCardProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-success";
    if (score >= 60) return "text-warning";
    return "text-destructive";
  };

  const getScoreBadgeVariant = (score: number) => {
    if (score >= 80) return "default";
    if (score >= 60) return "secondary";
    return "destructive";
  };

  return (
    <Card className="hover-elevate cursor-pointer group" onClick={onClick} data-testid={`card-sport-${sport}`}>
      <CardContent className="p-0">
        {/* Thumbnail */}
        <div className="relative aspect-video bg-muted rounded-t-lg overflow-hidden">
          {thumbnailUrl ? (
            <img 
              src={thumbnailUrl} 
              alt={`${sport} thumbnail`} 
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/10 to-accent/20 flex items-center justify-center">
              <Play className="h-12 w-12 text-muted-foreground" />
            </div>
          )}
          
          {/* Video Count Overlay */}
          <div className="absolute top-2 right-2">
            <Badge variant="secondary" className="bg-black/50 text-white border-0">
              <Eye className="h-3 w-3 mr-1" />
              {videoCount}
            </Badge>
          </div>
          
          {/* Score Badge */}
          {latestScore && (
            <div className="absolute bottom-2 right-2">
              <Badge variant={getScoreBadgeVariant(latestScore)} className="font-semibold">
                {latestScore}/100
              </Badge>
            </div>
          )}
        </div>
        
        {/* Content */}
        <div className="p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-lg" data-testid={`text-sport-name-${sport}`}>
              {sport}
            </h3>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                console.log(`View ${sport} details clicked`);
              }}
              data-testid={`button-view-${sport}`}
            >
              View
            </Button>
          </div>
          
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <div className="flex items-center">
              <Calendar className="h-3 w-3 mr-1" />
              {formatDistanceToNow(lastActivity, { addSuffix: true })}
            </div>
            
            {latestScore && (
              <div className={`font-medium ${getScoreColor(latestScore)}`}>
                Latest: {latestScore}%
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}