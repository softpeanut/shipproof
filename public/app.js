import { makeProofPack, nextState, summarize } from "./model.js";

const elements = {
  add: document.querySelector("#add-criterion"),
  criterion: document.querySelector("#criterion"),
  criteria: document.querySelector("#criteria"),
  empty: document.querySelector("#empty-state"),
  error: document.querySelector("#input-error"),
  export: document.querySelector("#export"),
  exportNote: document.querySelector("#export-note"),
  failCount: document.querySelector("#fail-count"),
  loadExample: document.querySelector("#load-example"),
  meter: document.querySelector("#meter-fill"),
  passCount: document.querySelector("#pass-count"),
  readiness: document.querySelector("#readiness"),
  releaseName: document.querySelector("#release-name"),
  score: document.querySelector("#score"),
  template: document.querySelector("#criterion-template"),
  totalCount: document.querySelector("#total-count")
};

let nextId = 1;
let criteria = [];

function render() {
  elements.criteria.replaceChildren();
  for (const item of criteria) {
    const card = elements.template.content.firstElementChild.cloneNode(true);
    card.dataset.state = item.state;
    card.querySelector("p").textContent = item.text;
    card.querySelector("small").textContent = item.state.toUpperCase();
    card.querySelector(".state-button").addEventListener("click", () => {
      item.state = nextState(item.state);
      render();
    });
    card.querySelector(".remove").addEventListener("click", () => {
      criteria = criteria.filter((candidate) => candidate.id !== item.id);
      render();
    });
    elements.criteria.append(card);
  }

  const summary = summarize(criteria);
  elements.empty.hidden = summary.total > 0;
  if (!elements.empty.hidden) elements.empty.querySelector("span").textContent = `${summary.total}/3`;
  elements.totalCount.textContent = summary.total;
  elements.passCount.textContent = summary.passed;
  elements.failCount.textContent = summary.failed;
  elements.score.textContent = `${summary.coverage}%`;
  elements.meter.style.width = `${summary.coverage}%`;
  elements.readiness.textContent = summary.ready ? "Ready to ship" : "Not ready";
  elements.readiness.dataset.ready = String(summary.ready);
  elements.export.disabled = summary.total < 3;
  elements.exportNote.textContent = summary.total < 3
    ? `${3 - summary.total} more check${3 - summary.total === 1 ? "" : "s"} required before export.`
    : summary.ready
      ? "All acceptance evidence is green."
      : "Exportable, but unresolved evidence will block the release.";
}

function addCriterion(text = elements.criterion.value) {
  const clean = text.trim();
  if (clean.length < 8) {
    elements.error.textContent = "Describe an observable outcome in at least 8 characters.";
    return;
  }
  if (criteria.some((item) => item.text.toLowerCase() === clean.toLowerCase())) {
    elements.error.textContent = "That check already exists.";
    return;
  }
  criteria.push({ id: nextId++, text: clean, state: "unverified" });
  elements.criterion.value = "";
  elements.error.textContent = "";
  render();
}

elements.add.addEventListener("click", () => addCriterion());
elements.criterion.addEventListener("keydown", (event) => {
  if (event.key === "Enter") addCriterion();
});
elements.loadExample.addEventListener("click", () => {
  elements.releaseName.value = "Account recovery v2";
  criteria = [
    { id: nextId++, text: "A user can request a recovery link with a valid email", state: "unverified" },
    { id: nextId++, text: "The confirmation does not reveal whether an account exists", state: "unverified" },
    { id: nextId++, text: "A reused recovery link is rejected with a clear message", state: "unverified" }
  ];
  render();
});
elements.export.addEventListener("click", () => {
  const content = makeProofPack(elements.releaseName.value, criteria);
  const blob = new Blob([content], { type: "text/markdown" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${(elements.releaseName.value.trim() || "release").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-proof.md`;
  link.click();
  URL.revokeObjectURL(link.href);
  elements.exportNote.textContent = "Proof pack exported.";
});

render();
