"use strict";
// Grid placement must preserve the order of tied rows, even when axis values are repeated.
const assert = require("assert");
global.window = {};
global.escHtml = String;  // the test labels contain no markup
require("../../../studio/kernelscope/webui/sweepgrid.js");
const grid = window.KSweepGrid;

function cells(axes, rows) {
  const calls = [];
  const html = grid.html({ axes, rows, axisName: String, kernelText: String, valueText: String, complete: false,
    cell(here, named) {
      calls.push([here.map((r) => r.id), named]);
      return "cell";
    } });
  assert(html.includes("…"));
  return calls;
}

const axes = [{ key: "function", values: ["x", "y"] }, { key: "n", values: [true, 1, 1] },
              { key: "s", values: [[1], [2]] }, { key: "k", values: ["a", "b"] }];
const rows = [
  { id: 1, at: { function: "y", n: true, s: [1], k: "a" } },
  { id: 2, at: { function: "x", n: 1, s: [1], k: "b" } },
  { id: 3, at: { function: "x", n: true, s: [2], k: "b" } },
  { id: 4, at: { function: "x", n: 1, s: [1], k: "b" } },
  { id: 5, at: { function: "x", n: 1, s: [3], k: "a" } },
  { id: 6 },
];
assert.deepStrictEqual(cells(axes, rows), [[[3], ""], [[2, 4], "point"], [[1], ""], [[5, 6], "row"]]);
assert.deepStrictEqual(cells(axes.slice(0, 2), rows), [[[3], ""], [[2, 4, 5], "point"], [[1], ""], [[6], "row"]]);

// Growing the axis past the first matching value should not re-read that row for every empty slot.
function reads(length) {
  let count = 0;
  const row = { id: 1, at: { get n() { count++; return 0; }, s: 0 } };
  cells([{ key: "n", values: Array.from({ length }, (_, i) => i) }, { key: "s", values: [0, 1] }], [row]);
  return count;
}
assert.strictEqual(reads(64), reads(2));
