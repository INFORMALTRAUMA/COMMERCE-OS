/**
 * Prisma P2002 — unique constraint (common on concurrent ensure/create).
 */
export function isPrismaUniqueConflict(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2002"
  );
}
