"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

interface Category {
  name: string;
  slug: string;
  serverCount: number;
}

interface CategoryFilterProps {
  categories: Category[];
}

export function CategoryFilter({ categories }: CategoryFilterProps) {
  const searchParams = useSearchParams();
  const selected = searchParams.get("category") ?? "";

  function buildHref(slug: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (slug) {
      params.set("category", slug);
    } else {
      params.delete("category");
    }
    params.delete("page");
    return `/servers?${params.toString()}`;
  }

  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold text-[var(--color-text-muted)]">Categories</h3>
      <ul className="space-y-1">
        <li>
          <Link
            href={buildHref("")}
            className={`block w-full rounded px-3 py-1.5 text-left text-sm transition-colors ${
              !selected
                ? "bg-[var(--color-primary)] text-white"
                : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
            }`}
          >
            All
          </Link>
        </li>
        {categories.map((cat) => (
          <li key={cat.slug}>
            <Link
              href={buildHref(cat.slug)}
              className={`flex w-full items-center justify-between rounded px-3 py-1.5 text-left text-sm transition-colors ${
                selected === cat.slug
                  ? "bg-[var(--color-primary)] text-white"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              }`}
            >
              <span>{cat.name}</span>
              <span className="text-xs opacity-60">{cat.serverCount}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
