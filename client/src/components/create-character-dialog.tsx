import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCharacterSchema, type InsertCharacter } from "@shared/schema";
import { useCreateCharacter } from "@/hooks/use-characters";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Plus, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function CreateCharacterDialog() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const createCharacter = useCreateCharacter();

  const form = useForm<InsertCharacter>({
    resolver: zodResolver(insertCharacterSchema),
    defaultValues: {
      name: "",
      description: "",
      avatar: "🤖",
      personality: "",
    },
  });

  const onSubmit = (data: InsertCharacter) => {
    createCharacter.mutate(data, {
      onSuccess: () => {
        setOpen(false);
        form.reset();
        toast({
          title: "Character Created",
          description: `${data.name} is ready to chat!`,
        });
      },
      onError: (error) => {
        toast({
          variant: "destructive",
          title: "Error",
          description: error.message,
        });
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/25 rounded-xl h-12">
          <Plus className="w-5 h-5 mr-2" />
          New Character
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] bg-card border-none shadow-2xl rounded-2xl p-0 overflow-hidden">
        <div className="bg-gradient-to-br from-primary/10 to-accent/20 p-6 pb-8 border-b border-border/50">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-foreground">Create Persona</DialogTitle>
            <DialogDescription className="text-muted-foreground text-base">
              Define who you want to chat with.
            </DialogDescription>
          </DialogHeader>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="p-6 space-y-6">
          <div className="grid grid-cols-4 gap-4">
            <div className="col-span-1">
              <Label className="text-sm font-semibold mb-2 block">Avatar</Label>
              <div className="relative">
                <Input 
                  {...form.register("avatar")} 
                  className="text-center text-4xl h-20 rounded-xl border-2 border-dashed border-border hover:border-primary/50 focus:border-primary bg-muted/20 transition-all cursor-text"
                  placeholder="🤖"
                />
              </div>
            </div>
            <div className="col-span-3 space-y-4">
              <div>
                <Label htmlFor="name" className="text-sm font-semibold mb-1.5 block">Name</Label>
                <Input 
                  id="name"
                  {...form.register("name")} 
                  placeholder="e.g. Einstein" 
                  className="rounded-xl border-border bg-background focus:ring-primary/20"
                />
              </div>
            </div>
          </div>

          <div>
            <Label htmlFor="description" className="text-sm font-semibold mb-1.5 block">Short Description</Label>
            <Input 
              id="description"
              {...form.register("description")} 
              placeholder="e.g. Theoretical physicist" 
              className="rounded-xl border-border bg-background focus:ring-primary/20"
            />
          </div>

          <div>
            <Label htmlFor="personality" className="text-sm font-semibold mb-1.5 block">Personality (System Prompt)</Label>
            <Textarea 
              id="personality"
              {...form.register("personality")} 
              placeholder="You are Albert Einstein. Answer questions about physics with wit and humor..." 
              className="min-h-[120px] rounded-xl border-border bg-background focus:ring-primary/20 resize-none"
            />
            <p className="text-xs text-muted-foreground mt-2">
              This instructs the AI how to behave. Be specific!
            </p>
          </div>

          <div className="pt-2">
            <Button 
              type="submit" 
              disabled={createCharacter.isPending}
              className="w-full h-12 rounded-xl text-base font-semibold shadow-lg shadow-primary/20"
            >
              {createCharacter.isPending ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Character"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
