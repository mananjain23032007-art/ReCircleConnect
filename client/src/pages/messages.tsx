import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { MessageSquare, Send } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Message, User } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

type MessageWithUser = Message & {
  sender?: User;
  receiver?: User;
};

export default function Messages() {
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messageText, setMessageText] = useState("");
  const { toast } = useToast();
  const wsRef = useRef<WebSocket | null>(null);

  const { data: messages = [] } = useQuery<MessageWithUser[]>({
    queryKey: ["/api/messages/all"],
  });

  const { data: currentUser } = useQuery<User>({
    queryKey: ["/api/user/me"],
  });

  useEffect(() => {
    if (!currentUser?.id) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      console.log('WebSocket connected');
      socket.send(JSON.stringify({ type: 'auth', userId: currentUser.id }));
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'new_message') {
          queryClient.invalidateQueries({ queryKey: ["/api/messages/all"] });
          queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    };

    socket.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    socket.onclose = () => {
      console.log('WebSocket disconnected');
    };

    wsRef.current = socket;

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [currentUser?.id]);

  const sendMutation = useMutation({
    mutationFn: async (data: { receiverId: string; content: string; listingId?: string }) => {
      return await apiRequest("POST", "/api/messages", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
      setMessageText("");
      toast({
        title: "Message sent",
        description: "Your message has been sent successfully",
      });
    },
  });

  const conversations = messages.reduce((acc, msg) => {
    const otherUserId = msg.senderId === currentUser?.id ? msg.receiverId : msg.senderId;
    if (!acc[otherUserId]) {
      acc[otherUserId] = [];
    }
    acc[otherUserId].push(msg);
    return acc;
  }, {} as Record<string, MessageWithUser[]>);

  const conversationList = Object.entries(conversations).map(([userId, msgs]) => {
    const lastMessage = msgs[msgs.length - 1];
    const otherUser = lastMessage.senderId === currentUser?.id ? lastMessage.receiver : lastMessage.sender;
    const unreadCount = msgs.filter(m => !m.read && m.receiverId === currentUser?.id).length;
    
    return {
      userId,
      otherUser,
      messages: msgs.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
      lastMessage,
      unreadCount,
    };
  });

  const selectedConv = conversationList.find(c => c.userId === selectedConversation);

  const handleSendMessage = () => {
    if (!messageText.trim() || !selectedConversation) return;
    
    sendMutation.mutate({
      receiverId: selectedConversation,
      content: messageText,
    });
  };

  const getInitials = (name?: string) => {
    if (!name) return "?";
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-6 pb-0">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Messages</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Communicate with businesses about waste listings
          </p>
        </div>
      </div>

      <div className="flex-1 p-6 pt-6 overflow-hidden">
        <div className="grid grid-cols-12 gap-6 h-full">
          <div className="col-span-12 md:col-span-4">
            <Card className="h-full flex flex-col">
              <CardHeader>
                <CardTitle className="text-base">Conversations</CardTitle>
              </CardHeader>
              <ScrollArea className="flex-1">
                <CardContent className="space-y-2 p-4 pt-0">
                  {conversationList.length === 0 ? (
                    <div className="text-center py-12">
                      <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-sm text-muted-foreground">No conversations yet</p>
                    </div>
                  ) : (
                    conversationList.map((conv) => (
                      <button
                        key={conv.userId}
                        onClick={() => setSelectedConversation(conv.userId)}
                        className={`w-full text-left p-3 rounded-lg transition-colors hover-elevate ${
                          selectedConversation === conv.userId ? "bg-accent" : ""
                        }`}
                        data-testid={`button-conversation-${conv.userId}`}
                      >
                        <div className="flex items-start gap-3">
                          <Avatar className="w-10 h-10">
                            <AvatarFallback className="bg-primary/10 text-primary">
                              {getInitials(conv.otherUser?.businessName)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <p className="text-sm font-medium text-foreground truncate">
                                {conv.otherUser?.businessName || "Unknown"}
                              </p>
                              {conv.unreadCount > 0 && (
                                <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-medium text-white bg-primary rounded-full">
                                  {conv.unreadCount}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground truncate">
                              {conv.lastMessage.content}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))
                  )}
                </CardContent>
              </ScrollArea>
            </Card>
          </div>

          <div className="col-span-12 md:col-span-8">
            <Card className="h-full flex flex-col">
              {!selectedConv ? (
                <CardContent className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-foreground mb-2">
                      Select a conversation
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Choose a conversation from the list to view messages
                    </p>
                  </div>
                </CardContent>
              ) : (
                <>
                  <CardHeader className="border-b">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-10 h-10">
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {getInitials(selectedConv.otherUser?.businessName)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <CardTitle className="text-base">
                          {selectedConv.otherUser?.businessName || "Unknown"}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">
                          {selectedConv.otherUser?.businessCategory}
                        </p>
                      </div>
                    </div>
                  </CardHeader>

                  <ScrollArea className="flex-1 p-6">
                    <div className="space-y-4">
                      {selectedConv.messages.map((msg) => {
                        const isMe = msg.senderId === currentUser?.id;
                        return (
                          <div
                            key={msg.id}
                            className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                            data-testid={`message-${msg.id}`}
                          >
                            <div className={`max-w-[70%] ${isMe ? "order-2" : "order-1"}`}>
                              <div
                                className={`rounded-lg p-3 ${
                                  isMe
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-muted text-foreground"
                                }`}
                              >
                                <p className="text-sm">{msg.content}</p>
                              </div>
                              <p className="text-xs text-muted-foreground mt-1 px-1">
                                {format(new Date(msg.createdAt), "MMM d, h:mm a")}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </ScrollArea>

                  <CardContent className="border-t p-4">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Type a message..."
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                          }
                        }}
                        data-testid="input-message"
                      />
                      <Button
                        onClick={handleSendMessage}
                        disabled={!messageText.trim() || sendMutation.isPending}
                        data-testid="button-send-message"
                      >
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
