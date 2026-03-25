import type { Conversation } from "@/types";

/**
 * Abstraction de persistance des conversations.
 *
 * TODO [Database]: Implémenter CosmosDbRepository ou PostgresRepository
 * en remplacement de MemoryRepository pour la production.
 * L'interface est async-ready pour supporter des appels DB non-bloquants.
 */
export interface IConversationRepository {
  getAll(): Promise<Conversation[]>;
  getById(id: string): Promise<Conversation | undefined>;
  getByUserId(userId: string): Promise<Conversation[]>;
  save(conversation: Conversation): Promise<void>;
  delete(id: string): Promise<void>;
}
