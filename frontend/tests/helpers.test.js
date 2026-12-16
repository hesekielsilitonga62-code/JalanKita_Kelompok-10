import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { countReports, publicXY, locationName } from "../src/utils/helpers.js";
import { categories, categoryGroups, reasons } from "../src/constants/config.js";

describe("Frontend helpers & config", () => {
  it("computes total report count from baseCount + contribCount", () => {
    assert.equal(countReports({ baseCount: 3, contribCount: 2 }), 5);
    assert.equal(countReports({ baseCount: 1, contributions: [{}, {}] }), 3);
  });

  it("rounds public coordinates to multiples of 20 for location privacy", () => {
    assert.deepEqual(publicXY({ x: 286, y: 152 }), { x: 280, y: 160 });
    assert.deepEqual(publicXY({ x: 543, y: 250 }), { x: 540, y: 260 });
  });

  it("maps vertical coordinate to simulated street names", () => {
    assert.equal(locationName(100, 120), "Jl. Merdeka");
    assert.equal(locationName(100, 240), "Jl. Nusantara");
    assert.equal(locationName(100, 350), "Jl. Harapan");
  });

  it("keeps all 10 categories, 3 groups, and 6 reason codes", () => {
    assert.equal(categories.length, 10);
    assert.equal(categoryGroups.length, 3);
    assert.equal(reasons.length, 6);
  });
});
