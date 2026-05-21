"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface Category {
  slug: string;
  name: string;
}

interface SubmitFormProps {
  categories: Category[];
}

export function SubmitForm({ categories }: SubmitFormProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const form = new FormData(e.currentTarget);
    const body = {
      name: form.get("name"),
      description: form.get("description"),
      repositoryUrl: form.get("repositoryUrl"),
      installCommand: form.get("installCommand"),
      npmPackage: form.get("npmPackage"),
      category: form.get("category"),
    };

    try {
      const res = await fetch("/api/servers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Submission failed");
        setSubmitting(false);
        return;
      }

      const data = await res.json();
      router.push(`/servers/${data.server.slug}`);
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && <div className="rounded-lg bg-red-900/30 p-3 text-sm text-red-300">{error}</div>}

      <div>
        <label htmlFor="name" className="mb-2 block text-sm font-medium">
          Server Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          placeholder="my-mcp-server"
          className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2"
        />
      </div>

      <div>
        <label htmlFor="description" className="mb-2 block text-sm font-medium">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          required
          placeholder="What does your server do?"
          className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2"
        />
      </div>

      <div>
        <label htmlFor="repositoryUrl" className="mb-2 block text-sm font-medium">
          Repository URL
        </label>
        <input
          id="repositoryUrl"
          name="repositoryUrl"
          type="url"
          placeholder="https://github.com/..."
          className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2"
        />
      </div>

      <div>
        <label htmlFor="installCommand" className="mb-2 block text-sm font-medium">
          Install Command
        </label>
        <input
          id="installCommand"
          name="installCommand"
          type="text"
          placeholder="npx @scope/server-name"
          className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2"
        />
      </div>

      <div>
        <label htmlFor="npmPackage" className="mb-2 block text-sm font-medium">
          npm Package
        </label>
        <input
          id="npmPackage"
          name="npmPackage"
          type="text"
          placeholder="@scope/server-name"
          className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2"
        />
      </div>

      <div>
        <label htmlFor="category" className="mb-2 block text-sm font-medium">
          Category
        </label>
        <select
          id="category"
          name="category"
          required
          className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2"
        >
          <option value="">Select a category...</option>
          {categories.map((cat) => (
            <option key={cat.slug} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="rounded-lg bg-[var(--color-primary)] px-6 py-2 font-medium text-white hover:bg-[var(--color-primary-hover)] disabled:opacity-50"
      >
        {submitting ? "Submitting..." : "Submit Server"}
      </button>
    </form>
  );
}
