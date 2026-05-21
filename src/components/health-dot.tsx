interface HealthDotProps {
  validatedAt: Date | string | null;
}

export function HealthDot({ validatedAt }: HealthDotProps) {
  if (!validatedAt) {
    return (
      <span className="inline-block h-2 w-2 rounded-full bg-gray-500" title="Never validated" />
    );
  }

  const validated = typeof validatedAt === "string" ? new Date(validatedAt) : validatedAt;
  const daysSince = (Date.now() - validated.getTime()) / (1000 * 60 * 60 * 24);

  if (daysSince < 7) {
    return (
      <span className="inline-block h-2 w-2 rounded-full bg-green-500" title="Recently validated" />
    );
  }

  return (
    <span className="inline-block h-2 w-2 rounded-full bg-yellow-500" title="Stale validation" />
  );
}
