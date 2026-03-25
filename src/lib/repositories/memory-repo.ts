import type { Conversation } from "@/types";
import type { IConversationRepository } from "./types";

/**
 * Persistance en mémoire côté serveur.
 * Utilise globalThis pour survivre au hot-reload de Next.js en développement.
 *
 * Limites : les données sont perdues au redémarrage du serveur.
 *
 * TODO [Database]: Remplacer par CosmosDbRepository ou PostgresRepository.
 * L'interface IConversationRepository reste identique.
 */

const GLOBAL_KEY = "__llmazureforall_conversations" as const;

type GlobalStore = typeof globalThis & {
  [GLOBAL_KEY]?: Map<string, Conversation>;
};

function getStore(): Map<string, Conversation> {
  const g = globalThis as GlobalStore;
  if (!g[GLOBAL_KEY]) {
    g[GLOBAL_KEY] = new Map();
  }
  return g[GLOBAL_KEY];
}

export class MemoryRepository implements IConversationRepository {
  async getAll(): Promise<Conversation[]> {
    return Array.from(getStore().values()).sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  async getById(id: string): Promise<Conversation | undefined> {
    return getStore().get(id);
  }

  async getByUserId(userId: string): Promise<Conversation[]> {
    return Array.from(getStore().values())
      .filter((c) => c.userId === userId)
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
  }

  async save(conversation: Conversation): Promise<void> {
    getStore().set(conversation.id, structuredClone(conversation));
  }

  async delete(id: string): Promise<void> {
    getStore().delete(id);
  }
}

export const memoryRepo = new MemoryRepository();
