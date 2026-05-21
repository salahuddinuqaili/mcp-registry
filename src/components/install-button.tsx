"use client";

import { useState } from "react";

interface InstallButtonProps {
  slug: string;
  installCommand: string;
}

export function InstallButton({ slug, installCommand }: InstallButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleClick() {
    await navigator.clipboard.writeText(installCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);

    fetch(`/api/servers/${slug}/install`, { method: "POST" }).catch(() => {
      // Fire and forget — don't block UX on tracking
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="rounded px-3 py-1.5 text-xs font-medium text-[var(--color-primary)] hover:bg-[var(--color-border)]"
    >
      {copied ? "Copied!" : "Copy & Install"}
    </button>
  );
}
