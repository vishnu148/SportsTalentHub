import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, FileText, Check, X } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface VerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function VerificationModal({ isOpen, onClose }: VerificationModalProps) {
  const [formData, setFormData] = useState({
    certifications: "",
    achievements: "",
    experience_description: "",
  });
  const [documents, setDocuments] = useState<File[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const submitVerificationMutation = useMutation({
    mutationFn: async (data: any) => {
      const formData = new FormData();
      formData.append('certifications', data.certifications);
      formData.append('achievements', data.achievements);
      formData.append('experience_description', data.experience_description);
      
      data.documents.forEach((file: File, index: number) => {
        formData.append(`documents`, file);
      });

      const response = await fetch('/api/verification/submit', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth-token')}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to submit verification');
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Verification Submitted!",
        description: "Your verification documents have been submitted for review. We'll notify you within 2-3 business days.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/users/me'] });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Submission Failed",
        description: error.message || "Please try again later.",
        variant: "destructive",
      });
    }
  });

  const handleDocumentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles = files.filter(file => 
      file.type.includes('pdf') || 
      file.type.includes('image') ||
      file.type.includes('document')
    );
    
    if (validFiles.length !== files.length) {
      toast({
        title: "Invalid Files",
        description: "Please upload only PDF, image, or document files.",
        variant: "destructive",
      });
    }

    setDocuments(prev => [...prev, ...validFiles].slice(0, 5)); // Max 5 files
  };

  const removeDocument = (index: number) => {
    setDocuments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.certifications.trim() || documents.length === 0) {
      toast({
        title: "Missing Information",
        description: "Please fill in certifications and upload at least one document.",
        variant: "destructive",
      });
      return;
    }

    submitVerificationMutation.mutate({ ...formData, documents });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto" data-testid="dialog-verification">
        <DialogHeader>
          <DialogTitle>Coach Verification</DialogTitle>
          <DialogDescription>
            Submit your credentials to become a verified coach on our platform
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Certifications */}
          <div className="space-y-2">
            <Label htmlFor="certifications">
              Certifications & Qualifications *
            </Label>
            <Textarea
              id="certifications"
              placeholder="List your coaching certifications, licenses, and qualifications..."
              value={formData.certifications}
              onChange={(e) => setFormData(prev => ({ ...prev, certifications: e.target.value }))}
              rows={3}
              data-testid="textarea-certifications"
            />
          </div>

          {/* Achievements */}
          <div className="space-y-2">
            <Label htmlFor="achievements">
              Notable Achievements
            </Label>
            <Textarea
              id="achievements"
              placeholder="Awards, recognition, notable athletes coached..."
              value={formData.achievements}
              onChange={(e) => setFormData(prev => ({ ...prev, achievements: e.target.value }))}
              rows={3}
              data-testid="textarea-achievements"
            />
          </div>

          {/* Experience Description */}
          <div className="space-y-2">
            <Label htmlFor="experience">
              Coaching Experience
            </Label>
            <Textarea
              id="experience"
              placeholder="Describe your coaching background and methodology..."
              value={formData.experience_description}
              onChange={(e) => setFormData(prev => ({ ...prev, experience_description: e.target.value }))}
              rows={3}
              data-testid="textarea-experience"
            />
          </div>

          {/* Document Upload */}
          <div className="space-y-2">
            <Label>Supporting Documents *</Label>
            <Card className="border-dashed border-2 hover:border-primary/50 transition-colors">
              <CardContent className="p-4">
                <div className="text-center">
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    onChange={handleDocumentUpload}
                    className="hidden"
                    id="document-upload"
                  />
                  <label 
                    htmlFor="document-upload"
                    className="cursor-pointer flex flex-col items-center space-y-2"
                    data-testid="label-document-upload"
                  >
                    <Upload className="h-6 w-6 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      Upload certificates, licenses, or credentials
                    </span>
                    <span className="text-xs text-muted-foreground">
                      PDF, JPG, PNG, DOC (Max 5 files)
                    </span>
                  </label>
                </div>
              </CardContent>
            </Card>

            {/* Uploaded Documents */}
            {documents.length > 0 && (
              <div className="space-y-2">
                {documents.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 bg-muted rounded-md"
                    data-testid={`document-item-${index}`}
                  >
                    <div className="flex items-center space-x-2">
                      <FileText className="h-4 w-4" />
                      <span className="text-sm truncate">{file.name}</span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeDocument(index)}
                      data-testid={`button-remove-document-${index}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Info Notice */}
          <div className="bg-blue-50 dark:bg-blue-950/20 p-3 rounded-md">
            <p className="text-xs text-blue-700 dark:text-blue-300">
              <strong>Review Process:</strong> Our team will review your application within 2-3 business days. 
              Verified coaches get a verification badge and higher visibility in search results.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose} data-testid="button-cancel">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitVerificationMutation.isPending}
              data-testid="button-submit-verification"
            >
              {submitVerificationMutation.isPending ? "Submitting..." : "Submit for Review"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}