import { readFileSync, writeFileSync } from "node:fs";

const [resultPath, feedbackPath] = process.argv.slice(2);
if (!resultPath || !feedbackPath) throw new Error("result and feedback paths are required");

const events = readFileSync(resultPath, "utf8")
  .split("\n")
  .filter(Boolean)
  .flatMap((line) => {
    try { return [JSON.parse(line)]; } catch { return []; }
  });
const result = events.findLast((event) => event.type === "run_end");
if (!result) throw new Error("Kane output did not contain a stable run_end event");

const passed = result.status === "passed" || result.passed === true || result.success === true;
const details = JSON.stringify(result, null, 2);
const feedback = passed
  ? `# Agent feedback\n\nKane verified the primary flow. Preserve the behavior below in future edits.\n\n\`\`\`json\n${details}\n\`\`\`\n`
  : `# Agent repair request\n\nKane rejected the primary flow. Diagnose the observable failure, make the smallest complete product fix, run unit tests, then rerun \`npm run verify\`. Do not weaken the flow.\n\n\`\`\`json\n${details}\n\`\`\`\n`;
writeFileSync(feedbackPath, feedback);
if (!passed) process.exitCode = 1;
