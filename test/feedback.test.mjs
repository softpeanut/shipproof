import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const script = new URL("../scripts/write-agent-feedback.mjs", import.meta.url);

function runFeedback(status) {
  const directory = mkdtempSync(join(tmpdir(), "shipproof-"));
  const input = join(directory, "run.ndjson");
  const output = join(directory, "feedback.md");
  writeFileSync(input, [
    JSON.stringify({ step: 1, status, remark: "Observed primary flow" }),
    JSON.stringify({ type: "run_end", status, summary: "Primary flow result" })
  ].join("\n"));
  const result = spawnSync(process.execPath, [script.pathname, input, output]);
  return { result, feedback: readFileSync(output, "utf8") };
}

test("a passing Kane result produces a preservation contract", () => {
  const { result, feedback } = runFeedback("passed");
  assert.equal(result.status, 0);
  assert.match(feedback, /verified the primary flow/i);
});

test("a failed Kane result produces a repair contract and red exit", () => {
  const { result, feedback } = runFeedback("failed");
  assert.equal(result.status, 1);
  assert.match(feedback, /Do not weaken the flow/);
});
