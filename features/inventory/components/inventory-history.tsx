import type { InventoryMovement } from "@/features/inventory/types";

type InventoryHistoryProps = {
  movements: InventoryMovement[];
};

export function InventoryHistory({ movements }: InventoryHistoryProps) {
  if (movements.length === 0) {
    return (
      <p className="text-body text-text-secondary">No stock movements yet.</p>
    );
  }

  return (
    <ul className="space-y-3">
      {movements.map((movement) => (
        <li
          key={movement.id}
          className="rounded-xl border border-border bg-surface-muted/40 px-4 py-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium text-text-primary">{movement.type}</p>
            <p className="text-caption text-text-secondary">
              {movement.createdAt.toLocaleString()}
            </p>
          </div>
          <p className="mt-1 text-body text-text-secondary">
            Change: {movement.quantityChange > 0 ? "+" : ""}
            {movement.quantityChange} · On hand {movement.onHandAfter} · Reserved{" "}
            {movement.reservedAfter} · Available {movement.availableAfter}
          </p>
          {movement.reason ? (
            <p className="mt-1 text-caption text-text-secondary">
              {movement.reason}
            </p>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
