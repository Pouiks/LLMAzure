import type { Message } from "@/types";

const DEFAULT_SYSTEM_PROMPT =
  "Tu es un assistant IA interne d'entreprise. Tu réponds de manière professionnelle, " +
  "claire et concise en français. Tu ne fournis pas d'informations médicales, juridiques " +
  "ou financières sans avertissement approprié.";

const DEFAULT_MAX_MESSAGES = 40;
const SUMMARY_TRIGGER_THRESHOLD = 30;
const RECENT_MESSAGES_TO_KEEP = 20;

/**
 * Prépare la liste de messages à envoyer au LLM.
 *
 * Si un résumé existe, il est injecté dans le system prompt pour conserver
 * le contexte des anciens messages sans les envoyer intégralement.
 *
 * TODO [Context]: Implémenter un comptage de tokens réel avec tiktoken
 * pour gérer dynamiquement la fenêtre de contexte au lieu d'un seuil fixe.
 */
export function prepareMessagesForLLM(
  messages: Message[],
  summary?: string,
  maxMessages: number = DEFAULT_MAX_MESSAGES
): { role: "user" | "assistant" | "system"; content: string }[] {
  const systemContent = summary
    ? `${DEFAULT_SYSTEM_PROMPT}\n\nRésumé du contexte précédent de cette conversation :\n${summary}`
    : DEFAULT_SYSTEM_PROMPT;

  const trimmed = messages
    .filter((m) => m.role !== "system")
    .slice(-maxMessages);

  return [
    { role: "system" as const, content: systemContent },
    ...trimmed.map((m) => ({ role: m.role, content: m.content })),
  ];
}

/**
 * Détermine si un résumé doit être (re)généré.
 * Déclenché quand le nombre de messages dépasse le seuil et que le résumé
 * actuel ne couvre pas assez de messages.
 */
export function shouldGenerateSummary(
  messages: Message[],
  currentSummary?: string
): boolean {
  if (messages.length < SUMMARY_TRIGGER_THRESHOLD) return false;
  if (!currentSummary) return true;
  return messages.length % SUMMARY_TRIGGER_THRESHOLD === 0;
}

/**
 * Génère un résumé extractif simple pour le mode mock (sans LLM).
 * Extrait les messages utilisateur les plus anciens comme résumé.
 */
export function generateMockSummary(messages: Message[]): string {
  const cutoff = messages.length - RECENT_MESSAGES_TO_KEEP;
  if (cutoff <= 0) return "";

  const older = messages.slice(0, cutoff);
  const userMessages = older.filter((m) => m.role === "user");

  const points = userMessages
    .slice(0, 10)
    .map((m) => `- ${m.content.slice(0, 120)}`)
    .join("\n");

  return `Sujets abordés précédemment :\n${points}`;
}

/**
 * Estimation approximative du nombre de tokens (heuristique ~4 chars/token).
 * TODO [Context]: Remplacer par tiktoken pour un comptage exact.
 */
export function estimateTokenCount(text: string): number {
  return Math.ceil(text.length / 4);
}
