import type { User } from "@/types";

/**
 * TODO [Auth]: Remplacer par une vraie extraction de session utilisateur.
 *
 * Quand Azure AD / Entra ID sera branché :
 * 1. Installer next-auth et @azure/msal-node
 * 2. Configurer le provider AzureAD dans src/app/api/auth/[...nextauth]/route.ts
 * 3. Remplacer cette fonction par un appel à getServerSession() côté serveur
 *    ou useSession() côté client.
 * 4. Envelopper le layout racine avec <SessionProvider>.
 */
const MOCK_USER: User = {
  id: "user-001",
  name: "Collaborateur Demo",
  email: "demo@entreprise.com",
};

export function getCurrentUser(): User {
  return MOCK_USER;
}
