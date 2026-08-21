# AI Coding Agents Do Not Need More Confidence. They Need Proof Contracts.

Software teams have spent years teaching machines to sound certain. Coding agents now explain patches fluently, summarize test results, and produce polished completion reports. The uncomfortable problem is that fluency improves the presentation of a claim, not the quality of its evidence.

When an agent says a feature is complete, what has actually happened? Sometimes it read the code and inferred the behavior. Sometimes it ran a narrow test. Sometimes a command failed outside the visible output window. Sometimes the generated implementation satisfies the current test suite because the suite never covered the user journey. The completion message can look identical in all four cases.

The answer is not a longer completion message. It is a proof contract that exists outside the agent's narrative.

## A proof contract is an observable agreement

An acceptance criterion such as “the checkout works” is too soft. It leaves every important decision to the implementer: which user, which payment state, which outcome, and what evidence counts. A proof contract turns that sentence into observable conditions:

1. A user can add an available item to the cart.
2. A valid test payment reaches a confirmation page.
3. Repeating the final request does not create a second order.
4. The order identifier shown to the user exists in the system of record.

These conditions remain readable by a product owner, executable by a browser agent, and difficult to satisfy accidentally with a unit test that never leaves one module.

The contract also establishes a useful power boundary. The coding agent may modify the implementation, but it should not silently modify the standard by which its work is judged. If a failing agent can delete an assertion and rerun the suite, “self-healing” becomes self-exoneration.

## Coverage and correctness must remain separate

Dashboards often compress evidence into one percentage. That is visually convenient and semantically dangerous.

Imagine a release with three criteria. All three have been tested, two passed, and one failed. The evidence coverage is 100 percent. The release readiness is false. Showing only 100 percent creates a green halo around a blocked release.

This distinction influenced ShipProof's domain model. It calculates coverage from exercised checks, but it grants `ready` only when at least three checks exist and every one passes. Negative evidence is not missing work; it is valuable information that must survive export.

That is why a blocked proof pack should still be exportable. Preventing export until everything is green encourages teams to hide the most useful artifact: the exact reason not to ship.

## Browser evidence belongs near the user boundary

Unit tests are excellent at proving local rules. Integration tests prove collaboration between modules. Neither automatically proves that a user can load a page, operate the controls, and receive the intended result.

A browser verifier such as Kane CLI can exercise that boundary in plain language. The best browser contract does not merely assert that the home page returns HTTP 200. It crosses the primary state transition and observes the business result.

For a release-evidence tool, a meaningful flow loads realistic acceptance criteria, marks their states, and confirms that the final decision and export gate change correctly. The browser run is not decoration added after implementation. It is an independent witness to the interaction the product claims to support.

## Failed verification is an input, not an embarrassment

Many automation pipelines are optimized to stop on the first error. That is appropriate when the only consumer is a CI status badge. It is incomplete when a coding agent is supposed to repair the failure.

A closed loop needs to preserve the failed terminal result, classify infrastructure errors separately, and feed the observable failure back to the agent. The repair instruction should include three constraints:

- Diagnose the product behavior, not merely the test process.
- Make the smallest complete fix and run lower-level tests.
- Keep the acceptance contract unchanged, then rerun it.

This does not guarantee a correct repair. It does something more practical: it makes the next action traceable. A reviewer can inspect what Kane observed, what the agent was asked to change, and whether the same contract later passed.

## Evidence should be portable

Verification trapped inside a proprietary dashboard is better than no verification, but it is harder to review alongside a pull request or retain after a tool migration. A small Markdown proof pack can carry:

- The release name and decision
- The exact acceptance criteria
- Pass, fail, or unverified state for each criterion
- Generation time
- Links or paths to raw browser evidence

Markdown is not sophisticated, and that is a feature. It works in repositories, issue trackers, document systems, and code review. It can be diffed. It can be signed. It does not require a stakeholder to learn the automation vendor's interface before asking why a release was approved.

## The goal is not to remove trust

No finite suite proves the absence of bugs. Browser agents can misunderstand a page. Test environments can diverge from production. A malicious implementation can sometimes game a known check.

Proof contracts do not eliminate judgment; they improve its inputs. They turn “the agent seems confident” into a narrower statement: “these named outcomes were observed under these conditions, and here is the artifact.” That is the right level of humility for agentic software development.

The next generation of coding tools will certainly become more capable. The teams that benefit most will not be those that ask agents to sound even more certain. They will be those that design clean, independent seams between implementation, observation, and decision.

Confidence is a claim. Proof is a file.

