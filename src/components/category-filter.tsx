"use client";

import { useState } from "react";

const CATEGORIES = ["All", "Tools", "Resources", "Prompts", "Integrations"];

export function CategoryFilter() {
  const [selected, setSelected] = useState("All");

  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold text-[var(--color-text-muted)]">Categories</h3>
      <ul className="space-y-1">
        {CATEGORIES.map((category) => (
          <li key={category}>
            <button
              type="button"
              onClick={() => setSelected(category)}
              className={`w-full rounded px-3 py-1.5 text-left text-sm transition-colors ${
                selected === category
                  ? "bg-[var(--color-primary)] text-white"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              }`}
            >
              {category}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
