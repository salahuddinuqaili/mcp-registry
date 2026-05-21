"use client";

import Image from "next/image";
import Link from "next/link";

interface AuthButtonProps {
  user: { name?: string | null; image?: string | null } | null;
}

export function AuthButton({ user }: AuthButtonProps) {
  if (user) {
    return (
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard"
          className="text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
        >
          Dashboard
        </Link>
        <form action="/api/auth/signout" method="POST">
          <button
            type="submit"
            className="flex items-center gap-2 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
          >
            {user.image && (
              <Image src={user.image} alt="" width={24} height={24} className="rounded-full" />
            )}
            Sign out
          </button>
        </form>
      </div>
    );
  }

  return (
    <a
      href="/api/auth/signin"
      className="text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
    >
      Sign in
    </a>
  );
}
