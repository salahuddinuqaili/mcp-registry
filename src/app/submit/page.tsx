import { SubmitForm } from "@/components/submit-form";
import { db } from "@/db";
import { categories } from "@/db/schema";
import { auth } from "@/lib/auth";
import Link from "next/link";

export default async function SubmitPage() {
  const session = await auth();

  if (!session?.user) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <h1 className="mb-4 text-3xl font-bold">Submit a Server</h1>
        <p className="mb-6 text-[var(--color-text-muted)]">
          You need to sign in with GitHub to submit an MCP server.
        </p>
        <a
          href="/api/auth/signin"
          className="inline-block rounded-lg bg-[var(--color-primary)] px-6 py-2 font-medium text-white hover:bg-[var(--color-primary-hover)]"
        >
          Sign in with GitHub
        </a>
      </div>
    );
  }

  const allCategories = await db
    .select({ slug: categories.slug, name: categories.name })
    .from(categories)
    .orderBy(categories.name);

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-3xl font-bold">Submit a Server</h1>
      <p className="mb-8 text-[var(--color-text-muted)]">
        Share your MCP server with the community. Submissions are reviewed before going live.
      </p>
      <SubmitForm categories={allCategories} />
      <p className="mt-6 text-xs text-[var(--color-text-muted)]">
        After submission, your server will appear with &quot;pending&quot; status. You can track it
        in your{" "}
        <Link href="/dashboard" className="text-[var(--color-primary)] hover:underline">
          dashboard
        </Link>
        .
      </p>
    </div>
  );
}
