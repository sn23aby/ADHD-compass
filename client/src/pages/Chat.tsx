import { useState, useRef, useEffect } from "react";
import { useConversation, useSendMessage, useConversations, useDeleteConversation } from "@/hooks/use-chat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Send, Trash2, MessageCircle, Bot, User as UserIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export default function Chat() {
  const [selectedConversationId, setSelectedConversationId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const { data: conversations } = useConversations();
  const { data: conversationData } = useConversation(selectedConversationId);
  const sendMessage = useSendMessage();
  const deleteConversation = useDeleteConversation();

  const messages = conversationData?.messages || [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!message.trim()) return;

    const userMessage = message;
    setMessage("");

    try {
      const result = await sendMessage.mutateAsync({
        conversationId: selectedConversationId || undefined,
        message: userMessage,
      });

      if (!selectedConversationId) {
        setSelectedConversationId(result.conversationId);
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to send message. Please try again.",
      });
      setMessage(userMessage);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteConversation.mutateAsync(id);
      if (selectedConversationId === id) {
        setSelectedConversationId(null);
      }
      toast({ title: "Conversation deleted" });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete conversation.",
      });
    }
  };

  const handleNewChat = () => {
    setSelectedConversationId(null);
    setMessage("");
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 h-[calc(100vh-8rem)] flex gap-4">
      {/* Sidebar - Conversations */}
      <div className="hidden lg:flex flex-col w-64 border-r border-border pr-4">
        <div className="mb-4">
          <h2 className="text-lg font-semibold mb-2">Conversations</h2>
          <Button onClick={handleNewChat} className="w-full" variant="outline">
            <MessageCircle className="w-4 h-4 mr-2" />
            New Chat
          </Button>
        </div>
        
        <div className="flex-1 overflow-y-auto space-y-2">
          {conversations?.map((conv) => (
            <div
              key={conv.id}
              className={cn(
                "p-3 rounded-lg cursor-pointer hover:bg-muted group relative",
                selectedConversationId === conv.id && "bg-primary/10"
              )}
              onClick={() => setSelectedConversationId(conv.id)}
            >
              <p className="text-sm truncate pr-8">{conv.title}</p>
              <Button
                size="icon"
                variant="ghost"
                className="absolute right-2 top-2 h-6 w-6 opacity-0 group-hover:opacity-100"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(conv.id);
                }}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        <div className="mb-4">
          <h1 className="text-4xl font-display font-bold text-foreground mb-2">ADHD Coach</h1>
          <p className="text-muted-foreground">
            Ask me anything about ADHD, productivity strategies, or managing focus.
          </p>
        </div>

        {/* Messages */}
        <Card className="flex-1 flex flex-col overflow-hidden">
          <CardContent className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex items-center justify-center text-center">
                <div className="space-y-4">
                  <Bot className="w-16 h-16 mx-auto text-muted-foreground" />
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Start a conversation</h3>
                    <p className="text-muted-foreground text-sm max-w-md">
                      I'm here to help with ADHD-related questions, productivity tips, and focus strategies.
                      Ask me anything!
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex gap-3",
                      msg.role === "user" ? "justify-end" : "justify-start"
                    )}
                  >
                    {msg.role === "assistant" && (
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Bot className="w-4 h-4 text-primary" />
                      </div>
                    )}
                    <div
                      className={cn(
                        "max-w-[80%] rounded-2xl px-4 py-3",
                        msg.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted"
                      )}
                    >
                      <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    </div>
                    {msg.role === "user" && (
                      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                        <UserIcon className="w-4 h-4 text-primary-foreground" />
                      </div>
                    )}
                  </div>
                ))}
                {sendMessage.isPending && (
                  <div className="flex gap-3 justify-start">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Bot className="w-4 h-4 text-primary" />
                    </div>
                    <div className="max-w-[80%] rounded-2xl px-4 py-3 bg-muted">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-foreground/60 animate-bounce" />
                        <span className="h-2 w-2 rounded-full bg-foreground/60 animate-bounce [animation-delay:150ms]" />
                        <span className="h-2 w-2 rounded-full bg-foreground/60 animate-bounce [animation-delay:300ms]" />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </>
            )}
          </CardContent>
        </Card>

        {/* Input */}
        <div className="mt-4 flex gap-2">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
            placeholder="Ask about ADHD strategies, focus tips, or productivity..."
            className="flex-1"
            disabled={sendMessage.isPending}
          />
          <Button onClick={handleSend} disabled={!message.trim() || sendMessage.isPending}>
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
