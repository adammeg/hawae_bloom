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

/** Operations the server accepts in one request. */
export const MAX_OPERATIONS_PER_REQUEST = 50;
/** Refusals in a row after which the queue is abandoned, so that a garden can never stay stuck. */
const MAX_REFUSALS = 3;

export type SyncSnapshot = { garden: GardenState; inventory: Record<string, number> };
export type GardenQueue<S extends SyncSnapshot> = {
  snapshot: S | null;
  queue: GardenOperation[];
  queueBaseVersion: number | null;
};

/**
 * Sends the queued operations in batches. `read` returns the current queue:
 * operations added while a request is under way are kept and sent afterwards.
 * Returns the number of operations that could not be applied.
 */
export async function flushGardenQueue<S extends SyncSnapshot>(io: {
  read: () => GardenQueue<S>;
  write: (next: GardenQueue<S>) => void;
  send: (baseVersion: number, operations: GardenOperation[]) => Promise<S>;
  fetchGarden: () => Promise<S>;
  /** The server refused the operations themselves (conflict, invalid): not a network or session error. */
  isRefusal: (error: unknown) => boolean;
  catalogue: ReadonlyMap<string, GardenObject>;
}): Promise<number> {
  let dropped = 0;
  let refusals = 0;
  const rebase = (server: S, operations: readonly GardenOperation[]) => {
    const replay = replayOperations(
      server.garden,
      inventoryFromRecord(server.inventory),
      operations,
      io.catalogue,
      new Date(),
    );
    dropped += replay.dropped.length;
    io.write({
      snapshot: { ...server, garden: replay.state, inventory: inventoryToRecord(replay.inventory) },
      queue: replay.kept,
      queueBaseVersion: replay.kept.length ? server.garden.version : null,
    });
  };
  for (;;) {
    const { queue, queueBaseVersion } = io.read();
    if (!queue.length || queueBaseVersion === null) return dropped;
    const batch = queue.slice(0, MAX_OPERATIONS_PER_REQUEST);
    try {
      const server = await io.send(queueBaseVersion, batch);
      refusals = 0;
      rebase(server, io.read().queue.slice(batch.length));
    } catch (error) {
      if (!io.isRefusal(error)) throw error;
      refusals += 1;
      const server = await io.fetchGarden();
      const pending = io.read().queue;
      if (refusals >= MAX_REFUSALS) {
        io.write({ snapshot: server, queue: [], queueBaseVersion: null });
        return dropped + pending.length;
      }
      rebase(server, pending);
    }
  }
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
