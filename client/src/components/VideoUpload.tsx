import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, Video, X, CheckCircle, AlertCircle } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { SPORTS_LIST } from "@shared/schema";

interface VideoUploadProps {
  onVideoUpload?: (file: File, sport: string) => void;
}

export default function VideoUpload({ onVideoUpload }: VideoUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedSport, setSelectedSport] = useState<string>("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const uploadVideoMutation = useMutation({
    mutationFn: async ({ file, sport }: { file: File; sport: string }) => {
      const formData = new FormData();
      formData.append('video', file);
      formData.append('sport', sport);

      const response = await fetch('/api/videos/upload', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth-token')}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      return response.json();
    },
    onSuccess: (data) => {
      setUploadStatus("success");
      setIsUploading(false);
      toast({
        title: "Success!",
        description: "Video uploaded successfully and queued for analysis",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/athletes'] });
      onVideoUpload?.(selectedFile!, selectedSport);
    },
    onError: (error: any) => {
      setUploadStatus("error");
      setIsUploading(false);
      toast({
        title: "Upload Failed",
        description: error.message || "Failed to upload video",
        variant: "destructive",
      });
    }
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check file type
      if (!file.type.startsWith('video/')) {
        console.log("Please select a video file");
        return;
      }
      
      // Check file size (50MB limit for demo)
      if (file.size > 50 * 1024 * 1024) {
        console.log("File size must be less than 50MB");
        return;
      }
      
      setSelectedFile(file);
      setUploadStatus("idle");
      setUploadProgress(0);
    }
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect({ target: { files: [file] } } as any);
    }
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
  };

  const handleUpload = () => {
    if (!selectedFile || !selectedSport) return;
    
    setIsUploading(true);
    setUploadStatus("uploading");
    setUploadProgress(0);

    // Simulate progress during upload
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90; // Let the mutation complete to reach 100%
        }
        return prev + 10;
      });
    }, 300);

    uploadVideoMutation.mutate({ file: selectedFile, sport: selectedSport });
  };

  const removeFile = () => {
    setSelectedFile(null);
    setUploadStatus("idle");
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const getSportInstructions = (sport: string) => {
    const instructions: Record<string, string> = {
      "Cricket": "Record 15-20 seconds of batting stance and swing from side angle",
      "Football": "Record dribbling or shooting technique from multiple angles",
      "Athletics": "Record sprint form from side view for 10-15 seconds",
      "Weightlifting": "Record full lift movement from side angle",
      "Tennis": "Record serve or forehand technique from side view",
      "Basketball": "Record shooting form or dribbling technique"
    };
    return instructions[sport] || "Record your technique clearly from side angle";
  };

  return (
    <Card data-testid="card-video-upload">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Video className="h-5 w-5" />
          Upload Training Video
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Sport Selection */}
        <div>
          <label className="text-sm font-medium mb-2 block">Select Sport</label>
          <Select value={selectedSport} onValueChange={setSelectedSport} data-testid="select-sport">
            <SelectTrigger>
              <SelectValue placeholder="Choose your sport..." />
            </SelectTrigger>
            <SelectContent>
              {SPORTS_LIST.map((sport) => (
                <SelectItem key={sport} value={sport}>
                  {sport}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {selectedSport && (
            <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-950/30 rounded-md">
              <p className="text-sm text-blue-700 dark:text-blue-300">
                <strong>Tip:</strong> {getSportInstructions(selectedSport)}
              </p>
            </div>
          )}
        </div>

        {/* File Upload Area */}
        <div
          className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 transition-colors"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onClick={() => fileInputRef.current?.click()}
          data-testid="dropzone-video"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            onChange={handleFileSelect}
            className="hidden"
            data-testid="input-video-file"
          />
          
          {!selectedFile ? (
            <div>
              <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-lg font-medium mb-2">Drop your video here</p>
              <p className="text-sm text-muted-foreground mb-4">
                Or click to browse (Max 50MB, MP4/MOV/AVI)
              </p>
              <Button variant="outline" type="button">
                Choose File
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-4">
                <Video className="h-8 w-8 text-primary" />
                <div className="text-left">
                  <p className="font-medium" data-testid="text-filename">{selectedFile.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile();
                  }}
                  data-testid="button-remove-file"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              
              {uploadStatus === "uploading" && (
                <div className="space-y-2">
                  <Progress value={uploadProgress} className="w-full" />
                  <p className="text-sm text-muted-foreground">
                    Uploading... {uploadProgress}%
                  </p>
                </div>
              )}
              
              {uploadStatus === "success" && (
                <div className="flex items-center justify-center gap-2 text-success">
                  <CheckCircle className="h-5 w-5" />
                  <span className="font-medium">Upload successful!</span>
                </div>
              )}
              
              {uploadStatus === "error" && (
                <div className="flex items-center justify-center gap-2 text-destructive">
                  <AlertCircle className="h-5 w-5" />
                  <span className="font-medium">Upload failed. Please try again.</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Upload Button */}
        <div className="flex justify-end">
          <Button
            onClick={handleUpload}
            disabled={!selectedFile || !selectedSport || isUploading || uploadStatus === "success"}
            data-testid="button-upload-video"
          >
            {isUploading ? "Uploading..." : uploadStatus === "success" ? "Uploaded" : "Upload & Analyze"}
          </Button>
        </div>
        
        {uploadStatus === "success" && (
          <div className="mt-4 p-4 bg-muted rounded-lg">
            <h4 className="font-medium mb-2">Next Steps:</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• AI analysis will be completed in 2-3 minutes</li>
              <li>• You'll receive a detailed performance report</li>
              <li>• Share your video with coaches for feedback</li>
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}