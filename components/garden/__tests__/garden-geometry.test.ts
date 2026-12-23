import { ALL_GARDEN_OBJECTS, GARDEN_OBJECTS } from "@/shared/catalog";
import { Vector3 } from "three";
import { gardenGeometry } from "../garden-geometry";
import { contactGeometry, shadowProjection } from "../garden-shadows";
import { mistGeometry, terrainGeometry } from "../garden-terrain";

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

  it("bakes the whole ground into one geometry, light enough for phones", () => {
    const tiles = Array.from({ length: 144 }, (_, index) => ({
      x: (index % 12) - 5.5,
      z: Math.floor(index / 12) - 5.5,
      color: "#B9D8B0",
      free: true,
    }));
    const triangles = (simple: boolean) =>
      terrainGeometry(tiles, { width: 12.3, color: "#A98563" }, simple).getAttribute("position").count / 3;
    expect(triangles(false)).toBeLessThan(45_000);
    expect(triangles(true)).toBeLessThan(3_000);
  });

  it("covers locked zones with mist", () => {
    const mist = mistGeometry([{ x0: 0, z0: 0, x1: 2, z1: 5 }]);
    expect(mist.getAttribute("position").count / 3).toBeGreaterThan(0);
    expect(mist.getAttribute("color").itemSize).toBe(3);
  });

  it("casts shadows on the ground, away from the sun and never too long", () => {
    const tip = new Vector3(0, 1, 0).applyMatrix4(shadowProjection([10, 5, 0]));
    expect(tip.y).toBeCloseTo(0.012);
    expect(tip.x).toBeCloseTo(-0.75);
    const { geometry, fit } = gardenGeometry(GARDEN_OBJECTS[0].shape, 1, 12);
    const spots = contactGeometry([{ id: "a", geometry, fit, x: 2, z: 3, rotation: 0 }]);
    expect(spots.getAttribute("color").itemSize).toBe(4);
    spots.computeBoundingSphere();
    expect(spots.boundingSphere!.center.x).toBeCloseTo(2, 1);
  });
});
