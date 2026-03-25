# LLM Azure For All

Assistant IA interne d'entreprise — interface ChatGPT-like connectée à Azure OpenAI.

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

Sans configuration Azure OpenAI, l'application fonctionne en **mode démonstration** avec des réponses simulées.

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

## Architecture

```
src/
  app/                          Pages et API routes (App Router)
    api/chat/route.ts           Endpoint POST pour le chat
    layout.tsx                  Layout racine
    page.tsx                    Page principale
  components/
    chat/                       Composants de conversation
    sidebar/                    Barre latérale
    layout/                     Header, états vides
    ui/                         Composants réutilisables
  hooks/                        Hooks React (useChat, useConversations)
  lib/
    services/                   Services LLM (Azure OpenAI + mock)
    repositories/               Abstraction de persistance
    context/                    Gestion du contexte LLM
    auth/                       Abstraction utilisateur
  types/                        Types TypeScript centralisés
```

## Branchement futur : Azure AD / Entra ID

1. Installer `next-auth` et `@azure/msal-node`
2. Créer `src/app/api/auth/[...nextauth]/route.ts` avec le provider AzureAD
3. Modifier `src/lib/auth/current-user.ts` pour utiliser `getServerSession()`
4. Envelopper le layout (`src/app/layout.tsx`) avec `<SessionProvider>`
5. Remplacer l'utilisateur mocké par les données de session réelles

Fichier à modifier en priorité : `src/lib/auth/current-user.ts`

## Branchement futur : Base de données

L'application utilise `localStorage` derrière une interface `IConversationRepository`.

Pour passer à une vraie base (Cosmos DB, PostgreSQL, etc.) :

1. Créer une nouvelle implémentation de `IConversationRepository` (voir `src/lib/repositories/types.ts`)
2. Remplacer `LocalStorageRepository` par la nouvelle implémentation dans `src/hooks/useConversations.ts`
3. Pour une base serveur, créer des API routes dédiées à la persistance

Fichier à modifier en priorité : `src/lib/repositories/local-storage-repo.ts`

## Branchement futur : Contexte avancé

Le gestionnaire de contexte (`src/lib/context/context-manager.ts`) tronque pour l'instant les messages aux 40 derniers. Pour aller plus loin :

- Installer `tiktoken` pour le comptage de tokens réel
- Implémenter un résumé automatique des anciens messages
- Rendre le system prompt dynamique par conversation

## Déploiement Azure App Service

```bash
npm run build
npm start
```

Le projet utilise `output: "standalone"` dans `next.config.ts`, optimisé pour le déploiement conteneurisé ou Azure App Service.

## Stack technique

- [Next.js](https://nextjs.org/) 15 — App Router
- [TypeScript](https://www.typescriptlang.org/) — mode strict
- [Tailwind CSS](https://tailwindcss.com/) 3
- [OpenAI SDK](https://www.npmjs.com/package/openai) — mode Azure natif
