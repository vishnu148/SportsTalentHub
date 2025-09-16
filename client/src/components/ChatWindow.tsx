import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Phone, Video, MoreVertical } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest, getQueryFn } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import io, { Socket } from "socket.io-client";
import { format } from "date-fns";

interface Message {
  id: string;
  created_at: string;
  from_user: string;
  to_user: string;
  content: string;
  attachment_url?: string;
  seen_at?: string;
}

interface User {
  id: string;
  full_name: string;
  profile_image_url?: string;
}

interface ChatWindowProps {
  otherUserId: string;
  otherUser: User;
  onClose: () => void;
}

export default function ChatWindow({ otherUserId, otherUser, onClose }: ChatWindowProps) {
  const [message, setMessage] = useState("");
  const [socket, setSocket] = useState<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Initialize socket connection
  useEffect(() => {
    const newSocket = io("", {
      auth: {
        token: localStorage.getItem('auth-token')
      }
    });

    newSocket.on('connect', () => {
      console.log('Connected to chat server');
    });

    newSocket.on('new_message', (newMessage: Message) => {
      // Update messages in real-time
      queryClient.setQueryData(['/api/messages', otherUserId], (old: any) => {
        if (!old) return [newMessage];
        return [...old, newMessage];
      });
      scrollToBottom();
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [otherUserId, queryClient]);

  // Fetch messages
  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['/api/messages', otherUserId],
    queryFn: getQueryFn({ on401: "throw" }),
    refetchInterval: 5000, // Poll for messages every 5 seconds as backup
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async ({ toUserId, content }: { toUserId: string; content: string }) => {
      const response = await apiRequest("POST", "/api/messages", {
        to_user: toUserId,
        content,
      });
      return response.json();
    },
    onSuccess: (newMessage) => {
      // Emit via socket for real-time delivery
      if (socket) {
        socket.emit('send_message', newMessage);
      }
      setMessage("");
      scrollToBottom();
    },
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !user) return;
    
    sendMessageMutation.mutate({ 
      toUserId: otherUserId, 
      content: message.trim() 
    });
  };

  const initials = otherUser.full_name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <Card className="flex flex-col h-96 w-80" data-testid="card-chat-window">
      {/* Chat Header */}
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <div className="flex items-center space-x-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={otherUser.profile_image_url} alt={otherUser.full_name} />
            <AvatarFallback className="text-xs">{initials}</AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="text-sm" data-testid="text-other-user-name">
              {otherUser.full_name}
            </CardTitle>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-xs text-muted-foreground">Online</span>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-1">
          <Button variant="ghost" size="sm" data-testid="button-video-call">
            <Video className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" data-testid="button-voice-call">
            <Phone className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={onClose} data-testid="button-close-chat">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      {/* Messages Area */}
      <CardContent className="flex-1 flex flex-col p-0">
        <ScrollArea className="flex-1 px-4">
          <div className="space-y-4 py-4">
            {isLoading ? (
              <div className="text-center text-sm text-muted-foreground">
                Loading messages...
              </div>
            ) : messages.length === 0 ? (
              <div className="text-center text-sm text-muted-foreground">
                Start a conversation with {otherUser.full_name}
              </div>
            ) : (
              messages.map((msg: Message) => {
                const isFromMe = msg.from_user === user?.id;
                const timestamp = new Date(msg.created_at);
                
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isFromMe ? "justify-end" : "justify-start"}`}
                    data-testid={`message-${msg.id}`}
                  >
                    <div className={`max-w-xs ${isFromMe ? "order-2" : "order-1"}`}>
                      {!isFromMe && (
                        <Avatar className="h-6 w-6 mb-1">
                          <AvatarImage src={otherUser.profile_image_url} alt={otherUser.full_name} />
                          <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                        </Avatar>
                      )}
                      <div
                        className={`px-3 py-2 rounded-lg text-sm ${
                          isFromMe
                            ? "bg-primary text-primary-foreground ml-2"
                            : "bg-muted mr-2"
                        }`}
                      >
                        <p data-testid="text-message-content">{msg.content}</p>
                        <div className={`text-xs mt-1 opacity-70`}>
                          {format(timestamp, 'HH:mm')}
                          {isFromMe && msg.seen_at && (
                            <span className="ml-1">✓</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Message Input */}
        <form onSubmit={handleSendMessage} className="p-4 border-t">
          <div className="flex space-x-2">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type a message..."
              className="flex-1"
              disabled={sendMessageMutation.isPending}
              data-testid="input-message"
            />
            <Button 
              type="submit" 
              size="sm"
              disabled={!message.trim() || sendMessageMutation.isPending}
              data-testid="button-send-message"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}