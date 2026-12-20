import { ALL_GARDEN_OBJECTS, GARDEN_OBJECTS } from "@/shared/catalog";
import { gardenGeometry, terrainGeometry } from "../garden-geometry";

describe("garden geometry", () => {
  // Retired objects too: gardens that own them still draw them.
  it.each(ALL_GARDEN_OBJECTS.map((object) => [object.slug, object] as const))(
    "%s bakes into one coloured geometry, light enough for phones",
    (_, object) => {
      for (const detail of [6, 12]) {
        for (const growth of [0.45, 1]) {
          const { geometry } = gardenGeometry(object.shape, growth, detail);
          const positions = geometry.getAttribute("position");
          expect(positions.count).toBeGreaterThan(0);
          expect(geometry.getAttribute("color").count).toBe(positions.count);
          expect(Number.isFinite(geometry.boundingSphere?.radius)).toBe(true);
          // Triangle budget per object: economy mode stays well under the full-detail one.
          expect(positions.count / 3).toBeLessThan(detail === 6 ? 2500 : 5000);
        }
      }
    },
  );

  it("shares the geometry of identical objects", () => {
    const shape = GARDEN_OBJECTS[0].shape;
    expect(gardenGeometry(shape, 1, 12).geometry).toBe(gardenGeometry(shape, 1, 12).geometry);
  });

  it("gives lanterns a glow and keeps displayed objects within 1.3 cells", () => {
    const lantern = GARDEN_OBJECTS.find(
      (object) => object.shape.type === "structure" && object.shape.model === "lantern",
    );
    expect(gardenGeometry(lantern!.shape, 1, 12).glow).not.toBeNull();
    for (const object of ALL_GARDEN_OBJECTS) {
      const { geometry, fit } = gardenGeometry(object.shape, 1, 12);
      geometry.computeBoundingBox();
      const box = geometry.boundingBox!;
      expect(Math.max(box.max.x - box.min.x, box.max.z - box.min.z) * fit).toBeLessThanOrEqual(1.3 + 1e-6);
      expect(fit).toBeLessThanOrEqual(2);
    }
  });

  it("bakes the terrain into one geometry", () => {
    const geometry = terrainGeometry(
      [
        { x: 0, z: 0, color: "#B9D8B0" },
        { x: 1, z: 0, color: "#DDE2DE" },
      ],
      { width: 3, color: "#B9A58A" },
    );
    expect(geometry.getAttribute("position").count).toBe(3 * 36);
  });
});
