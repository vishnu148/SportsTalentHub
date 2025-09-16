import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface VideoAnalysisData {
  videoId: string;
  keypoints?: any;
}

export function useVideoAnalysis() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const analyzeVideoMutation = useMutation({
    mutationFn: async ({ videoId, keypoints }: VideoAnalysisData) => {
      const response = await apiRequest("POST", `/api/videos/${videoId}/analyze`, { keypoints });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Analysis Complete!",
        description: "Your video has been analyzed. Check the results.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/athletes'] });
      return data;
    },
    onError: (error: any) => {
      toast({
        title: "Analysis Failed",
        description: error.message || "Failed to analyze video",
        variant: "destructive",
      });
    }
  });

  return {
    analyzeVideo: analyzeVideoMutation.mutate,
    isAnalyzing: analyzeVideoMutation.isPending,
    error: analyzeVideoMutation.error,
  };
}