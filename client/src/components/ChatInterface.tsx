import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Send, Paperclip, Phone, Video, MoreVertical } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Message {
  id: string;
  content: string;
  senderId: string;
  senderName: string;
  timestamp: Date;
  isOwn: boolean;
  attachmentUrl?: string;
}

interface ChatInterfaceProps {
  recipientName: string;
  recipientRole: "athlete" | "coach";
  recipientAvatar?: string;
  isOnline?: boolean;
  onSendMessage?: (content: string) => void;
}

export default function ChatInterface({
  recipientName,
  recipientRole,
  recipientAvatar,
  isOnline = false,
  onSendMessage
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      content: "Hi! I saw your cricket training videos. Great technique on the cover drive!",
      senderId: "coach1",
      senderName: recipientName,
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      isOwn: false
    },
    {
      id: "2",
      content: "Thank you! I've been working on my batting stance. Do you have any tips for improving my backfoot shots?",
      senderId: "athlete1",
      senderName: "You",
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
      isOwn: true
    },
    {
      id: "3",
      content: "Absolutely! The key is weight transfer and getting your head over the ball. I can schedule a session to work on this specifically.",
      senderId: "coach1",
      senderName: recipientName,
      timestamp: new Date(Date.now() - 30 * 60 * 1000),
      isOwn: false
    }
  ]);
  
  const [newMessage, setNewMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const message: Message = {
      id: Date.now().toString(),
      content: newMessage,
      senderId: "current-user",
      senderName: "You",
      timestamp: new Date(),
      isOwn: true
    };

    setMessages(prev => [...prev, message]);
    onSendMessage?.(newMessage);
    setNewMessage("");

    // Simulate typing indicator
    setIsTyping(true);
    setTimeout(() => setIsTyping(false), 2000);
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <Card className="flex flex-col h-[600px]" data-testid="card-chat-interface">
      {/* Header */}
      <CardHeader className="flex-row items-center gap-3 pb-3">
        <Avatar className="h-10 w-10">
          <AvatarImage src={recipientAvatar} alt={recipientName} />
          <AvatarFallback>{getInitials(recipientName)}</AvatarFallback>
        </Avatar>
        
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <CardTitle className="text-lg" data-testid="text-recipient-name">
              {recipientName}
            </CardTitle>
            <Badge variant={recipientRole === "coach" ? "default" : "secondary"}>
              {recipientRole}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {isOnline ? (
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 bg-success rounded-full"></span>
                Online
              </span>
            ) : (
              "Last seen recently"
            )}
          </p>
        </div>
        
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" data-testid="button-voice-call">
            <Phone className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" data-testid="button-video-call">
            <Video className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" data-testid="button-chat-menu">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      {/* Messages */}
      <CardContent className="flex-1 overflow-y-auto space-y-4 px-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.isOwn ? 'justify-end' : 'justify-start'}`}
            data-testid={`message-${message.id}`}
          >
            <div className={`max-w-[70%] ${message.isOwn ? 'order-2' : 'order-1'}`}>
              <div
                className={`p-3 rounded-lg ${
                  message.isOwn
                    ? 'bg-primary text-primary-foreground ml-2'
                    : 'bg-muted mr-2'
                }`}
              >
                <p className="text-sm">{message.content}</p>
              </div>
              <p className={`text-xs text-muted-foreground mt-1 ${
                message.isOwn ? 'text-right pr-2' : 'text-left pl-2'
              }`}>
                {formatDistanceToNow(message.timestamp, { addSuffix: true })}
              </p>
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-muted p-3 rounded-lg mr-2 max-w-[70%]">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </CardContent>

      {/* Message Input */}
      <div className="p-4 border-t">
        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="flex-shrink-0"
            data-testid="button-attach-file"
            onClick={() => console.log("Attach file clicked")}
          >
            <Paperclip className="h-4 w-4" />
          </Button>
          
          <Input
            placeholder="Type a message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="flex-1"
            data-testid="input-message"
          />
          
          <Button
            type="submit"
            size="icon"
            disabled={!newMessage.trim()}
            data-testid="button-send-message"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </Card>
  );
}