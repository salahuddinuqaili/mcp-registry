"use client";

import type { OS } from "@/lib/config-generator";
import { useState } from "react";
import { CopyButton } from "./copy-button";

interface ConfigSnippet {
  client: string;
  clientLabel: string;
  config: Record<string, unknown>;
  configPaths: Record<OS, string>;
}

interface ConfigSnippetsProps {
  snippets: Record<string, ConfigSnippet>;
}

const OS_OPTIONS: { label: string; value: OS }[] = [
  { label: "macOS", value: "macOS" },
  { label: "Windows", value: "windows" },
  { label: "Linux", value: "linux" },
];

export function ConfigSnippets({ snippets }: ConfigSnippetsProps) {
  const clients = Object.values(snippets);
  const [activeTab, setActiveTab] = useState(0);
  const [os, setOs] = useState<OS>("macOS");

  if (clients.length === 0) return null;

  const active = clients[activeTab];
  const configJson = JSON.stringify(active.config, null, 2);

  return (
    <div className="mb-8">
      <h2 className="mb-3 text-sm font-semibold text-[var(--color-text-muted)]">
        Client Configuration
      </h2>
      <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="flex border-b border-[var(--color-border)]">
          {clients.map((snippet, i) => (
            <button
              key={snippet.client}
              type="button"
              onClick={() => setActiveTab(i)}
              className={`px-4 py-2.5 text-sm font-medium transition-colors ${
                i === activeTab
                  ? "border-b-2 border-[var(--color-primary)] text-[var(--color-primary)]"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              }`}
            >
              {snippet.clientLabel}
            </button>
          ))}
        </div>

        <div className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex gap-1">
              {OS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setOs(opt.value)}
                  className={`rounded px-2 py-1 text-xs transition-colors ${
                    os === opt.value
                      ? "bg-[var(--color-border)] text-[var(--color-text)]"
                      : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <CopyButton text={configJson} />
          </div>

          <p className="mb-3 text-xs text-[var(--color-text-muted)]">
            Add to{" "}
            <code className="rounded bg-[var(--color-background)] px-1.5 py-0.5">
              {active.configPaths[os]}
            </code>
          </p>

          <pre className="overflow-x-auto rounded bg-[var(--color-background)] p-3 text-sm leading-relaxed">
            {configJson}
          </pre>
        </div>
      </div>
    </div>
  );
}
