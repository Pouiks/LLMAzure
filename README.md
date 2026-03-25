# LLM Azure For All

Assistant IA interne d'entreprise — interface ChatGPT-like avec streaming, rendu Markdown, mode sombre, et connexion Azure OpenAI.

## Prérequis

- **Node.js** 18+ (recommandé : 20 LTS)
- **npm** 9+

## Installation

```bash
git clone <url-du-repo>
cd llmazureforall
npm install
```

## Lancement local

```bash
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

Sans configuration Azure OpenAI, l'application fonctionne en **mode démonstration** avec des réponses simulées streamées.

## Variables d'environnement

Copier `.env.example` vers `.env.local` :

```bash
copy .env.example .env.local
```

### Azure OpenAI (activer le LLM réel)

| Variable | Description |
|---|---|
| `AZURE_OPENAI_API_KEY` | Clé API de votre ressource Azure OpenAI |
| `AZURE_OPENAI_ENDPOINT` | URL du endpoint (ex: `https://my-resource.openai.azure.com`) |
| `AZURE_OPENAI_DEPLOYMENT` | Nom du déploiement (ex: `gpt-4o`) |
| `AZURE_OPENAI_API_VERSION` | Version de l'API (défaut : `2024-08-01-preview`) |

Fichier concerné : `src/lib/services/llm-service.ts`

## Fonctionnalités

### Interface
- **Streaming SSE** — réponses mot par mot, comme ChatGPT
- **Rendu Markdown** — titres, listes, gras, italique, citations, tableaux, liens
- **Coloration syntaxique** — blocs de code avec détection de langage (highlight.js)
- **Bouton copier** — sur chaque réponse assistant et chaque bloc de code
- **Bouton stop** — interrompt la génération en cours
- **Bouton régénérer** — relance la dernière réponse assistant
- **Mode sombre** — toggle dans le header, persiste dans localStorage, respecte la préférence système
- **Sidebar repliable** — masquable sur desktop et mobile
- **Recherche** — filtrage instantané des conversations par titre
- **Renommage inline** — double-clic ou icône crayon sur une conversation
- **Confirmation de suppression** — modale avant toute suppression

### Backend
- **Routes API CRUD complètes** pour les conversations
- **Streaming SSE** côté serveur via `TransformStream`
- **Résumé automatique de contexte** pour les conversations longues
- **Mock LLM intelligent** quand Azure OpenAI n'est pas configuré
- **Isolation par userId** — préparé pour l'authentification

## Architecture

```
src/
  app/
    layout.tsx                      Layout racine (dark mode, fonts)
    page.tsx                        Page principale (sidebar + chat)
    globals.css                     Tailwind + highlight.js themes
    api/
      chat/route.ts                 POST — streaming SSE, appel LLM
      conversations/route.ts        GET (liste) + POST (création)
      conversations/[id]/route.ts   GET + PATCH + DELETE
  components/
    chat/
      ChatArea.tsx                  Orchestration chat + stop + erreurs
      MessageList.tsx               Affichage messages scrollable
      MessageBubble.tsx             Bulle user/assistant + copier + régénérer
      MessageInput.tsx              Textarea + envoi Enter/Shift+Enter
      MarkdownRenderer.tsx          Rendu Markdown (react-markdown + remark-gfm)
      CodeBlock.tsx                 Bloc code + coloration + bouton copier
    sidebar/
      Sidebar.tsx                   Liste conversations + recherche
      ConversationItem.tsx          Ligne conversation + renommer + supprimer
    layout/
      Header.tsx                    Barre supérieure + toggle theme + sidebar
      EmptyState.tsx                État vide accueillant
    ui/
      Avatar.tsx                    Avatar user/assistant
      ConfirmDialog.tsx             Modale de confirmation
      LoadingDots.tsx               Animation 3 points
      IconButton.tsx                Bouton icône réutilisable
  hooks/
    useChat.ts                      Envoi message + streaming + stop + régénérer
    useConversations.ts             CRUD conversations via API routes
    useTheme.ts                     Mode sombre (localStorage + système)
  lib/
    services/
      llm-service.ts                Azure OpenAI (streaming + résumé)
      mock-llm-service.ts           Mock streaming (sans clé API)
    repositories/
      types.ts                      Interface IConversationRepository (async)
      memory-repo.ts                Implémentation in-memory (MVP serveur)
      local-storage-repo.ts         Implémentation localStorage (référence)
    context/
      context-manager.ts            Préparation contexte + résumé automatique
    auth/
      current-user.ts               Utilisateur mocké (prêt pour Azure AD)
  types/
    index.ts                        Types centralisés
```

## Routes API

| Méthode | Route | Description |
|---|---|---|
| `GET` | `/api/conversations?userId=xxx` | Liste des conversations (métadonnées) |
| `POST` | `/api/conversations` | Créer une conversation |
| `GET` | `/api/conversations/[id]` | Récupérer une conversation complète |
| `PATCH` | `/api/conversations/[id]` | Renommer ou mettre à jour le résumé |
| `DELETE` | `/api/conversations/[id]` | Supprimer une conversation |
| `POST` | `/api/chat` | Envoyer un message (streaming SSE) ou régénérer |

### POST /api/chat

```json
{ "conversationId": "uuid", "content": "Bonjour" }
```

Ou pour régénérer la dernière réponse :

```json
{ "conversationId": "uuid", "regenerate": true }
```

Retourne un flux SSE :
```
data: {"type":"token","content":"Bonjour"}
data: {"type":"token","content":" !"}
data: {"type":"done","assistantMessage":{...},"summary":"..."}
```

## Gestion du contexte

Le gestionnaire de contexte (`src/lib/context/context-manager.ts`) :

- Injecte un **system prompt** professionnel en français
- Conserve les **40 derniers messages** dans la fenêtre de contexte
- Génère un **résumé automatique** quand la conversation dépasse 30 messages
- Le résumé est **injecté dans le system prompt** pour conserver le contexte sans renvoyer tous les anciens messages
- Avec Azure OpenAI : résumé généré par le LLM
- Sans Azure OpenAI : résumé extractif (messages utilisateur clés)

### Ce qu'il reste à faire
- Installer **tiktoken** pour un comptage de tokens exact (au lieu de l'heuristique `chars/4`)
- Rendre le system prompt **dynamique par conversation** si besoin

## Persistance

L'application utilise un **repository in-memory côté serveur** (`MemoryRepository`).

Les données sont **perdues au redémarrage** du serveur. C'est volontaire pour le MVP.

Les hooks client communiquent **uniquement via les routes API** — aucun accès direct au repository.

### Branchement base de données

L'interface `IConversationRepository` est async et prête pour une vraie DB :

1. Créer `src/lib/repositories/cosmos-repo.ts` (ou `postgres-repo.ts`)
2. Implémenter l'interface `IConversationRepository`
3. Remplacer `memoryRepo` par la nouvelle instance dans les 3 fichiers de routes API :
   - `src/app/api/chat/route.ts`
   - `src/app/api/conversations/route.ts`
   - `src/app/api/conversations/[id]/route.ts`

## Branchement futur : Azure AD / Entra ID

1. Installer `next-auth` et `@azure/msal-node`
2. Créer `src/app/api/auth/[...nextauth]/route.ts` avec le provider AzureAD
3. Modifier `src/lib/auth/current-user.ts` pour utiliser `getServerSession()`
4. Envelopper le layout (`src/app/layout.tsx`) avec `<SessionProvider>`
5. Ajouter une vérification `userId` dans les routes API (aujourd'hui le `userId` est fourni par le client sans authentification)

Fichier à modifier en priorité : `src/lib/auth/current-user.ts`

## Déploiement Azure App Service

```bash
npm run build
npm start
```

Le projet utilise `output: "standalone"` dans `next.config.ts`, optimisé pour Azure App Service.

## Stack technique

- [Next.js](https://nextjs.org/) 15 — App Router
- [TypeScript](https://www.typescriptlang.org/) — mode strict
- [Tailwind CSS](https://tailwindcss.com/) 3 — dark mode via `class`
- [OpenAI SDK](https://www.npmjs.com/package/openai) — streaming Azure natif
- [react-markdown](https://www.npmjs.com/package/react-markdown) + [remark-gfm](https://www.npmjs.com/package/remark-gfm) — rendu Markdown
- [rehype-highlight](https://www.npmjs.com/package/rehype-highlight) + [highlight.js](https://highlightjs.org/) — coloration syntaxique
