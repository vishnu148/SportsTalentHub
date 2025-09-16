import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  TrendingUp, 
  TrendingDown, 
  Target, 
  AlertTriangle, 
  CheckCircle, 
  Share,
  Download,
  Play,
  Brain
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface AnalysisScore {
  category: string;
  score: number;
  maxScore: number;
  trend: "up" | "down" | "neutral";
}

interface Suggestion {
  id: string;
  category: "technique" | "posture" | "speed" | "injury-risk";
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
}

interface AnalysisReportProps {
  sport: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  overallScore: number;
  scores: AnalysisScore[];
  suggestions: Suggestion[];
  analysisDate: Date;
  aiSummary: string;
  onShareReport?: () => void;
  onDownloadReport?: () => void;
  onWatchVideo?: () => void;
}

export default function AnalysisReport({
  sport,
  videoUrl,
  thumbnailUrl,
  overallScore,
  scores,
  suggestions,
  analysisDate,
  aiSummary,
  onShareReport,
  onDownloadReport,
  onWatchVideo
}: AnalysisReportProps) {
  const getScoreColor = (score: number, maxScore: number) => {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 80) return "text-success";
    if (percentage >= 60) return "text-warning";
    return "text-destructive";
  };

  const getScoreVariant = (score: number, maxScore: number) => {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 80) return "default";
    if (percentage >= 60) return "secondary";
    return "destructive";
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "text-destructive";
      case "medium": return "text-warning";
      default: return "text-muted-foreground";
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "technique": return <Target className="h-4 w-4" />;
      case "posture": return <CheckCircle className="h-4 w-4" />;
      case "speed": return <TrendingUp className="h-4 w-4" />;
      case "injury-risk": return <AlertTriangle className="h-4 w-4" />;
      default: return <Target className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6" data-testid="analysis-report">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" />
                AI Analysis Report - {sport}
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Analyzed {formatDistanceToNow(analysisDate, { addSuffix: true })}
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <Badge 
                variant={getScoreVariant(overallScore, 100)} 
                className="text-lg px-3 py-1"
                data-testid="badge-overall-score"
              >
                {overallScore}/100
              </Badge>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {/* Video Thumbnail */}
          {thumbnailUrl && (
            <div className="relative aspect-video bg-muted rounded-lg overflow-hidden mb-4">
              <img 
                src={thumbnailUrl} 
                alt="Video thumbnail" 
                className="w-full h-full object-cover"
              />
              <Button
                className="absolute inset-0 bg-black/50 hover:bg-black/60"
                variant="ghost"
                onClick={onWatchVideo}
                data-testid="button-play-video"
              >
                <Play className="h-12 w-12 text-white" />
              </Button>
            </div>
          )}
          
          {/* Actions */}
          <div className="flex gap-2">
            <Button variant="outline" onClick={onShareReport} data-testid="button-share-report">
              <Share className="h-4 w-4 mr-2" />
              Share with Coach
            </Button>
            <Button variant="outline" onClick={onDownloadReport} data-testid="button-download-report">
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* AI Summary */}
      <Card>
        <CardHeader>
          <CardTitle>AI Performance Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground leading-relaxed" data-testid="text-ai-summary">
            {aiSummary}
          </p>
        </CardContent>
      </Card>

      {/* Detailed Scores */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {scores.map((score, index) => (
            <div key={index} className="space-y-2" data-testid={`score-${score.category}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{score.category}</span>
                  {score.trend === "up" && <TrendingUp className="h-4 w-4 text-success" />}
                  {score.trend === "down" && <TrendingDown className="h-4 w-4 text-destructive" />}
                </div>
                <span className={`font-bold ${getScoreColor(score.score, score.maxScore)}`}>
                  {score.score}/{score.maxScore}
                </span>
              </div>
              <Progress 
                value={(score.score / score.maxScore) * 100} 
                className="h-2"
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Improvement Suggestions */}
      <Card>
        <CardHeader>
          <CardTitle>Improvement Suggestions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {suggestions.map((suggestion, index) => (
            <div key={suggestion.id} data-testid={`suggestion-${suggestion.id}`}>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-1">
                  {getCategoryIcon(suggestion.category)}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium">{suggestion.title}</h4>
                    <Badge 
                      variant="outline" 
                      className={getPriorityColor(suggestion.priority)}
                    >
                      {suggestion.priority} priority
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {suggestion.description}
                  </p>
                </div>
              </div>
              {index < suggestions.length - 1 && <Separator className="mt-4" />}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}