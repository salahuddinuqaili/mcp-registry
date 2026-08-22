"use client";

import { useState } from "react";

interface StarButtonProps {
  slug: string;
  initialStarCount: number;
  initialStarred: boolean;
  isAuthenticated: boolean;
}

export function StarButton({
  slug,
  initialStarCount,
  initialStarred,
  isAuthenticated,
}: StarButtonProps) {
  const [starred, setStarred] = useState(initialStarred);
  const [starCount, setStarCount] = useState(initialStarCount);
  const [loading, setLoading] = useState(false);

  async function handleToggle() {
    if (!isAuthenticated) {
      window.location.href = "/api/auth/signin";
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/servers/${slug}/star`, {
        method: starred ? "DELETE" : "POST",
      });
      if (res.ok) {
        const data = await res.json();
        setStarred(data.starred);
        setStarCount(data.starCount);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={loading}
      className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm transition-colors ${
        starred
          ? "border-yellow-600 bg-yellow-900/20 text-yellow-300"
          : "border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-yellow-600 hover:text-yellow-300"
      }`}
    >
      <span>{starred ? "\u2605" : "\u2606"}</span>
      <span>{starCount}</span>
    </button>
  );
}
