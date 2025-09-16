import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Upload, 
  TrendingUp, 
  Users, 
  MessageCircle, 
  Award,
  Video,
  Calendar,
  Target,
  Bell
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import Header from "@/components/Header";
import SportCard from "@/components/SportCard";
import VideoUpload from "@/components/VideoUpload";
import ProfileCard from "@/components/ProfileCard";
import ChatInterface from "@/components/ChatInterface";

interface DashboardProps {
  userRole: "athlete" | "coach";
}

export default function Dashboard({ userRole = "athlete" }: DashboardProps) {
  const [selectedTab, setSelectedTab] = useState("overview");
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showChatModal, setShowChatModal] = useState(false);
  const { user, profile, logout } = useAuth();

  const mockSports = [
    {
      sport: "Cricket",
      videoCount: 8,
      latestScore: 85,
      lastActivity: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
    },
    {
      sport: "Football", 
      videoCount: 12,
      latestScore: 72,
      lastActivity: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
    },
    {
      sport: "Athletics",
      videoCount: 5, 
      latestScore: 91,
      lastActivity: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
    }
  ];

  const mockConnections = [
    {
      id: "conn1",
      name: "Rahul Sharma",
      role: userRole === "athlete" ? "coach" as const : "athlete" as const,
      sport: ["Cricket"],
      location: "Mumbai, India",
      isVerified: true,
      bio: "Former national cricket player with expertise in batting techniques.",
      followersCount: 1250,
      joinedDate: new Date(2020, 5, 15),
      badges: ["Pro Level", "Verified"],
      experienceYears: 15,
      isConnected: true,
    },
    {
      id: "conn2",
      name: "Sarah Johnson", 
      role: userRole === "athlete" ? "coach" as const : "athlete" as const,
      sport: ["Athletics"],
      location: "London, UK",
      isVerified: true,
      bio: "Olympic athletics coach specializing in sprint techniques.",
      followersCount: 2100,
      joinedDate: new Date(2019, 8, 22),
      badges: ["Olympic Coach"],
      experienceYears: 20,
      isConnected: true,
    }
  ];

  const renderAthleteOverview = () => (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Video className="h-5 w-5 text-primary" />
              <div>
                <p className="text-2xl font-bold">25</p>
                <p className="text-sm text-muted-foreground">Total Videos</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-success" />
              <div>
                <p className="text-2xl font-bold">82</p>
                <p className="text-sm text-muted-foreground">Avg Score</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              <div>
                <p className="text-2xl font-bold">3</p>
                <p className="text-sm text-muted-foreground">Active Coaches</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-warning" />
              <div>
                <p className="text-2xl font-bold">7</p>
                <p className="text-sm text-muted-foreground">Achievements</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button 
              onClick={() => setShowUploadModal(true)}
              data-testid="button-upload-video"
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload Video
            </Button>
            <Button variant="outline" data-testid="button-find-coaches">
              <Users className="h-4 w-4 mr-2" />
              Find Coaches
            </Button>
            <Button variant="outline" data-testid="button-view-progress">
              <TrendingUp className="h-4 w-4 mr-2" />
              View Progress
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>My Sports</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockSports.map((sport, index) => (
                <div key={index}>
                  <SportCard {...sport} onClick={() => console.log(`${sport.sport} clicked`)} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { type: "analysis", text: "Cricket video analysis completed", time: "2 hours ago" },
                { type: "message", text: "New message from Coach Rahul", time: "4 hours ago" },
                { type: "upload", text: "Football training video uploaded", time: "1 day ago" },
                { type: "achievement", text: "Achieved 90+ score in Athletics", time: "2 days ago" },
              ].map((activity, index) => (
                <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{activity.text}</p>
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderCoachOverview = () => (
    <div className="space-y-6">
      {/* Coach Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              <div>
                <p className="text-2xl font-bold">15</p>
                <p className="text-sm text-muted-foreground">Active Athletes</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-success" />
              <div>
                <p className="text-2xl font-bold">42</p>
                <p className="text-sm text-muted-foreground">This Month</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-warning" />
              <div>
                <p className="text-2xl font-bold">5</p>
                <p className="text-sm text-muted-foreground">Pending Requests</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              <div>
                <p className="text-2xl font-bold">4.8</p>
                <p className="text-sm text-muted-foreground">Rating</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Verification Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Verification Status
            <Badge variant="default">Verified</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Your coaching credentials have been verified. You can now accept coaching requests from athletes.
          </p>
          <Button variant="outline" size="sm">
            Update Credentials
          </Button>
        </CardContent>
      </Card>

      {/* Recent Requests & Athletes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Pending Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { name: "Amit Kumar", sport: "Cricket", location: "Delhi", time: "2 hours ago" },
                { name: "Priya Patel", sport: "Athletics", location: "Mumbai", time: "5 hours ago" },
                { name: "David Liu", sport: "Weightlifting", location: "Bangalore", time: "1 day ago" },
              ].map((request, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback>{request.name[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{request.name}</p>
                      <p className="text-sm text-muted-foreground">{request.sport} • {request.location}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" data-testid={`button-accept-${index}`}>Accept</Button>
                    <Button size="sm" variant="outline" data-testid={`button-decline-${index}`}>Decline</Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { type: "report", text: "Submitted analysis for John's cricket video", time: "1 hour ago" },
                { type: "message", text: "New message from athlete Sarah", time: "3 hours ago" },
                { type: "session", text: "Completed coaching session with Mike", time: "1 day ago" },
                { type: "request", text: "New coaching request received", time: "2 days ago" },
              ].map((activity, index) => (
                <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{activity.text}</p>
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Header onMenuClick={() => console.log("Menu clicked")} />
      
      <div className="container px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold" data-testid="text-dashboard-title">
            {userRole === "athlete" ? "Athlete Dashboard" : "Coach Dashboard"}
          </h1>
          <p className="text-muted-foreground">
            {userRole === "athlete" 
              ? "Track your progress and connect with coaches" 
              : "Manage your athletes and coaching activities"
            }
          </p>
        </div>

        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="connections" data-testid="tab-connections">
              {userRole === "athlete" ? "My Coaches" : "My Athletes"}
            </TabsTrigger>
            <TabsTrigger value="messages" data-testid="tab-messages">Messages</TabsTrigger>
            <TabsTrigger value="profile" data-testid="tab-profile">Profile</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {userRole === "athlete" ? renderAthleteOverview() : renderCoachOverview()}
          </TabsContent>

          <TabsContent value="connections" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">
                {userRole === "athlete" ? "My Coaches" : "My Athletes"}
              </h2>
              <Button variant="outline">
                <Users className="h-4 w-4 mr-2" />
                {userRole === "athlete" ? "Find Coaches" : "Find Athletes"}
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mockConnections.map((connection) => (
                <ProfileCard
                  key={connection.id}
                  {...connection}
                  onConnect={() => console.log("Connect clicked")}
                  onMessage={() => setShowChatModal(true)}
                />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="messages" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Messages</CardTitle>
              </CardHeader>
              <CardContent>
                <ChatInterface
                  recipientName="Rahul Sharma"
                  recipientRole="coach"
                  isOnline={true}
                  onSendMessage={(content) => console.log("Message sent:", content)}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Profile Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 mb-6">
                  <Avatar className="h-20 w-20">
                    <AvatarImage src={user?.profile_image_url || ""} alt={user?.full_name || ""} />
                    <AvatarFallback className="text-2xl">
                      {user?.full_name?.split(" ").map(n => n[0]).join("").toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-xl font-semibold">{user?.full_name || "User"}</h3>
                    <p className="text-muted-foreground">
                      {userRole === "athlete" 
                        ? `${(profile as any)?.sport || "Sports"} Athlete` 
                        : `${(profile as any)?.specializations?.[0] || "Sports"} Coach`
                      }
                    </p>
                    {userRole === "coach" && (profile as any)?.is_verified && (
                      <Badge variant="outline" className="mt-1">
                        Verified
                      </Badge>
                    )}
                  </div>
                  <Button variant="outline" className="ml-auto">
                    Edit Profile
                  </Button>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Bio</h4>
                    <p className="text-muted-foreground">
                      {user?.bio || (userRole === "athlete" 
                        ? "No bio provided yet."
                        : "No bio provided yet."
                      )}
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Location</h4>
                    <p className="text-muted-foreground">{user?.location || "Location not set"}</p>
                  </div>
                  
                  {userRole === "coach" && (profile as any)?.specializations && (
                    <div>
                      <h4 className="font-medium mb-2">Specializations</h4>
                      <div className="flex gap-2 flex-wrap">
                        {(profile as any).specializations.map((spec: string, index: number) => (
                          <Badge key={index} variant="outline">{spec}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-background rounded-lg max-w-2xl w-full max-h-[90vh] overflow-auto">
            <div className="p-4 border-b flex justify-between items-center">
              <h3 className="text-lg font-semibold">Upload Training Video</h3>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setShowUploadModal(false)}
                data-testid="button-close-upload"
              >
                ×
              </Button>
            </div>
            <div className="p-4">
              <VideoUpload 
                onVideoUpload={(file, sport) => {
                  console.log("Video uploaded:", file.name, sport);
                  setShowUploadModal(false);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}