import { expect, test } from "bun:test";
import { flightPosition } from "@/lib/flight-path";

test("scroll progress moves the plane from the first ring to the last usable ring", () => {
  expect(flightPosition(0, 1200, 420).along).toBe(87);
  expect(flightPosition(600, 1200, 420).along).toBe(239);
  expect(flightPosition(1200, 1200, 420).along).toBe(391);
  expect(flightPosition(600, 1200, 420)).toEqual(flightPosition(300, 600, 420));
});

test("overscroll is clamped and a nonpositive scroll range keeps the plane at takeoff", () => {
  const takeoff = flightPosition(0, 1200, 420);
  const landing = flightPosition(1200, 1200, 420);
  expect(flightPosition(-30, 1200, 420)).toEqual(takeoff);
  expect(flightPosition(1400, 1200, 420)).toEqual(landing);
  expect(flightPosition(600, 0, 420)).toEqual(takeoff);
  expect(flightPosition(600, -1200, 420)).toEqual(takeoff);
});

test("flight advances monotonically and stays inside the spread at every sampled height", () => {
  for (const height of [0, 1, 16, 55, 87, 190, 191, 320, 420, 1080]) {
    let previous = 0;
    for (let scroll = 0; scroll <= 400; scroll += 5) {
      const { along, across, heading } = flightPosition(scroll, 400, height);
      expect(along).toBeGreaterThanOrEqual(previous);
      expect(along).toBeLessThanOrEqual(height < 56 ? height / 2 : height - 28);
      expect(Math.abs(across)).toBeLessThanOrEqual(3);
      expect(Math.abs(heading)).toBeLessThanOrEqual(0.085);
      previous = along;
    }
  }
});
