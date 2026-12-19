import { applyGardenOperation, type GardenOperation, type GardenState, type Inventory } from "@/shared/garden/engine";
import type { GardenObject } from "@/shared/types";

/**
 * Offline-first garden synchronisation.
 *
 * Changes are applied locally at once (optimistic), queued, and sent with the
 * server version they were based on. When the server answers 409 (the garden
 * changed elsewhere), the queued operations are replayed on the fresh server
 * state: those that still make sense are kept, the others are dropped and
 * reported to the user.
 */
export type RebaseResult = {
  state: GardenState;
  inventory: Inventory;
  kept: GardenOperation[];
  dropped: GardenOperation[];
};

export function replayOperations(
  base: GardenState,
  baseInventory: Inventory,
  operations: readonly GardenOperation[],
  catalogue: ReadonlyMap<string, GardenObject>,
  now: Date,
): RebaseResult {
  let state = base;
  let inventory = baseInventory;
  const kept: GardenOperation[] = [];
  const dropped: GardenOperation[] = [];
  for (const operation of operations) {
    const result = applyGardenOperation(state, inventory, operation, catalogue, now);
    if (result.ok) {
      state = result.state;
      inventory = result.inventory;
      kept.push(operation);
    } else {
      dropped.push(operation);
    }
  }
  return { state, inventory, kept, dropped };
}

export function inventoryFromRecord(record: Record<string, number>): Inventory {
  return new Map(Object.entries(record));
}

export function inventoryToRecord(inventory: Inventory): Record<string, number> {
  return Object.fromEntries([...inventory].filter(([, quantity]) => quantity > 0));
}

/** Short random id for a new garden item (validated server-side: [A-Za-z0-9_-]{1,64}). */
export function newItemId(random: () => number = Math.random): string {
  return `i${Date.now().toString(36)}${Math.floor(random() * 36 ** 6).toString(36)}`;
}
