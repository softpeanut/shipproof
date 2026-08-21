import test from "node:test";
import assert from "node:assert/strict";
import { makeProofPack, nextState, summarize } from "../public/model.js";

test("verification states cycle deterministically", () => {
  assert.equal(nextState("unverified"), "passed");
  assert.equal(nextState("passed"), "failed");
  assert.equal(nextState("failed"), "unverified");
});

test("a release is ready only with three or more passing criteria", () => {
  assert.equal(summarize([{ state: "passed" }, { state: "passed" }]).ready, false);
  assert.equal(summarize([{ state: "passed" }, { state: "passed" }, { state: "passed" }]).ready, true);
  assert.equal(summarize([{ state: "passed" }, { state: "passed" }, { state: "failed" }]).ready, false);
});

test("proof pack preserves the blocking decision", () => {
  const result = makeProofPack("Checkout", [
    { text: "A valid card succeeds", state: "passed" },
    { text: "A declined card is explained", state: "failed" },
    { text: "A duplicate charge is prevented", state: "passed" }
  ], new Date("2026-08-21T00:00:00.000Z"));
  assert.match(result, /Decision: DO NOT SHIP/);
  assert.match(result, /A declined card is explained — FAILED/);
});
