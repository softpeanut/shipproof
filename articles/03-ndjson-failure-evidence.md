# Parsing NDJSON Without Losing the Failure You Need to Debug

Command-line agents often stream newline-delimited JSON (NDJSON): one JSON object per progress event, followed by a stable terminal event. The format is friendly to pipes and live interfaces, but a naïve shell wrapper can discard the most valuable result—the final record from a failed run.

This tutorial builds a small Node.js adapter around Kane CLI output. The same techniques apply to linters, test runners, deployment tools, and any process that combines streaming progress with a machine-readable conclusion.

## Why NDJSON instead of one JSON document?

A long browser run should report progress before it finishes. One JSON array cannot be parsed until the closing bracket arrives, while NDJSON lets a consumer process each complete line immediately:

```json
{"step":1,"status":"passed","remark":"Opened the app"}
{"step":2,"status":"passed","remark":"Loaded example data"}
{"type":"run_end","status":"passed","summary":"Primary flow completed"}
```

The tradeoff is that stdout may also contain blank lines or unexpected text from wrappers. A robust reader must treat lines independently.

## Capture the stream and the original exit code

`tee` is useful because it shows live output while saving the evidence:

```bash
kane-cli testmd run verification/primary-flow_test.md --agent \
  | tee artifacts/kane/run.ndjson
```

With `set -o pipefail`, the pipeline returns a failure when Kane fails. That is desirable. With `set -e`, however, the shell exits immediately and never runs the parser.

Temporarily disable automatic exit and save Kane's status from Bash's `PIPESTATUS` array:

```bash
set +e
kane-cli testmd run "$FLOW_FILE" --agent | tee "$RESULT_FILE"
KANE_EXIT="${PIPESTATUS[0]}"
set -e
```

Reading `$?` here would return the pipeline status, not necessarily the individual status you want. `PIPESTATUS[0]` names the first command directly.

Do not flatten all nonzero statuses into “the product failed.” A browser assertion failure and an authentication error require different owners. ShipProof preserves Kane exit codes above 1 as infrastructure errors and uses exit 1 for a verified red product flow.

## Parse lines defensively

The adapter needs two paths: the saved NDJSON input and the Markdown feedback output.

```js
import { readFileSync, writeFileSync } from "node:fs";

const [resultPath, feedbackPath] = process.argv.slice(2);
if (!resultPath || !feedbackPath) {
  throw new Error("result and feedback paths are required");
}
```

Split on newlines, remove empty lines, and attempt to parse each record. `flatMap` provides a compact way to omit malformed lines without substituting fake data:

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
```

Silently ignoring malformed lines is appropriate only because the terminal event is validated next. If the contract instead required every event for billing or auditing, malformed input should fail the whole operation.

## Depend on the stable terminal event

Progress fields may evolve as a CLI improves. The automation seam should use the event the tool documents as stable:

```js
const result = events.findLast((event) => event.type === "run_end");

if (!result) {
  throw new Error("Kane output did not contain a stable run_end event");
}
```

Searching from the end also handles a concatenated or retried stream more safely than `find`, which would return the oldest terminal result.

Now classify the result:

```js
const passed = result.status === "passed";
```

Avoid guessing from human-readable summaries such as “completed with warnings.” Machine status fields exist to prevent linguistic ambiguity.

## Generate different contracts for green and red runs

A green result should not ask the agent to rewrite working behavior:

```js
const details = JSON.stringify(result, null, 2);

const feedback = passed
  ? `# Agent feedback

Kane verified the primary flow. Preserve the behavior below in future edits.

\`\`\`json
${details}
\`\`\`
`
  : `# Agent repair request

Kane rejected the primary flow. Diagnose the observable failure, make the
smallest complete product fix, run unit tests, then rerun the browser flow.
Do not weaken the flow.

\`\`\`json
${details}
\`\`\`
`;
```

Write the artifact and return red when appropriate:

```js
writeFileSync(feedbackPath, feedback);
if (!passed) process.exitCode = 1;
```

Using `process.exitCode` allows pending output to flush naturally, unlike an immediate `process.exit(1)`.

## Test the adapter with fixtures

The parser is part of the release control plane, so test both branches without spending browser credits. Create a temporary NDJSON file, run the adapter as a subprocess, and inspect its status and output.

```js
test("failed Kane result produces a repair contract", () => {
  const { result, feedback } = runFeedback("failed");
  assert.equal(result.status, 1);
  assert.match(feedback, /Do not weaken the flow/);
});
```

A companion green test should assert exit 0 and a preservation message. These tests do not prove the browser flow, but they prove that evidence routing behaves correctly after the browser process ends.

## Keep raw and derived artifacts

The NDJSON file is primary evidence. The Markdown instruction is a derived view for the next agent. Keep both during a run, but be deliberate about repository retention:

- Commit human-readable test definitions and stable result reports.
- Store large screenshots and videos as CI or release artifacts.
- Ignore local credentials, session directories, and unredacted secrets.
- Apply a retention policy to raw runs if they can contain user data.

The implementation is only a few dozen lines, but it fixes a common failure in agent loops: stopping correctly while losing the information required to recover. A useful pipeline must do both—return red to its caller and preserve the red result for the next decision.

