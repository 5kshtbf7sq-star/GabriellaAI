import { useState, useRef, useEffect } from "react";
import { useCharacter, useMessages, useSendMessage } from "@/hooks/use-characters";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, ArrowLeft, MoreVertical, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";

interface ChatInterfaceProps {
  characterId: number;
  onBack: () => void;
}

export function ChatInterface({ characterId, onBack }: ChatInterfaceProps) {
  const { data: character } = useCharacter(characterId);
  const { data: messages, isLoading: loadingMessages } = useMessages(characterId);
  const sendMessage = useSendMessage();
  
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, characterId]);

  const handleSend = () => {
    if (!input.trim()) return;
    sendMessage.mutate(
      { characterId, content: input },
      {
        onSuccess: () => setInput(""),
      }
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!character) return null;

  return (
    <div className="flex flex-col h-full bg-background/50 backdrop-blur-3xl">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border/50 bg-white/80 dark:bg-card/80 backdrop-blur-md sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="icon" 
            className="md:hidden rounded-full -ml-2"
            onClick={onBack}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center text-xl shadow-inner border border-white/20">
              {character.avatar}
            </div>
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>
          </div>
          
          <div>
            <h2 className="font-bold text-sm leading-tight">{character.name}</h2>
            <p className="text-xs text-muted-foreground">{character.description}</p>
          </div>
        </div>

        <Button variant="ghost" size="icon" className="rounded-full text-muted-foreground">
          <MoreVertical className="w-5 h-5" />
        </Button>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-6 pb-4">
          <div className="flex justify-center py-8">
            <div className="bg-muted/50 rounded-full px-4 py-1 text-xs text-muted-foreground font-medium">
              Today
            </div>
          </div>

          <AnimatePresence initial={false}>
            {messages?.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.2 }}
                  className={cn(
                    "flex w-full",
                    isUser ? "justify-end" : "justify-start"
                  )}
                >
                  <div className={cn(
                    "flex max-w-[80%] md:max-w-[70%] items-end gap-2",
                    isUser ? "flex-row-reverse" : "flex-row"
                  )}>
                    {!isUser && (
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm shrink-0 mb-1">
                        {character.avatar}
                      </div>
                    )}
                    
                    <div className={cn(
                      "group relative px-5 py-3 shadow-sm",
                      isUser 
                        ? "bg-primary text-primary-foreground rounded-2xl rounded-tr-sm" 
                        : "bg-white dark:bg-card border border-border/50 text-foreground rounded-2xl rounded-tl-sm"
                    )}>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                      <span className={cn(
                        "text-[10px] absolute bottom-1 opacity-0 group-hover:opacity-70 transition-opacity",
                        isUser ? "right-2 text-primary-foreground/80" : "left-2 text-muted-foreground"
                      )}>
                        {msg.createdAt && format(new Date(msg.createdAt), "h:mm a")}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
          
          {sendMessage.isPending && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex justify-start w-full"
            >
              <div className="flex items-end gap-2">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm shrink-0 mb-1">
                  {character.avatar}
                </div>
                <div className="bg-muted/30 dark:bg-muted/10 border border-border/30 rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1 items-center h-[44px]">
                  <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce"></span>
                </div>
              </div>
            </motion.div>
          )}
          
          <div ref={bottomRef} />
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="p-4 bg-white/80 dark:bg-card/80 backdrop-blur-md border-t border-border/50">
        <div className="relative max-w-4xl mx-auto flex items-end gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Message ${character.name}...`}
            className="rounded-2xl border-border bg-muted/20 focus:bg-background focus:ring-2 focus:ring-primary/20 min-h-[50px] py-3 pl-4 pr-12 resize-none shadow-inner"
            disabled={sendMessage.isPending}
            autoFocus
          />
          <Button 
            onClick={handleSend}
            disabled={!input.trim() || sendMessage.isPending}
            size="icon"
            className={cn(
              "absolute right-2 bottom-1.5 w-9 h-9 rounded-xl transition-all duration-200",
              input.trim() ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25" : "bg-muted text-muted-foreground"
            )}
          >
            <Send className="w-4 h-4 ml-0.5" />
          </Button>
        </div>
        <div className="text-center mt-2">
          <p className="text-[10px] text-muted-foreground flex items-center justify-center gap-1">
            <Sparkles className="w-3 h-3" /> AI generated responses can be inaccurate.
          </p>
        </div>
      </div>
    </div>
  );
}
