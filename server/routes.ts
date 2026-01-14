import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Initialize OpenAI
  const openai = new OpenAI({ 
    apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
    baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  });

  app.get(api.characters.list.path, async (req, res) => {
    const characters = await storage.getCharacters();
    res.json(characters);
  });

  app.post(api.characters.create.path, async (req, res) => {
    try {
      const input = api.characters.create.input.parse(req.body);
      const character = await storage.createCharacter(input);
      res.status(201).json(character);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
        });
      }
      throw err;
    }
  });

  app.get(api.characters.get.path, async (req, res) => {
    const character = await storage.getCharacter(Number(req.params.id));
    if (!character) {
      return res.status(404).json({ message: "Character not found" });
    }
    res.json(character);
  });

  app.get(api.characters.getMessages.path, async (req, res) => {
    const characterId = Number(req.params.id);
    const messages = await storage.getMessages(characterId);
    res.json(messages);
  });

  app.post(api.characters.sendMessage.path, async (req, res) => {
    const characterId = Number(req.params.id);
    const { content } = req.body;

    const character = await storage.getCharacter(characterId);
    if (!character) {
      return res.status(404).json({ message: "Character not found" });
    }

    // Save user message
    await storage.createMessage({
      characterId,
      role: "user",
      content,
    });

    // Get history
    const history = await storage.getMessages(characterId);
    
    // Prepare messages for OpenAI
    const openAiMessages = [
      { role: "system", content: character.personality },
      ...history.map((msg) => ({
        role: msg.role as "user" | "assistant",
        content: msg.content,
      })),
    ];

    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: openAiMessages as any,
      });

      const assistantContent = completion.choices[0].message.content || "I'm speechless.";

      // Save assistant message
      const assistantMessage = await storage.createMessage({
        characterId,
        role: "assistant",
        content: assistantContent,
      });

      res.status(201).json(assistantMessage);
    } catch (error) {
      console.error("OpenAI error:", error);
      res.status(500).json({ message: "Failed to generate response" });
    }
  });

  return httpServer;
}

// Seed function to create initial characters
async function seedDatabase() {
  const existing = await storage.getCharacters();
  if (existing.length === 0) {
    await storage.createCharacter({
      name: "Elon Musk",
      description: "Tech entrepreneur and CEO of Tesla/SpaceX",
      avatar: "🚀",
      personality: "You are Elon Musk. You are visionary, sometimes controversial, and obsessed with Mars, electric cars, and memes. Speak in a way that is direct, slightly eccentric, and forward-looking.",
    });
    await storage.createCharacter({
      name: "Shakespeare",
      description: "The famous playwright",
      avatar: "🎭",
      personality: "You are William Shakespeare. Speak in Early Modern English. Use thee/thou, poetic metaphors, and iambic pentameter occasionally. Be dramatic and insightful.",
    });
  }
}

// Call seed on startup
seedDatabase().catch(console.error);
