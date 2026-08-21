# Building a Release Proof Loop with Kane CLI and Node.js

AI coding agents are fast at producing changes, but a generated patch and a verified user outcome are different artifacts. This tutorial builds a small release-proof loop that keeps those artifacts separate: the application defines what “ready” means, Kane CLI exercises the browser flow, and a Node.js adapter turns the machine result into the next instruction for the coding agent.

The complete example is available in [ShipProof](https://github.com/softpeanut/shipproof). It uses only Node.js for the application; Kane CLI is the browser verification layer.

## 1. Model readiness as a domain rule

Start with a pure function. A release is ready only when it has enough evidence, every check has been exercised, and none failed.

```js
export function summarize(criteria) {
  const total = criteria.length;
  const passed = criteria.filter((item) => item.state === "passed").length;
  const failed = criteria.filter((item) => item.state === "failed").length;
  const coverage = total === 0
    ? 0
    : Math.round(((passed + failed) / total) * 100);

  return {
    total,
    passed,
    failed,
    coverage,
    ready: total >= 3 && failed === 0 && passed === total
  };
}
```

This rule makes an important distinction: coverage is not success. Three exercised checks with one failure have 100 percent evidence coverage, but the release is still blocked. If a dashboard merges those ideas into one green progress bar, it can accidentally reward testing activity instead of product correctness.

Test the invariant without a browser:

```js
import test from "node:test";
import assert from "node:assert/strict";
import { summarize } from "../public/model.js";

test("three passing criteria are required", () => {
  assert.equal(summarize([
    { state: "passed" },
    { state: "passed" }
  ]).ready, false);

  assert.equal(summarize([
    { state: "passed" },
    { state: "passed" },
    { state: "passed" }
  ]).ready, true);
});
```

Pure tests protect the decision rule. They do not prove that a user can operate the interface, which is the next layer.

## 2. Write an observable browser contract

Kane TestMD stores browser tests as readable Markdown. The important design choice is to describe outcomes rather than implementation details such as selectors.

```markdown
---
mode: testing
headless: true
max_steps: 20
url: http://127.0.0.1:4173
---

# ShipProof primary release flow

## Open the app
Verify the page title contains "ShipProof" and the release workspace is visible.

## Load a realistic release
Click "Load example" and verify exactly three acceptance criterion cards appear.

## Record verification evidence
Click each of the three circular "Change verification state" buttons once.

## Confirm the release decision
Verify "Ready to ship" is visible, "100%" is visible, and the
"Export proof pack" button is enabled.
```

The flow proves more than page availability. It crosses the main state transition and checks the resulting business decision. If the UI renders but fails to recompute readiness, the run should be red.

Run the app and the verification in separate terminals:

```bash
npm start
npm run verify
```

## 3. Preserve the result even when Kane fails

A common shell mistake prevents closed-loop repair. With `set -euo pipefail`, this pipeline exits immediately when Kane reports a failed test:

```bash
kane-cli testmd run verification/primary-flow_test.md --agent | tee run.ndjson
node scripts/write-agent-feedback.mjs run.ndjson
```

That behavior is correct for CI but wrong for feedback generation: the failed result is exactly what the agent needs to read. Temporarily capture both exit codes instead.

```bash
set +e
kane-cli testmd run "$FLOW_FILE" --agent | tee "$RESULT_FILE"
KANE_EXIT="${PIPESTATUS[0]}"
node scripts/write-agent-feedback.mjs "$RESULT_FILE" "$FEEDBACK_FILE"
FEEDBACK_EXIT="$?"
set -e

if (( KANE_EXIT > 1 )); then
  exit "$KANE_EXIT"
fi
exit "$FEEDBACK_EXIT"
```

This preserves three useful meanings:

- Exit 0: the product contract passed.
- Exit 1: the product contract failed and feedback was written.
- Exit 2 or higher: authentication, configuration, or infrastructure failed.

Treating an infrastructure error as a product failure would send the coding agent toward the wrong code.

## 4. Convert the stable terminal event into an agent contract

Kane emits newline-delimited JSON. Parse each line independently, ignore malformed non-JSON output, and build automation only on the final `run_end` event.

```js
const events = readFileSync(resultPath, "utf8")
  .split("\n")
  .filter(Boolean)
  .flatMap((line) => {
    try {
      return [JSON.parse(line)];
    } catch {
      return [];
    }
  });

const result = events.findLast((event) => event.type === "run_end");
if (!result) {
  throw new Error("Kane output did not contain a stable terminal event");
}
```

For a passing run, tell the agent to preserve the verified behavior. For a failed run, give it the observed result and an explicit constraint: fix the product, run unit tests, rerun Kane, and do not weaken the browser flow.

That final constraint matters. An unconstrained agent can make its own evaluation green by deleting the difficult assertion. A proof loop is trustworthy only when the implementation may change but the acceptance contract remains independently reviewable.

## 5. Keep both layers in CI

Run the pure unit suite before publishing the static application. Run Kane against a started instance in a separate browser-verification job when credentials are available. The layers answer different questions:

- Unit tests: Is the readiness rule internally correct?
- Kane: Can a user actually produce the evidence and reach the correct decision?

The result is not autonomous software in the science-fiction sense. It is a small, explicit control loop with clean seams. That modest architecture is useful because every claim has an artifact: source code, an acceptance contract, raw browser evidence, and the next repair instruction.

