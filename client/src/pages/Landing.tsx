import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  CheckCircle, 
  Star, 
  TrendingUp, 
  Users, 
  Award, 
  Brain,
  Video,
  MessageCircle,
  Shield
} from "lucide-react";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import ProfileCard from "@/components/ProfileCard";
import AuthModal from "@/components/AuthModal";

export default function Landing() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("register");
  const [selectedRole, setSelectedRole] = useState<"athlete" | "coach">("athlete");

  const handleJoinClick = (role: "athlete" | "coach") => {
    setAuthMode("register");
    setSelectedRole(role);
    setIsAuthModalOpen(true);
    console.log(`Join as ${role} clicked`);
  };

  const mockCoaches = [
    {
      id: "coach1",
      name: "Rajesh Kumar",
      role: "coach" as const,
      sport: ["Cricket", "Baseball"],
      location: "Mumbai, India",
      isVerified: true,
      bio: "Former national cricket player with 15+ years coaching experience. Specialized in batting techniques.",
      followersCount: 1250,
      joinedDate: new Date(2020, 5, 15),
      badges: ["Pro Level", "Verified", "Expert"],
      experienceYears: 15,
    },
    {
      id: "coach2", 
      name: "Sarah Johnson",
      role: "coach" as const,
      sport: ["Athletics", "Marathon"],
      location: "London, UK",
      isVerified: true,
      bio: "Olympic athletics coach specializing in distance running and technique optimization.",
      followersCount: 2100,
      joinedDate: new Date(2019, 8, 22),
      badges: ["Olympic Coach", "Certified"],
      experienceYears: 20,
    },
    {
      id: "coach3",
      name: "Michael Chen",
      role: "coach" as const,
      sport: ["Weightlifting", "Powerlifting"],
      location: "Singapore",
      isVerified: true,
      bio: "Strength and conditioning specialist with focus on proper lifting form and injury prevention.",
      followersCount: 890,
      joinedDate: new Date(2021, 2, 8),
      badges: ["Strength Coach", "Certified"],
      experienceYears: 12,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header showMobileMenu={false} />
      
      {/* Hero Section */}
      <HeroSection />
      
      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container px-4">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4">Why Choose SportsTalent?</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything You Need to Excel
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              From AI-powered analysis to verified coaching, we provide the complete ecosystem for athletic development
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: <Brain className="h-8 w-8 text-primary" />,
                title: "AI-Powered Analysis",
                description: "Get instant feedback on your technique using advanced pose detection and sport-specific algorithms"
              },
              {
                icon: <Shield className="h-8 w-8 text-success" />,
                title: "Verified Coaches",
                description: "Connect with certified professionals who have been thoroughly vetted for their expertise"
              },
              {
                icon: <Video className="h-8 w-8 text-primary" />,
                title: "Video Analysis",
                description: "Upload training videos and receive detailed breakdowns with actionable improvement tips"
              },
              {
                icon: <MessageCircle className="h-8 w-8 text-primary" />,
                title: "Real-time Chat",
                description: "Communicate directly with coaches through our secure messaging platform"
              },
              {
                icon: <TrendingUp className="h-8 w-8 text-success" />,
                title: "Progress Tracking",
                description: "Monitor your improvement over time with detailed performance metrics and trends"
              },
              {
                icon: <Award className="h-8 w-8 text-warning" />,
                title: "30+ Sports",
                description: "From cricket to weightlifting, we support analysis for all major sports disciplines"
              }
            ].map((feature, index) => (
              <Card key={index} className="text-center hover-elevate">
                <CardHeader>
                  <div className="mx-auto mb-4 w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Coaches */}
      <section className="py-20">
        <div className="container px-4">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4">Meet Our Experts</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Featured Verified Coaches
            </h2>
            <p className="text-xl text-muted-foreground">
              Learn from the best in the industry
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {mockCoaches.map((coach) => (
              <ProfileCard
                key={coach.id}
                {...coach}
                onConnect={() => handleJoinClick("athlete")}
                onMessage={() => setIsAuthModalOpen(true)}
              />
            ))}
          </div>

          <div className="text-center mt-12">
            <Button size="lg" variant="outline" onClick={() => console.log("View all coaches")}>
              View All Coaches
            </Button>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-muted/30">
        <div className="container px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              How It Works
            </h2>
            <p className="text-xl text-muted-foreground">
              Get started in minutes
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "1",
                title: "Sign Up & Choose Role",
                description: "Register as an athlete or coach using phone verification"
              },
              {
                step: "2", 
                title: "Upload & Analyze",
                description: "Athletes upload videos for AI analysis, coaches get verification"
              },
              {
                step: "3",
                title: "Connect & Improve",
                description: "Match with coaches/athletes, chat, and track progress"
              }
            ].map((step, index) => (
              <Card key={index} className="text-center">
                <CardHeader>
                  <div className="mx-auto mb-4 w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xl font-bold">
                    {step.step}
                  </div>
                  <CardTitle>{step.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{step.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20">
        <div className="container px-4">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4">Success Stories</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              What Our Users Say
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                name: "Arjun Patel",
                role: "Cricket Athlete",
                rating: 5,
                text: "The AI analysis helped me improve my batting average by 30%. The coaching connection was seamless!"
              },
              {
                name: "Lisa Rodriguez",
                role: "Athletics Coach", 
                rating: 5,
                text: "Amazing platform to find dedicated athletes. The verification process ensures quality connections."
              },
              {
                name: "David Kim",
                role: "Weightlifting Athlete",
                rating: 5,
                text: "Real-time feedback on my form prevented injuries and improved my technique significantly."
              }
            ].map((testimonial, index) => (
              <Card key={index}>
                <CardContent className="pt-6">
                  <div className="flex mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 text-warning fill-current" />
                    ))}
                  </div>
                  <p className="text-muted-foreground mb-4">"{testimonial.text}"</p>
                  <div className="font-medium">{testimonial.name}</div>
                  <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Take Your Performance to the Next Level?
          </h2>
          <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
            Join thousands of athletes and coaches already using SportsTalent to achieve their goals
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              variant="secondary"
              onClick={() => handleJoinClick("athlete")}
              data-testid="button-cta-athlete"
            >
              Join as Athlete
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary"
              onClick={() => handleJoinClick("coach")}
              data-testid="button-cta-coach"
            >
              Join as Coach
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-muted/30">
        <div className="container px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">ST</span>
              </div>
              <span className="font-bold">SportsTalent</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 SportsTalent. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        mode={authMode}
        onModeChange={setAuthMode}
        initialRole={selectedRole}
      />
    </div>
  );
}