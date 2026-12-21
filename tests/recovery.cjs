const { readFileSync } = require("node:fs");
const vm = require("node:vm");
const test = require("node:test");
const assert = require("node:assert/strict");
const ctx = {};
vm.runInNewContext(
  readFileSync("src/opendeltoryx_audit/web/recovery.js", "utf8"),
  ctx,
);
const estimate = (values) =>
  ctx.recoveryEstimate({
    sent: 500,
    checked: 100,
    rate: 1,
    minutes: 45,
    hourly: 40,
    days: 20,
    ...values,
  });
test("Only unchecked quotes requiring rework contribute to labour cost", () => {
  const r = estimate({});
  assert.equal(r.incidents, 80);
  assert.equal(r.hours, 60);
  assert.equal(r.cost, 2400);
  assert.equal(estimate({ checked: 300 }).cost, 1200);
  assert.equal(estimate({ rate: 0.5 }).cost, 1200);
});
test("Exposure cannot go below zero", () => {
  for (const values of [
    { sent: 0 },
    { checked: 600 },
    { rate: 0 },
    { days: 0 },
    { minutes: 0 },
    { hourly: 0 },
  ])
    assert.equal(estimate(values).cost, 0);
});
