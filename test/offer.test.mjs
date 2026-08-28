import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
const bundleCard = readFileSync(new URL("../public/offline-ops-bundle-card.svg", import.meta.url), "utf8");

test("offers only the completed bounded release-proof kit", () => {
  for (const document of [page, readme]) {
    assert.match(document, /Release Proof Kit/);
    assert.match(document, /15,000/);
    assert.match(document, /100,000/);
    assert.match(document, /up to 10 named users/);
    assert.match(document, /shopstr\.market\/listing\/naddr1/);
    assert.match(document, /not (?:a )?(?:deployment service, )?security audit, compliance certification, or release guarantee/i);
  }
  assert.match(page, /dependency-free Node\.js CLI/);
  assert.match(page, /refuses a ship decision unless every required check passes/);
  assert.doesNotMatch(page, /guaranteed release|certified secure|buy now|instant delivery/i);
});

test("the kit offer does not request personal or private project data", () => {
  assert.match(page, /no account, API key, backend, or subscription/);
  assert.doesNotMatch(page, /real name|email address|phone|private repository|upload your/iu);
});

test("bundle card is a bounded local-tool asset without identity metadata", () => {
  assert.match(bundleCard, /Offline Builder and Seller Ops Bundle/);
  assert.match(bundleCard, /No upload · no subscription · no AI calls/);
  assert.doesNotMatch(bundleCard, /gimbeom|naver\.com|\/Users\/|<metadata/iu);
});
