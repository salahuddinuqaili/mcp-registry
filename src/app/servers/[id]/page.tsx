interface ServerDetailProps {
  params: Promise<{ id: string }>;
}

export async function ServerDetailPage({ params }: ServerDetailProps) {
  const { id } = await params;

  // TODO: Fetch server details from database
  return (
    <div>
      <h1 className="mb-4 text-3xl font-bold">Server Details</h1>
      <p className="text-[var(--color-text-muted)]">Server ID: {id}</p>
      <p className="mt-4 text-[var(--color-text-muted)]">
        Full server details page coming soon...
      </p>
    </div>
  );
}

export { ServerDetailPage as default };
