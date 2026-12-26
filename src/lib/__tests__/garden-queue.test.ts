import { GARDEN_OBJECTS, GARDEN_OBJECTS_BY_SLUG } from "@/shared/catalog";
import { applyGardenOperation, createGarden, type GardenOperation } from "@/shared/garden/engine";
import {
  flushGardenQueue,
  inventoryFromRecord,
  inventoryToRecord,
  type GardenQueue,
  type SyncSnapshot,
} from "@/src/lib/garden-sync";

const NOW = new Date("2026-12-22T10:00:00.000Z");
class Refused extends Error {}

/** A server with the same rules as the real one: versions, at most 50 operations, all or nothing. */
function fakeServer(initial: SyncSnapshot) {
  let current = initial;
  return {
    get: () => current,
    set: (next: SyncSnapshot) => void (current = next),
    send: async (baseVersion: number, operations: GardenOperation[]) => {
      if (operations.length > 50 || baseVersion !== current.garden.version) throw new Refused();
      let state = current.garden;
      let inventory = inventoryFromRecord(current.inventory);
      for (const operation of operations) {
        const result = applyGardenOperation(state, inventory, operation, GARDEN_OBJECTS_BY_SLUG, NOW);
        if (!result.ok) throw new Refused();
        ({ state, inventory } = result);
      }
      current = { garden: state, inventory: inventoryToRecord(inventory) };
      return current;
    },
  };
}

function setup() {
  const garden = { ...createGarden(9, GARDEN_OBJECTS, NOW), items: [] };
  const base: SyncSnapshot = { garden, inventory: { daisy: 1, "garden-bench": 1 } };
  const server = fakeServer(base);
  let local: GardenQueue<SyncSnapshot> = { snapshot: base, queue: [], queueBaseVersion: garden.version };
  const io = {
    read: () => local,
    write: (next: GardenQueue<SyncSnapshot>) => void (local = next),
    send: jest.fn(server.send),
    fetchGarden: async () => server.get(),
    isRefusal: (error: unknown) => error instanceof Refused,
    catalogue: GARDEN_OBJECTS_BY_SLUG,
  };
  return { server, io, base, local: () => local, enqueue: (...items: GardenOperation[]) => local.queue.push(...items) };
}

const place: GardenOperation = { type: "place", itemId: "a", objectSlug: "daisy", x: 4, z: 4, rotation: 0 };
const move = (index: number): GardenOperation => ({ type: "move", itemId: "a", x: 4 + (index % 2), z: 4, rotation: 0 });

describe("queue of garden changes made offline", () => {
  it("sends more than 50 changes in several requests", async () => {
    const t = setup();
    t.enqueue(place, ...Array.from({ length: 119 }, (_, index) => move(index + 1)));
    expect(await flushGardenQueue(t.io)).toBe(0);
    expect(t.io.send.mock.calls.map(([, operations]) => operations.length)).toEqual([50, 50, 20]);
    expect(t.local().queue).toEqual([]);
    expect(t.local().snapshot).toEqual(t.server.get());
  });

  it("keeps a change made while a request is under way", async () => {
    const t = setup();
    t.enqueue(place);
    const send = t.io.send.getMockImplementation()!;
    t.io.send.mockImplementationOnce(async (...args) => {
      const answer = await send(...args);
      t.enqueue(move(1));
      return answer;
    });
    expect(await flushGardenQueue(t.io)).toBe(0);
    expect(t.server.get().garden.items[0]).toMatchObject({ id: "a", x: 5 });
  });

  it("rebases after a change on another phone, and drops only what no longer fits", async () => {
    const t = setup();
    t.enqueue(place, { type: "place", itemId: "b", objectSlug: "garden-bench", x: 6, z: 6, rotation: 0 });
    const other = {
      id: "other",
      objectSlug: "lavender",
      x: 4,
      z: 4,
      rotation: 0 as const,
      plantedAt: NOW.toISOString(),
    };
    t.server.set({ ...t.base, garden: { ...t.base.garden, version: t.base.garden.version + 1, items: [other] } });
    expect(await flushGardenQueue(t.io)).toBe(1);
    expect(t.server.get().garden.items.map((item) => item.id)).toEqual(["other", "b"]);
    expect(t.local().queue).toEqual([]);
  });

  it("never stays stuck when the server keeps refusing, but keeps everything offline", async () => {
    const t = setup();
    t.enqueue(place);
    t.io.send.mockRejectedValueOnce(new Error("offline"));
    await expect(flushGardenQueue(t.io)).rejects.toThrow("offline");
    expect(t.local().queue).toHaveLength(1);
    t.io.send.mockRejectedValue(new Refused());
    expect(await flushGardenQueue(t.io)).toBe(1);
    expect(t.local()).toMatchObject({ queue: [], queueBaseVersion: null, snapshot: t.server.get() });
  });
});
