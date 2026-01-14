import { useCharacters } from "@/hooks/use-characters";
import { cn } from "@/lib/utils";
import { CreateCharacterDialog } from "./create-character-dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageSquare, ChevronRight } from "lucide-react";

interface CharacterListProps {
  selectedId: number | null;
  onSelect: (id: number) => void;
  className?: string;
}

export function CharacterList({ selectedId, onSelect, className }: CharacterListProps) {
  const { data: characters, isLoading } = useCharacters();

  if (isLoading) {
    return (
      <div className={cn("flex flex-col h-full p-4 space-y-4", className)}>
        <Skeleton className="h-12 w-full rounded-xl" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col h-full bg-muted/30 border-r border-border", className)}>
      <div className="p-6 pb-4">
        <h1 className="text-2xl font-bold font-display mb-1 bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
          AI Chat
        </h1>
        <p className="text-sm text-muted-foreground mb-6">Choose a persona</p>
        <CreateCharacterDialog />
      </div>

      <ScrollArea className="flex-1 px-4">
        <div className="space-y-2 pb-6">
          {characters?.length === 0 && (
            <div className="text-center py-10 px-4">
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
                <MessageSquare className="w-6 h-6 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">No characters yet. Create one to start chatting!</p>
            </div>
          )}

          {characters?.map((char) => (
            <button
              key={char.id}
              onClick={() => onSelect(char.id)}
              className={cn(
                "w-full p-4 flex items-center gap-4 rounded-xl text-left transition-all duration-200 border border-transparent",
                selectedId === char.id
                  ? "bg-white dark:bg-card shadow-md border-border/50 scale-[1.02]"
                  : "hover:bg-white/50 dark:hover:bg-card/50 hover:border-border/50"
              )}
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-2xl shrink-0 shadow-sm">
                {char.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className={cn(
                  "font-semibold truncate",
                  selectedId === char.id ? "text-primary" : "text-foreground"
                )}>
                  {char.name}
                </h3>
                <p className="text-xs text-muted-foreground truncate">{char.description}</p>
              </div>
              {selectedId === char.id && (
                <ChevronRight className="w-4 h-4 text-primary shrink-0 animate-in fade-in slide-in-from-left-1" />
              )}
            </button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
