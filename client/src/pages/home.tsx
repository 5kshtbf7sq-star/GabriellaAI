import { useState } from "react";
import { CharacterList } from "@/components/character-list";
import { ChatInterface } from "@/components/chat-interface";
import { cn } from "@/lib/utils";
import { MessageSquareDashed } from "lucide-react";

export default function Home() {
  const [selectedCharId, setSelectedCharId] = useState<number | null>(null);

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden font-sans">
      {/* Sidebar - Hidden on mobile if chat is active */}
      <div 
        className={cn(
          "w-full md:w-[320px] lg:w-[380px] h-full shrink-0 transition-all duration-300 ease-in-out z-20",
          selectedCharId ? "hidden md:flex" : "flex"
        )}
      >
        <CharacterList 
          selectedId={selectedCharId} 
          onSelect={setSelectedCharId}
          className="w-full"
        />
      </div>

      {/* Main Chat Area */}
      <div className={cn(
        "flex-1 h-full relative bg-white dark:bg-background transition-all duration-300",
        !selectedCharId ? "hidden md:flex" : "flex"
      )}>
        {selectedCharId ? (
          <div className="w-full h-full animate-in fade-in zoom-in-95 duration-300">
            <ChatInterface 
              characterId={selectedCharId} 
              onBack={() => setSelectedCharId(null)} 
            />
          </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground bg-muted/10">
            <div className="w-20 h-20 bg-muted/30 rounded-full flex items-center justify-center mb-6">
              <MessageSquareDashed className="w-10 h-10 opacity-50" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2 font-display">No Chat Selected</h2>
            <p className="max-w-xs text-center text-sm">
              Select a character from the sidebar to start a new conversation or create a new persona.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
