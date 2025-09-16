import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { apiRequest, setAuthToken } from "@/lib/queryClient";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { User, Smartphone, Mail, MapPin, Clock } from "lucide-react";
import { SPORTS_LIST } from "@shared/schema";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "login" | "register";
  onModeChange: (mode: "login" | "register") => void;
  initialRole?: "athlete" | "coach";
}

export default function AuthModal({ isOpen, onClose, mode, onModeChange, initialRole }: AuthModalProps) {
  const [step, setStep] = useState<"auth" | "otp" | "profile">("auth");
  const [role, setRole] = useState<"athlete" | "coach">(initialRole || "athlete");
  const [formData, setFormData] = useState({
    phone: "",
    email: "",
    password: "",
    fullName: "",
    sport: "",
    bio: "",
    location: "",
    age: "",
    gender: "",
    experienceYears: "",
    specializations: [] as string[],
  });
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const { login } = useAuth();

  // API mutations
  const sendOTPMutation = useMutation({
    mutationFn: async (phone: string) => {
      const response = await apiRequest("POST", "/api/auth/send-otp", { phone });
      return response.json();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send OTP",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  });

  const verifyOTPMutation = useMutation({
    mutationFn: async ({ phone, code }: { phone: string; code: string }) => {
      const response = await apiRequest("POST", "/api/auth/verify-otp", { phone, code });
      return response.json();
    },
    onError: (error: any) => {
      toast({
        title: "Error", 
        description: error.message || "Invalid OTP",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  });

  const registerMutation = useMutation({
    mutationFn: async (userData: any) => {
      const response = await apiRequest("POST", "/api/auth/register", userData);
      return response.json();
    },
    onSuccess: (data) => {
      if (data.token) {
        login(data.token);
        toast({
          title: "Success",
          description: "Account created successfully!",
        });
        onClose();
        setLocation(`/dashboard/${data.user.role}`);
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create account",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  });

  const handleSendOTP = () => {
    setIsLoading(true);
    sendOTPMutation.mutate(formData.phone, {
      onSuccess: () => {
        setStep("otp");
        setIsLoading(false);
        toast({
          title: "OTP Sent",
          description: `Verification code sent to ${formData.phone}`,
        });
      }
    });
  };

  const handleVerifyOTP = () => {
    setIsLoading(true);
    verifyOTPMutation.mutate({ phone: formData.phone, code: otp }, {
      onSuccess: (data) => {
        setIsLoading(false);
        if (data.isNewUser && mode === "register") {
          setStep("profile");
        } else if (!data.isNewUser) {
          // Existing user login
          if (data.token) {
            login(data.token);
            toast({
              title: "Welcome back!",
              description: "Successfully signed in",
            });
            onClose();
            setLocation(`/dashboard/${data.user.role}`);
          }
        } else {
          setStep("profile");
        }
      }
    });
  };

  const handleCompleteRegistration = () => {
    setIsLoading(true);
    const registrationData = {
      role,
      full_name: formData.fullName,
      phone: formData.phone,
      email: formData.email || null,
      bio: formData.bio || null,
      location: formData.location || null,
      // Profile specific data
      sport: formData.sport,
      age: role === "athlete" ? parseInt(formData.age) || null : null,
      gender: role === "athlete" ? formData.gender || null : null,
      experience_years: role === "coach" ? parseInt(formData.experienceYears) || null : null,
      specializations: role === "coach" ? [formData.sport, ...formData.specializations] : null,
    };

    registerMutation.mutate(registrationData);
  };

  const addSpecialization = (sport: string) => {
    if (!formData.specializations.includes(sport)) {
      setFormData(prev => ({
        ...prev,
        specializations: [...prev.specializations, sport]
      }));
    }
  };

  const removeSpecialization = (sport: string) => {
    setFormData(prev => ({
      ...prev,
      specializations: prev.specializations.filter(s => s !== sport)
    }));
  };

  const renderAuthStep = () => (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold">
          {mode === "login" ? "Welcome Back" : "Join SportsTalent"}
        </h2>
        <p className="text-muted-foreground">
          {mode === "login" 
            ? "Sign in to your account" 
            : "Connect with athletes and coaches worldwide"
          }
        </p>
      </div>

      {mode === "register" && (
        <div>
          <Label className="text-base font-medium">I am a...</Label>
          <RadioGroup value={role} onValueChange={(value: "athlete" | "coach") => setRole(value)} className="mt-2">
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="athlete" id="athlete" data-testid="radio-athlete" />
              <Label htmlFor="athlete">Athlete - Get coaching and improve performance</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="coach" id="coach" data-testid="radio-coach" />
              <Label htmlFor="coach">Coach - Help athletes reach their potential</Label>
            </div>
          </RadioGroup>
        </div>
      )}

      <div className="space-y-3">
        <div>
          <Label htmlFor="phone">Phone Number</Label>
          <div className="relative">
            <Smartphone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="phone"
              type="tel"
              placeholder="+91 9876543210"
              className="pl-10"
              value={formData.phone}
              onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
              data-testid="input-phone"
            />
          </div>
        </div>

        {mode === "register" && (
          <>
            <div>
              <Label htmlFor="email">Email (Optional)</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="your.email@example.com"
                  className="pl-10"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  data-testid="input-email"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="fullName">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="fullName"
                  placeholder="Your full name"
                  className="pl-10"
                  value={formData.fullName}
                  onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                  data-testid="input-fullname"
                />
              </div>
            </div>
          </>
        )}
      </div>

      <Button
        className="w-full"
        onClick={handleSendOTP}
        disabled={!formData.phone || isLoading}
        data-testid="button-send-otp"
      >
        {isLoading ? "Sending OTP..." : "Send OTP"}
      </Button>

      <div className="text-center">
        <button
          className="text-sm text-primary hover:underline"
          onClick={() => onModeChange(mode === "login" ? "register" : "login")}
          data-testid="link-toggle-mode"
        >
          {mode === "login" 
            ? "New here? Create an account" 
            : "Already have an account? Sign in"
          }
        </button>
      </div>
    </div>
  );

  const renderOTPStep = () => (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold">Verify Phone Number</h2>
        <p className="text-muted-foreground">
          We sent a 6-digit code to {formData.phone}
        </p>
      </div>

      <div>
        <Label htmlFor="otp">Enter OTP</Label>
        <Input
          id="otp"
          placeholder="123456"
          className="text-center text-2xl tracking-wider"
          maxLength={6}
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          data-testid="input-otp"
        />
      </div>

      <Button
        className="w-full"
        onClick={handleVerifyOTP}
        disabled={otp.length !== 6 || isLoading}
        data-testid="button-verify-otp"
      >
        {isLoading ? "Verifying..." : "Verify & Continue"}
      </Button>

      <div className="text-center">
        <button
          className="text-sm text-primary hover:underline"
          onClick={() => setStep("auth")}
          data-testid="button-back-to-phone"
        >
          ← Change phone number
        </button>
      </div>
    </div>
  );

  const renderProfileStep = () => (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold">Complete Your Profile</h2>
        <p className="text-muted-foreground">
          Tell us more about yourself as {role === "athlete" ? "an athlete" : "a coach"}
        </p>
      </div>

      <div className="space-y-3">
        <div>
          <Label htmlFor="sport">
            {role === "athlete" ? "Primary Sport" : "Sports You Coach"}
          </Label>
          <Select value={formData.sport} onValueChange={(value) => setFormData(prev => ({ ...prev, sport: value }))}>
            <SelectTrigger data-testid="select-sport">
              <SelectValue placeholder="Select sport..." />
            </SelectTrigger>
            <SelectContent>
              {SPORTS_LIST.map((sport) => (
                <SelectItem key={sport} value={sport}>
                  {sport}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {role === "athlete" && (
          <>
            <div>
              <Label htmlFor="age">Age</Label>
              <Input
                id="age"
                type="number"
                placeholder="25"
                value={formData.age}
                onChange={(e) => setFormData(prev => ({ ...prev, age: e.target.value }))}
                data-testid="input-age"
              />
            </div>

            <div>
              <Label htmlFor="gender">Gender</Label>
              <Select value={formData.gender} onValueChange={(value) => setFormData(prev => ({ ...prev, gender: value }))}>
                <SelectTrigger data-testid="select-gender">
                  <SelectValue placeholder="Select gender..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        )}

        {role === "coach" && (
          <>
            <div>
              <Label>Additional Specializations</Label>
              <div className="flex flex-wrap gap-2 mt-2 mb-2">
                {formData.specializations.map((sport) => (
                  <Badge 
                    key={sport} 
                    variant="secondary" 
                    className="cursor-pointer"
                    onClick={() => removeSpecialization(sport)}
                  >
                    {sport} ×
                  </Badge>
                ))}
              </div>
              <Select onValueChange={addSpecialization}>
                <SelectTrigger data-testid="select-specializations">
                  <SelectValue placeholder="Add specialization..." />
                </SelectTrigger>
                <SelectContent>
                  {SPORTS_LIST.filter(sport => !formData.specializations.includes(sport) && sport !== formData.sport).map((sport) => (
                    <SelectItem key={sport} value={sport}>
                      {sport}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="experience">Years of Experience</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="experience"
                  type="number"
                  placeholder="5"
                  className="pl-10"
                  value={formData.experienceYears}
                  onChange={(e) => setFormData(prev => ({ ...prev, experienceYears: e.target.value }))}
                  data-testid="input-experience"
                />
              </div>
            </div>
          </>
        )}

        <div>
          <Label htmlFor="location">Location</Label>
          <div className="relative">
            <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="location"
              placeholder="Mumbai, India"
              className="pl-10"
              value={formData.location}
              onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
              data-testid="input-location"
            />
          </div>
        </div>

        <div>
          <Label htmlFor="bio">Bio</Label>
          <Textarea
            id="bio"
            placeholder={role === "athlete" 
              ? "Tell us about your athletic goals and background..."
              : "Describe your coaching philosophy and experience..."
            }
            className="resize-none"
            rows={3}
            value={formData.bio}
            onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
            data-testid="textarea-bio"
          />
        </div>
      </div>

      <Button
        className="w-full"
        onClick={handleCompleteRegistration}
        disabled={
          !formData.sport || 
          !formData.fullName ||
          (role === "athlete" && (!formData.age || !formData.gender)) ||
          (role === "coach" && !formData.experienceYears) ||
          isLoading
        }
        data-testid="button-complete-registration"
      >
        {isLoading ? "Creating Account..." : "Complete Registration"}
      </Button>
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" data-testid="modal-auth">
        <DialogHeader>
          <DialogTitle className="sr-only">Authentication</DialogTitle>
        </DialogHeader>
        
        {step === "auth" && renderAuthStep()}
        {step === "otp" && renderOTPStep()}
        {step === "profile" && renderProfileStep()}
      </DialogContent>
    </Dialog>
  );
}