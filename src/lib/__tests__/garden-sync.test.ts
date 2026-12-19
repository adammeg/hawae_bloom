import { GARDEN_OBJECTS, GARDEN_OBJECTS_BY_SLUG } from "@/shared/catalog";
import { createGarden } from "@/shared/garden/engine";
import { inventoryFromRecord, inventoryToRecord, newItemId, replayOperations } from "@/src/lib/garden-sync";

const NOW = new Date("2026-12-19T10:00:00.000Z");

describe("garden synchronisation after reconnecting", () => {
  const base = { ...createGarden(9, GARDEN_OBJECTS, NOW), items: [] };

  it("replays queued operations on the fresh server state", () => {
    const result = replayOperations(
      base,
      inventoryFromRecord({ daisy: 1, "garden-bench": 1 }),
      [
        { type: "place", itemId: "a", objectSlug: "daisy", x: 4, z: 4, rotation: 0 },
        { type: "place", itemId: "b", objectSlug: "garden-bench", x: 5, z: 5, rotation: 90 },
      ],
      GARDEN_OBJECTS_BY_SLUG,
      NOW,
    );
    expect(result.kept).toHaveLength(2);
    expect(result.dropped).toHaveLength(0);
    expect(result.state.items.map((item) => item.id)).toEqual(["a", "b"]);
    expect(inventoryToRecord(result.inventory)).toEqual({});
  });

  it("drops operations that no longer make sense and keeps the others", () => {
    // The server garden already uses cell 4:4 (changed on another phone).
    const server = {
      ...base,
      version: base.version + 1,
      items: [{ id: "other", objectSlug: "lavender", x: 4, z: 4, rotation: 0 as const, plantedAt: NOW.toISOString() }],
    };
    const result = replayOperations(
      server,
      inventoryFromRecord({ daisy: 1, "garden-bench": 1 }),
      [
        { type: "place", itemId: "a", objectSlug: "daisy", x: 4, z: 4, rotation: 0 },
        { type: "place", itemId: "b", objectSlug: "garden-bench", x: 5, z: 5, rotation: 0 },
      ],
      GARDEN_OBJECTS_BY_SLUG,
      NOW,
    );
    expect(result.kept.map((operation) => operation.type === "place" && operation.itemId)).toEqual(["b"]);
    expect(result.dropped).toHaveLength(1);
  });

  it("generates item ids accepted by the server", () => {
    expect(newItemId()).toMatch(/^[A-Za-z0-9_-]{1,64}$/);
  });
});
