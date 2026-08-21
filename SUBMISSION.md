# Kane CLI Online Hackathon submission

## Project

ShipProof — Evidence before confidence

## One-paragraph submission

ShipProof is a local-first release-evidence workspace for developers and reviewers who need to distinguish “the agent says it is done” from observable proof. Codex built the app from a fresh repository during the event; a user turns a release goal into at least three acceptance contracts, records pass/fail evidence, receives a computed ship/no-ship decision, and exports a portable Markdown proof pack. Kane CLI exercises the meaningful end-to-end flow rather than a decorative smoke check: it loads a realistic release, changes all three evidence states, and proves the 100% ready-to-ship decision and export gate. The verification shell preserves Kane's stable machine result even on failure, converts a green run into a behavior-preservation contract or a red run into an explicit Codex repair request, and refuses to weaken the acceptance flow—closing the loop between agent output, browser evidence, and the next agent action.

## Links

- Live app: https://softpeanut.github.io/shipproof/
- Source: https://github.com/softpeanut/shipproof
- Primary Kane contract: https://github.com/softpeanut/shipproof/blob/main/verification/primary-flow_test.md
- Demo video: https://softpeanut.github.io/shipproof/shipproof-demo.mp4
- Presentation slides: https://softpeanut.github.io/shipproof/demo.html

## Eligibility and deadline status

- Submission deadline: **2026-08-22 03:29 KST** (21 August, 11:59 PM IST).
- Cash prizes: $3,000 / $2,000 / $1,000 for the top three; selection is competitive and counts as zero revenue until awarded and withdrawable.
- TestMu AI was not available before submission and was reported truthfully as `No`; authenticated Kane evidence may still be added to the repository after explicit login approval.
- Luma registration was confirmed on 2026-08-21. The supplied LinkedIn URL, company, job title, and GitHub username were matched to public/current evidence rather than invented.
- The final demo field requested an unlisted YouTube or Drive URL. The directly playable public MP4 was accepted by the form and submitted without representing it as a YouTube or Drive asset.
- SurveyMonkey confirmed the final submission at 2026-08-21 17:34 KST with `RespondentPageRedirect` and “Thank you for submitting your responses!”

## Three-minute demo outline

### 0:00–0:25 — The problem

Show the empty workspace. Explain that “done” is an assertion and release evidence should be portable and reviewable.

### 0:25–1:05 — The product

Load the example. Cycle one criterion to failed to show that evidence coverage and release readiness are separate. Cycle it back, mark all three passed, and show the `Ready to ship` decision and enabled export.

### 1:05–1:35 — The artifact

Export the proof pack and show the acceptance evidence, timestamp, decision, and Kane provenance.

### 1:35–2:25 — Kane and the closed loop

Show `verification/primary-flow_test.md`, then run `npm run verify`. Show Kane exercising the app and the green result written under `artifacts/kane/`. Show the generated agent feedback contract.

### 2:25–2:50 — Why the loop is trustworthy

Show the two feedback tests. Explain that a failed Kane run remains available to the agent and exits red; the agent is told to fix the product and is explicitly forbidden from weakening the verification flow.

### 2:50–3:00 — Close

Return to the ready screen: “Confidence is a claim. Proof is a file.”

## Verification checklist

- [x] Fresh public repository initialized during the event
- [x] Working web app with an end-to-end primary flow
- [x] Live URL and one-command local run
- [x] Kane TestMD acceptance contract
- [x] Machine-result-to-agent feedback seam
- [x] Unit tests for readiness and green/red feedback behavior
- [ ] Authenticated Kane run and committed result evidence
- [x] Reproducible demo video asset
- [ ] Accepted unlisted YouTube or Drive demo URL
- [x] Luma event registration
- [x] Final SurveyMonkey submission
