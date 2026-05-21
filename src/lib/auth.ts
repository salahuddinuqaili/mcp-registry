import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [GitHub],
  callbacks: {
    async signIn({ profile }) {
      if (!profile?.login) return false;

      await db
        .insert(users)
        .values({
          githubId: String(profile.id),
          username: profile.login,
          displayName: (profile.name as string) ?? profile.login,
          avatarUrl: profile.avatar_url as string,
        })
        .onConflictDoUpdate({
          target: users.githubId,
          set: {
            username: profile.login,
            displayName: (profile.name as string) ?? profile.login,
            avatarUrl: profile.avatar_url as string,
          },
        });

      return true;
    },
    async session({ session }) {
      if (session.user?.email) {
        // Attach DB user id to session
        const [dbUser] = await db
          .select({ id: users.id, username: users.username })
          .from(users)
          .where(eq(users.username, session.user.name ?? ""))
          .limit(1);
        if (dbUser) {
          session.user.id = dbUser.id;
        }
      }
      return session;
    },
  },
});
