# SunsetGate

A migration-readiness gate for API providers retiring a legacy endpoint. It answers which registered SDK releases have source-level migration proof and what blocks retirement. It never shuts down an endpoint.

**StudioNet acceptance passed:** A READY → legacy B BLOCKED → docs-only B INSUFFICIENT EVIDENCE → fixed B READY and gate CLEARED → a new policy revision with zero inherited approvals. These are actual finalized contract transactions using clearly labeled public synthetic fixtures, not hardcoded dashboard results. Revision 1 retains the cleared gate; current revision 2 starts blocked. See [VERIFICATION.md](VERIFICATION.md) for transaction IDs, additional negative tests, earlier failed attempts, and remaining limits. [Open the public dashboard](https://cody92929.github.io/SunsetGate/).

## Run the dashboard

Requires Node 22+ and Python 3.12+. Node 24 was used here.

```sh
npm ci
npm run use:deployment
npm run dev
```

Open localhost on port 3000. For an external development preview, allow only that preview hostname in `server.allowedHosts`. `npm run use:deployment` takes the public contract address from `evidence/deployment.json`; it does not load results. The browser reads `get_state` with `TransactionHashVariant.LATEST_FINAL` directly from the official StudioNet RPC. There is no fallback to cached or hardcoded verdicts. If StudioNet resets, reads fail visibly until you configure a valid new deployment.

Public viewing needs no wallet. Expand an SDK to inspect its immutable commit, covered flows, expected/observed SHA-256 hashes, source URLs, evidence failures, and exact cited excerpts when available. Use Evidence ledger for all release history and Policy history to switch revisions. SDK filters and search apply to the actual state.

Connect an injected Ethereum-compatible wallet only for writes. A provider wallet can publish/edit policies, registered maintainer wallets can submit releases, and any wallet can request evaluation. Network changes/addition use StudioNet chain ID 61999 only. Wallet transactions stay pending until finalization; finalized execution errors are failures. Submitted transaction IDs persist in this browser's local storage so a reload resumes polling without duplicate submission. A development-time simulation estimates fees for each write; this slice does not claim a measured production fee profile.

## Verify locally

```sh
npm test
npm run build
# With the dev server running and Chromium installed:
npm run test:ui
# Override the Linux Chromium binary if necessary:
CHROMIUM_PATH=/path/to/chromium npm run test:ui
```

- 30 Python tests execute the actual contract source through an explicitly mocked host. Every validator re-fetch and AI call is exercised with controlled responses; these tests are not GenVM execution or real model consensus.
- 8 JavaScript tests verify pending/finalized/failed transaction classification and gate aggregation.
- Headless Playwright uses live StudioNet reads, without RPC mocks, at 1440, 768, 390, 360 and 320 pixels. It checks wallet-free viewing, evidence links, source failures, navigation, search/filters, maintainer dialog, missing-wallet feedback, no page errors, and no horizontal overflow.

An additional official Direct Mode smoke test is retained under `tests/direct_smoke.py`. **It currently fails** in `genlayer-test 0.30.2` while loading the contract's pinned SDK: `genlayer.py.calldata.DecodingError: unexpected end of memory` before constructing the contract. It is deliberately separate from the passing default suite. Reproduce with:

```sh
python -m venv .venv
.venv/bin/pip install -r requirements-dev.txt
npm run test:direct
```

Do not interpret that test as passing. The same exact contract source was successfully deployed and invoked on hosted StudioNet; the source hash comparison is recorded in `evidence/code-verification.json`.

## Contract and policy

The architecture, data model, roles, transition rules and acceptance criteria are in [PLAN.md](PLAN.md). Contract source: `contracts/sunset_gate.py`.

| Method | Authority | Behavior |
| --- | --- | --- |
| `publish_policy(policy_json)` | Deploying provider | Creates the next revision with no inherited releases or approvals. |
| `edit_policy(revision, policy_json)` | Provider | Replaces configuration only before its first submission. |
| `submit_release(revision, sdk_id, version, commit, hashes_json)` | Registered maintainer | Requires current revision, unique version/commit and all covered source hashes; locks policy and makes the release the SDK's latest candidate. |
| `evaluate(release_id)` | Anyone | Independently verifies public pinned evidence; stores one immutable verdict. A new pinned release is required for another attempt. |
| `get_state()` / `get_dashboard(revision)` | Public | Returns serialized actual contract state / gate aggregation. Effective gate decisions must use `LATEST_FINAL`. |

Policy schema is shown in `fixtures/policy.template.json` and the dashboard's policy format editor. `fixture: true` labels controlled data. A policy pins:

- distinct legacy and replacement endpoint identifiers;
- public API spec and migration guide (`repo`, full Git `commit`, `path`, raw-byte `sha256`);
- explicit criterion IDs and text;
- required SDK IDs, maintainer wallet addresses, repository, baseline commit, and required executable source paths with flow descriptions and baseline hashes.

Real SDK evidence uses only `https://raw.githubusercontent.com/<owner>/<repo>/<40-hex-commit>/<path>`. Explicitly marked controlled-fixture policies can additionally pin stateless `https://httpbingo.org/base64/<proof>` URLs in a `fixture_catalog`; each fetched proof must verify Git commit→tree→covered path→blob, then raw-file SHA-256. No repository is published, and this transport cannot be used by non-fixture policies. URLs are constructed from validated fields; arbitrary URLs, credentials, query strings, branches and traversal paths cannot be submitted. Source files are limited to 48,000 bytes each, 1–4 per SDK; a policy has 1–6 SDKs and 1–6 criteria. This bounded slice allows 20 revisions and 60 total releases. JSON storage is simple rather than optimized for large registries.

A release supplies its version, full commit, and a hash for every provider-required source file. The contract fetches baseline and head files itself and derives the changes. For controlled stateless fixtures, each response is decoded only after verifying the commit/tree/blob graph and then the expected SHA-256; this is independent of any release-note claim. An unchanged covered source set is insufficient, even with updated docs or a green badge. A legacy endpoint literal anywhere in a covered head file conservatively blocks the release, including comments or dead code. Semantic review then checks criteria and flow call sites against the pinned spec and guide.

For web/AI review, validators **independently fetch all sources, verify actual hashes, independently derive stable checks and compare verdict/reason/check statuses/source identities**. They check leader excerpts against their own source bytes, then independently judge whether those excerpts substantively support each criterion. JSON shape alone cannot approve a release. Fetched content is explicitly framed as untrusted data. Missing, oversized, invalid UTF-8 or hash-mismatched evidence is insufficient. AI review errors or incomplete grounding are insufficient. Validator disagreement rejects the consensus result. Real SDK reviews store public references, hashes, bounded citations and decision fields rather than complete source bodies. Controlled fixture catalogs intentionally encode public Git object proofs, including the toy source bytes, in their stateless URLs. All fixture data is synthetic and public. No signing key or private content belongs onchain.

READY means this release satisfies the declared flow scope, not that all users have upgraded. The newest submitted candidate blocks an earlier READY until it also passes. A gate clears only when every required SDK's latest release is READY in the **same finalized revision snapshot**. As with all smart-contract state, nonfinal snapshots are speculative and are never used by the dashboard to report clearance.

## StudioNet deployment and actual transaction demo

The implementation uses official `genlayer-js 2.2.0`. Scripts verify chain ID 61999 and call `sim_getFeeConfig` before writes. They use SDK fee estimates, wait for finalization **and** `isSuccessful`, persist transaction IDs immediately, and resume an existing deployment instead of blindly redeploying. The GenVM dependency is pinned in the contract's first line. Current official docs consulted are linked in PLAN.md.

```sh
# Read-only: verify the recorded deployment and current final state
npm run verify:remote

# Deploy on StudioNet from a fresh checkout without prior deployment evidence
npm run deploy

# Reproduce the negative-evidence path (idempotent if already present)
npm run demo:negative

# Actual rejected transactions, consuming only StudioNet test tokens
npm run test:remote-permissions
```

Deployment creates a disposable local provider key under `.local/provider.key` with mode 0600 and uses StudioNet's built-in test faucet if needed. You can instead set `SUNSETGATE_PRIVATE_KEY` locally. Never use a valuable wallet, commit `.local`, put keys into `VITE_` variables, or share your environment file. No mainnet route exists in these scripts. A source archive excludes all keys. For a new deployment, first archive the existing `evidence/` directory and remove the old pending/deployment manifests in your own copy; retain old transaction records for traceability.

The controlled fixture sources have real local Git commits in `fixtures/releases.json`. The public fixture transport encodes Git commit/tree/blob proof objects in stateless HTTPBingo GET URLs; it creates no repository and makes no persistent remote write. Each validator independently fetches those URLs and cryptographically verifies the file belongs to the pinned Git commit before checking SHA-256 and doing the normal code/criteria review. This is permitted only in a policy with `fixture: true`; real SDK policies use commit-pinned GitHub sources. The two SDK maintainers are separate disposable StudioNet accounts.

```sh
# Prepare fixture maintainer addresses and StudioNet faucet balances
npm run demo:prepare
# Full real transaction sequence; asserts every finalized verdict and gate
npm run demo:fixtures
# Or supply another valid public policy/release manifest
npm run demo -- /absolute/path/to/public-manifest.json
```

The manifest in `fixtures/public-demo.json` contains A migrated → READY, B still legacy → BLOCKED, docs-only B → INSUFFICIENT EVIDENCE, fixed B 2.0.0 → READY and gate CLEARED, then new policy revision → zero inherited approvals and BLOCKED. `demo` records actual results in `evidence/demo-results.json` and aborts on any unexpected result. Never replace those observations with expected values. It runs a fresh revision on each invocation; it does not resubmit an interrupted transaction automatically. Inspect and resume any recorded transaction IDs before rerunning. Choose revision v1 in the dashboard to inspect the observed cleared acceptance gate; the newer policy remains blocked until it obtains fresh approvals.

Earlier implementation revisions retained insufficient B reviews when model output omitted a required flow check or renamed its exact ID. The current prompt explicitly enumerates every check ID and retries malformed/incomplete output once. It never retries a valid FAIL/UNKNOWN to seek a better answer. All earlier attempts remain archived; no stored verdict was overridden.

`npm run demo:negative` reproduces the initial unavailable-GitHub-fixture test and is separate from the public-proof acceptance demo. It is intended for an empty isolated deployment, not to replace the active public-proof policy. The initial negative-demo maintainers shared a disposable account; the final acceptance uses separate maintainers.

The optional `scripts/test-ui-writes.mjs` uses a clearly identified controlled injected signer bridge: the browser makes actual SDK wallet requests; a disposable test key remains in the Node test process and signs StudioNet writes. It is not an external wallet extension. It is guarded to run immediately after the full demo's revision reset and records actual submitted/evaluated hash-mismatch transactions. A real external wallet extension remains an additional verification task.

## Files

- `contracts/`: deployable single-file GenLayer contract, including evidence/validator logic.
- `web/`: mobile-first public dashboard, wallet write flows and transaction journal.
- `fixtures/`: clearly labeled controlled spec, guide, SDK source and commit manifests.
- `tests/`: contract/consensus threat cases, transaction state tests, separate failed official smoke check.
- `scripts/`: deployment, live verification, negative transactions, permissions, full public-manifest demo and browser checks.
- `evidence/`: actual receipts, source-hash comparison, live-state snapshots, browser results and screenshots. The app does **not** read these as its state.

Production work still includes validating real production SDKs and API specifications, resolving the Direct Mode loader mismatch, a measured fee profile, a broader independent security review, registry/storage scaling, and a real injected-wallet signing browser test. StudioNet is resettable; no availability or permanence is assumed.
