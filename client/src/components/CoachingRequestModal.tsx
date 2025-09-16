import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star, MapPin, Trophy } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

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

interface CoachingRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  coach: Coach | null;
}

export default function CoachingRequestModal({
  isOpen,
  onClose,
  coach,
}: CoachingRequestModalProps) {
  const [message, setMessage] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const sendRequestMutation = useMutation({
    mutationFn: async ({ coachId, message }: { coachId: string; message: string }) => {
      const response = await apiRequest("POST", "/api/coaching-requests", {
        coach_id: coachId,
        message,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Request Sent!",
        description: "Your coaching request has been sent successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/coaching-requests'] });
      setMessage("");
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Send Request",
        description: error.message || "Please try again later.",
        variant: "destructive",
      });
    }
  });

  const handleSendRequest = () => {
    if (!coach || !message.trim()) return;
    sendRequestMutation.mutate({ coachId: coach.user_id, message: message.trim() });
  };

  if (!coach) return null;

  const initials = coach.full_name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md" data-testid="dialog-coaching-request">
        <DialogHeader>
          <DialogTitle>Request Coaching</DialogTitle>
          <DialogDescription>
            Send a personalized request to connect with this coach
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Coach Profile Card */}
          <div className="flex items-start space-x-3 p-3 border rounded-lg">
            <Avatar className="h-12 w-12">
              <AvatarImage src={coach.profile_image_url} alt={coach.full_name} />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm truncate" data-testid="text-coach-name">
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
                <div className="flex items-center text-xs text-muted-foreground mt-1">
                  <MapPin className="h-3 w-3 mr-1" />
                  {coach.location}
                </div>
              )}
              
              <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                {coach.experience_years && (
                  <span>{coach.experience_years}+ years exp</span>
                )}
                {coach.rating && (
                  <div className="flex items-center">
                    <Star className="h-3 w-3 mr-1 fill-current text-yellow-500" />
                    {coach.rating.toFixed(1)}
                  </div>
                )}
                {coach.total_athletes && (
                  <span>{coach.total_athletes} athletes</span>
                )}
              </div>
              
              {coach.specializations && coach.specializations.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {coach.specializations.slice(0, 3).map((sport) => (
                    <Badge key={sport} variant="outline" className="text-xs">
                      {sport}
                    </Badge>
                  ))}
                  {coach.specializations.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{coach.specializations.length - 3}
                    </Badge>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Message Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Personal Message
            </label>
            <Textarea
              placeholder="Hi! I'm interested in improving my [sport] skills. I'd love to work with you because..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              data-testid="textarea-request-message"
            />
            <p className="text-xs text-muted-foreground">
              Tip: Mention your goals, current skill level, and why you chose this coach
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={onClose} data-testid="button-cancel">
              Cancel
            </Button>
            <Button
              onClick={handleSendRequest}
              disabled={!message.trim() || sendRequestMutation.isPending}
              data-testid="button-send-request"
            >
              {sendRequestMutation.isPending ? "Sending..." : "Send Request"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}