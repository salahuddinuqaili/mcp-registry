import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

interface GitHubProfile {
  id: number;
  login: string;
  name?: string;
  avatar_url?: string;
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  // Self-hosted deployments are not behind Vercel's host verification, so Auth.js
  // rejects every request with UntrustedHost unless the host is trusted explicitly.
  // Only dev mode trusts it implicitly, which is why this surfaces under `pnpm start`.
  trustHost: true,
  providers: [GitHub],
  callbacks: {
    async signIn({ profile }) {
      const gh = profile as GitHubProfile | undefined;
      if (!gh?.login) return false;

      const username = gh.login;
      const githubId = String(gh.id);
      const displayName = gh.name ?? gh.login;
      const avatarUrl = gh.avatar_url ?? null;

      await db
        .insert(users)
        .values({ githubId, username, displayName, avatarUrl })
        .onConflictDoUpdate({
          target: users.githubId,
          set: { username, displayName, avatarUrl },
        });

      return true;
    },
    async session({ session }) {
      if (session.user?.name) {
        const [dbUser] = await db
          .select({ id: users.id })
          .from(users)
          .where(eq(users.username, session.user.name))
          .limit(1);
        if (dbUser) {
          session.user.id = dbUser.id;
        }
      }
      return session;
    },
  },
});
