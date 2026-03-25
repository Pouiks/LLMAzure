import type { Conversation } from "@/types";
import type { IConversationRepository } from "./types";

const STORAGE_KEY = "llmazureforall_conversations";

/**
 * Persistance des conversations dans le localStorage du navigateur.
 *
 * NOTE : Ce repository n'est plus utilisé par les hooks (remplacé par les
 * routes API + MemoryRepository côté serveur). Il est conservé comme
 * référence d'implémentation de l'interface IConversationRepository.
 *
 * TODO [Database]: Remplacer MemoryRepository par CosmosDbRepository
 * ou PostgresRepository pour la production.
 */
export class LocalStorageRepository implements IConversationRepository {
  private read(): Conversation[] {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Conversation[]) : [];
    } catch {
      return [];
    }
  }

  private write(conversations: Conversation[]): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
  }

  async getAll(): Promise<Conversation[]> {
    return this.read().sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  async getById(id: string): Promise<Conversation | undefined> {
    return this.read().find((c) => c.id === id);
  }

  async getByUserId(userId: string): Promise<Conversation[]> {
    return this.read()
      .filter((c) => c.userId === userId)
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
  }

  async save(conversation: Conversation): Promise<void> {
    const all = this.read();
    const index = all.findIndex((c) => c.id === conversation.id);

    if (index >= 0) {
      all[index] = conversation;
    } else {
      all.push(conversation);
    }

    this.write(all);
  }

  async delete(id: string): Promise<void> {
    const all = this.read().filter((c) => c.id !== id);
    this.write(all);
  }
}
