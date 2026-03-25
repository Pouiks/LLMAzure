import type { Message } from "@/types";

const MOCK_RESPONSES = [
  "Je suis l'assistant IA en **mode démonstration**. Azure OpenAI n'est pas encore configuré, mais l'interface est pleinement fonctionnelle.\n\nVoici ce que vous pouvez tester :\n- Envoyer des messages\n- Voir le streaming mot par mot\n- Copier les réponses\n- Gérer vos conversations",
  "Bonne question ! En mode mock, voici un exemple de **bloc de code** :\n\n```typescript\nconst greeting = (name: string): string => {\n  return `Bonjour, ${name} !`;\n};\n\nconsole.log(greeting('Collaborateur'));\n```\n\nUne fois Azure OpenAI branché, les réponses seront contextuelles et intelligentes.",
  "Voici un exemple de réponse structurée :\n\n## Points clés\n\n1. **Interface fonctionnelle** — Le chat, le streaming et l'historique marchent.\n2. **Backend prêt** — La route API accepte Azure OpenAI.\n3. **Conversations persistées** — Sauvegardées côté serveur.\n\n> *Astuce : utilisez Shift+Entrée pour un retour à la ligne.*\n\n| Fonctionnalité | Statut |\n|---|---|\n| Streaming | Actif |\n| Markdown | Actif |\n| Mode sombre | Actif |",
  "Je comprends votre demande. Actuellement, les réponses sont **simulées** car la clé Azure OpenAI n'est pas configurée.\n\nPour activer le LLM réel :\n1. Ouvrez `.env.local`\n2. Renseignez `AZURE_OPENAI_API_KEY`\n3. Renseignez `AZURE_OPENAI_ENDPOINT`\n4. Renseignez `AZURE_OPENAI_DEPLOYMENT`\n5. Redémarrez le serveur",
  "Mode démonstration actif. Ceci montre le comportement attendu de l'assistant avec du contenu riche.\n\n### Exemple de liste\n- Premier élément avec du **gras**\n- Deuxième élément avec du *italique*\n- Troisième élément avec du `code inline`\n\n### Exemple de code Python\n```python\ndef fibonacci(n: int) -> list[int]:\n    fib = [0, 1]\n    for i in range(2, n):\n        fib.append(fib[i-1] + fib[i-2])\n    return fib[:n]\n\nprint(fibonacci(10))\n```",
];

function pickResponse(messages: Message[]): string {
  const lastUserMessage = [...messages]
    .reverse()
    .find((m) => m.role === "user");
  const seed = lastUserMessage ? lastUserMessage.content.length : 0;
  return MOCK_RESPONSES[seed % MOCK_RESPONSES.length];
}

export async function* getMockCompletionStream(
  messages: Message[],
  signal?: AbortSignal
): AsyncGenerator<string, void, unknown> {
  const response = pickResponse(messages);
  const chars = [...response];

  let i = 0;
  while (i < chars.length) {
    if (signal?.aborted) return;

    const chunkSize = Math.floor(Math.random() * 4) + 1;
    const chunk = chars.slice(i, i + chunkSize).join("");
    i += chunkSize;

    yield chunk;

    const delay = 15 + Math.random() * 25;
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
}
