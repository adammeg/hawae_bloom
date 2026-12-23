import { mascotFlight } from "@/src/lib/mascot-flight";

describe("mascot flight", () => {
  it.each([
    [270, 550],
    [-270, 550],
  ])("leaves its place, stays on the page and comes back (%i)", (spanX, spanY) => {
    const flight = mascotFlight(spanX, spanY);
    const last = flight.input.length - 1;
    expect([flight.x[0], flight.y[0], flight.x[last], flight.y[last]]).toEqual([0, 0, 0, 0]);
    expect(flight.tilt[0]).toMatch(/^-?0\.00deg$/);
    for (const x of flight.x) {
      expect(x * Math.sign(spanX)).toBeGreaterThan(-16);
      expect(Math.abs(x)).toBeLessThan(Math.abs(spanX) + 16);
    }
    for (const y of flight.y) {
      expect(y).toBeGreaterThan(-16);
      expect(y).toBeLessThan(spanY + 16);
    }
  });

  it("is smooth: no jump, no sharp turn, no sudden lean", () => {
    const { x, y, tilt } = mascotFlight(270, 550);
    for (let index = 2; index < x.length; index += 1) {
      const [ax, ay] = [x[index - 1]! - x[index - 2]!, y[index - 1]! - y[index - 2]!];
      const [bx, by] = [x[index]! - x[index - 1]!, y[index]! - y[index - 1]!];
      expect(Math.hypot(bx, by)).toBeLessThan(30);
      expect(Math.hypot(bx - ax, by - ay)).toBeLessThan(9);
      expect(Math.abs(parseFloat(tilt[index]!) - parseFloat(tilt[index - 1]!))).toBeLessThan(4);
    }
  });
});
