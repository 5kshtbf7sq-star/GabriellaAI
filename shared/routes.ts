import { z } from "zod";
import { insertCharacterSchema, characters, messages } from "./schema";

export const api = {
  characters: {
    list: {
      method: 'GET' as const,
      path: '/api/characters',
      responses: {
        200: z.array(z.custom<typeof characters.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/characters',
      input: insertCharacterSchema,
      responses: {
        201: z.custom<typeof characters.$inferSelect>(),
        400: z.object({ message: z.string() }),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/characters/:id',
      responses: {
        200: z.custom<typeof characters.$inferSelect>(),
        404: z.object({ message: z.string() }),
      },
    },
    getMessages: {
      method: 'GET' as const,
      path: '/api/characters/:id/messages',
      responses: {
        200: z.array(z.custom<typeof messages.$inferSelect>()),
      },
    },
    sendMessage: {
      method: 'POST' as const,
      path: '/api/characters/:id/messages',
      input: z.object({ content: z.string() }),
      responses: {
        201: z.custom<typeof messages.$inferSelect>(),
      },
    },
  },
};
