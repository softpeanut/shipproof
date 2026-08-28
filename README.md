# ShipProof

ShipProof turns acceptance criteria into a compact release evidence pack. A team can define observable outcomes, record pass/fail evidence, see whether a release is actually ready, and export the decision as Markdown.

The project was built for the Kane CLI Online Hackathon. Its verification loop treats Kane's stable `run_end` NDJSON event as machine-readable feedback for the coding agent instead of presenting browser automation as a screenshot-only demo.

## Run locally

Requirements: Node.js 20 or newer.

```bash
npm start
```

Open `http://127.0.0.1:4173`.

No package installation, database, account, API key, or network service is required for the app itself.

## Demo

- [Live app](https://softpeanut.github.io/shipproof/)
- [28-second demo video](https://softpeanut.github.io/shipproof/shipproof-demo.mp4)
- [Presentation slides](https://softpeanut.github.io/shipproof/demo.html)

The video is reproducible from viewport captures with `scripts/make-demo-video.swift`. It shows
the local application and verification architecture without claiming that an unauthenticated Kane
run passed.

## Primary flow

1. Name a release.
2. Add at least three observable acceptance criteria, or load the example.
3. Cycle each criterion through unverified, passed, and failed states.
4. Review evidence coverage and the computed ship/no-ship decision.
5. Export a Markdown proof pack.

The app intentionally allows exporting a blocked release: hiding negative evidence would make the artifact less trustworthy. `Ready to ship` is shown only when at least three criteria exist and all pass.

## Test

```bash
npm test
```

The unit suite covers state transitions, the release-readiness invariant, and preservation of a blocking decision in the exported proof pack.

## Verify with Kane CLI

Install Kane CLI using the organizer's documented method, start ShipProof in one terminal, then run:

```bash
npm run verify
```

The script executes [`verification/primary-flow_test.md`](verification/primary-flow_test.md), saves Kane's raw NDJSON under `artifacts/kane/`, finds the stable `run_end` event, and writes one of two feedback contracts:

- Passing run: preserve the verified behavior.
- Failing run: diagnose and repair the observable failure, keep the verification flow unchanged, run unit tests, and rerun Kane.

This closes the loop at an explicit seam that any coding agent can consume. Kane decides whether the user-visible contract passed; the agent does not get to weaken the contract to make itself green.

`verify-with-kane.sh` deliberately captures Kane's terminal result even when the test fails. This ensures a red run still becomes actionable agent feedback instead of disappearing because a shell pipeline exited early.

## Architecture

- `public/`: dependency-free web application and domain model
- `server.mjs`: small static server with path containment and no-store responses
- `verification/`: plain-English Kane acceptance flow
- `scripts/verify-with-kane.sh`: evidence capture
- `scripts/write-agent-feedback.mjs`: stable result parsing and agent feedback generation
- `test/`: Node's built-in test runner

## Privacy

All release data stays in the current browser tab. ShipProof sends nothing to a backend and includes no analytics.

## Optional offline kit

The completed [Release Proof Kit](https://shopstr.market/listing/naddr1qvzqqqrkcgpzqul3a9tjj4q5kh55hww8h9dnhn3cddnmnhyun5gg48x0w0qyvtd9qy28wumn8ghj7un9d3shjtnyv9kh2uewd9hszrthwden5te0dehhxtnvdakqqfmjv4kx2ctnv5khqun0danz66mfwskk7enxd35kuefdvdkxjtt5v4khqmrpw3jhxha73kd)
is a separate, one-time licensed ZIP with an offline Node.js CLI, documentary JSON Schema,
passing and blocked examples, five Markdown templates, and a checksum manifest. Personal is 15,000
sats for one user; Team is 100,000 sats for up to 10 named users in one legal organization. It is
not a deployment service, security audit, compliance certification, or release guarantee.

## Technical writing

- [Building a Release Proof Loop with Kane CLI and Node.js](articles/01-release-proof-loop.md)
- [AI Coding Agents Do Not Need More Confidence. They Need Proof Contracts.](articles/02-confidence-is-not-evidence.md)
- [Parsing NDJSON Without Losing the Failure You Need to Debug](articles/03-ndjson-failure-evidence.md)

## License

MIT
