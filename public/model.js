export const states = ["unverified", "passed", "failed"];

export function nextState(current) {
  const index = states.indexOf(current);
  return states[(index + 1) % states.length];
}

export function summarize(criteria) {
  const total = criteria.length;
  const passed = criteria.filter((item) => item.state === "passed").length;
  const failed = criteria.filter((item) => item.state === "failed").length;
  const coverage = total === 0 ? 0 : Math.round(((passed + failed) / total) * 100);
  return { total, passed, failed, coverage, ready: total >= 3 && failed === 0 && passed === total };
}

export function makeProofPack(releaseName, criteria, verifiedAt = new Date()) {
  const name = releaseName.trim() || "Untitled release";
  const summary = summarize(criteria);
  const rows = criteria.map((item, index) => `${index + 1}. [${item.state === "passed" ? "x" : " "}] ${item.text} — ${item.state.toUpperCase()}`);
  return [
    `# ${name} — ShipProof`,
    "",
    `Generated: ${verifiedAt.toISOString()}`,
    `Decision: ${summary.ready ? "READY TO SHIP" : "DO NOT SHIP"}`,
    `Evidence coverage: ${summary.coverage}%`,
    "",
    "## Acceptance evidence",
    "",
    ...rows,
    "",
    "## Verification provenance",
    "",
    "The UI flow was exercised by Kane CLI. Machine-readable run evidence is stored under `artifacts/kane/`.",
    ""
  ].join("\n");
}
