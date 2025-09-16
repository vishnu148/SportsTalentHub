import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PlayCircle, Users, Award, TrendingUp } from "lucide-react";
import heroImage from "@assets/generated_images/Athletes_training_diverse_sports_21313fba.png";

export default function HeroSection() {
  return (
    <section className="relative min-h-[600px] flex items-center justify-center overflow-hidden">
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.4)), url(${heroImage})`
        }}
      />
      
      {/* Content */}
      <div className="relative z-10 container px-4 text-center text-white">
        <Badge variant="outline" className="mb-4 bg-black/20 backdrop-blur-sm border-white/30 text-white">
          🚀 AI-Powered Sports Analysis
        </Badge>
        
        <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
          Connect Athletes
          <br />
          <span className="text-primary">& Coaches</span>
        </h1>
        
        <p className="text-xl md:text-2xl mb-8 text-gray-200 max-w-3xl mx-auto">
          Get AI-powered video analysis, connect with verified coaches, and take your performance to the next level
        </p>
        
        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <Button 
            size="lg" 
            className="bg-primary hover:bg-primary/90 text-primary-foreground border-primary-border"
            data-testid="button-join-athlete"
            onClick={() => console.log("Join as Athlete clicked")}
          >
            <PlayCircle className="mr-2 h-5 w-5" />
            Join as Athlete
          </Button>
          <Button 
            size="lg" 
            variant="outline" 
            className="bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20"
            data-testid="button-join-coach"
            onClick={() => console.log("Join as Coach clicked")}
          >
            <Award className="mr-2 h-5 w-5" />
            Join as Coach
          </Button>
        </div>
        
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-2xl mx-auto">
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <Users className="h-6 w-6 mr-2" />
              <span className="text-2xl font-bold">10K+</span>
            </div>
            <p className="text-gray-300">Active Athletes</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <Award className="h-6 w-6 mr-2" />
              <span className="text-2xl font-bold">500+</span>
            </div>
            <p className="text-gray-300">Verified Coaches</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <TrendingUp className="h-6 w-6 mr-2" />
              <span className="text-2xl font-bold">95%</span>
            </div>
            <p className="text-gray-300">Success Rate</p>
          </div>
        </div>
      </div>
    </section>
  );
}