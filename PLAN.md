# SunsetGate implementation plan

## Goal and scope
A provider retirement-readiness registry, never an endpoint shutdown mechanism. A verdict covers one named SDK release, immutable commit and provider-defined source-file/flow scope. It says nothing about installed users or production traffic. The smallest slice supports one provider and sequential policy revisions, multiple registered SDK maintainers, release submissions, independent evidence review, and a public finalized-state dashboard.

## Architecture
- A single GenLayer Python intelligent contract owns policy revisions, authorization, release history, verdicts and gate aggregation. JSON-serialized state in one declared string storage field keeps the data model small and auditable.
- Deterministic methods publish/edit an unlocked policy, register the revision's SDKs, submit a release and select its latest release. The first submission freezes the revision. Revisions increase monotonically and never copy verdicts.
- A permissionless evaluate method performs web access and LLM review inside `gl.vm.run_nondet_unsafe`. Every validator fetches the actual immutable baseline/head source and pinned provider spec/guide, verifies hashes, independently derives stable per-criterion results, compares decision fields, and checks the leader's exact cited excerpts against its own fetched bytes. JSON shape alone is never sufficient.
- Real SDK evidence uses only public HTTPS raw.githubusercontent.com commit URLs. Controlled fixture policies additionally support the Git-proof stateless transport documented below. Repository, baseline, required paths and expected base hashes are fixed by the provider; a maintainer supplies the release commit and hashes. No redirects, mutable branches, arbitrary hosts, private content, credentials or fetched instructions are accepted. Bounded evidence is fail-closed.
- The public React dashboard reads `LATEST_FINAL` through GenLayerJS without a wallet. The gate calculation becomes effective only in that finalized snapshot. Writes use an injected wallet; receipts distinguish pending, finalized success and execution/consensus failure. A newest pending or non-ready release blocks that SDK. All historic releases remain visible.
- CLI deployment/demo scripts use the installed official SDK and verify network identity/protocol, persist transaction IDs immediately, wait for finalization AND successful execution, then read final contract state. Controlled local fixture tests are explicitly simulations and cannot count as a StudioNet demo.

## Data model and roles
Provider = deploying sender; only provider creates/edits policies. Each revision has legacy/replacement endpoints, criteria IDs/text, public spec and guide references + SHA-256, and required SDK entries: ID, name, maintainer address, repository, baseline commit, required flow/path/base-hash entries. IDs are monotonic revision numbers plus deterministic content-derived release IDs. Only the registered maintainer submits their SDK releases. Anyone can evaluate a submitted release once; evaluated releases are immutable. Any new attempt requires a new release/version/commit. Gate = all required SDKs' latest release under that revision evaluated READY. Missing, pending, blocked, insufficient and other-revision verdicts never satisfy it.

State transitions: policy editable → locked on first submission; release SUBMITTED → REVIEWED with READY/BLOCKED/INSUFFICIENT EVIDENCE. Consensus processing is tracked separately from domain verdicts; the application never interprets ACCEPTED as FINALIZED. Provider cannot override a verdict. No admin path clears a gate.

## Acceptance criteria
1. Revision requiring SDK A + B: A migrated READY; B covered legacy call BLOCKED; gate remains blocked.
2. New B release migrates the flow; its finalized READY clears the same-revision gate.
3. Docs-only B cannot pass. New revision has no inherited approvals.
4. Test unauthorized policy/submission, locked edit, duplicate IDs, invalid commits/paths/hosts/hashes, repeated evaluation, missing source, altered source, missing criteria, forged citations, malicious leader decisions and independent validator disagreement.
5. Public viewing never asks for a wallet, shows revision/commit/scope/evidence/reasons and a clear next action; responsive at mobile widths. No state is replaced with static demo verdicts.
6. Deliver source, reproducible local tests, README, and VERIFICATION.md containing only observed deployment/transaction results. If remote workflow cannot run, record the exact blocker and finish local tests, with remote checks explicitly unverified.

## Current official references (read 2026-12-11)
- https://docs.genlayer.com/developers/intelligent-contracts/equivalence-principle
- https://docs.genlayer.com/developers/intelligent-contracts/features/web-access
- https://docs.genlayer.com/developers/intelligent-contracts/features/transaction-context
- https://docs.genlayer.com/developers/intelligent-contracts/storage
- https://docs.genlayer.com/developers/intelligent-contracts/deploying/deploy-scripts
- https://docs.genlayer.com/developers/consensus-v06-migration
- https://docs.genlayer.com/developers/networks
- https://docs.genlayer.com/developers/decentralized-applications/reading-data
- https://docs.genlayer.com/developers/decentralized-applications/writing-data

StudioNet sim_getFeeConfig returned a result with enabled=true. Use SDK 2.x, fee estimates and chain 61999, never mainnet. Use public stateless Git-proof fixtures for acceptance without publishing a repository. Record only actually observed remote results.

## Public fixture proof transport (implemented after initial negative verification)
The initial deployment proved unavailable sources cannot pass. The passing acceptance run uses an additional source transport restricted to `fixture: true` policies: `https://httpbingo.org/base64/<encoded Git proof JSON>`. This is a stateless public GET; no repository, hosted account, or mutable file is published. The exact URLs are pinned in the locked policy's `fixture_catalog`.

Each response carries the raw Git commit object, raw flat root tree, and file blob. Each validator independently fetches the public URL, computes Git SHA-1 object IDs with the Git object header, checks the commit ID, commit→tree hash, exact executable path/mode, tree→blob hash, then independently checks the raw file SHA-256. It then performs the same semantic review and source-citation validation as a real SDK. The echo service cannot substitute a source without failing both the object graph and content checks. SHA-1 here identifies ordinary Git objects; SHA-256 additionally pins each source's exact bytes. Arbitrary proof hosts, non-fixture use, forged commit/tree/blob and mismatched paths fail closed. This bounded fixture transport supports only flat file paths and does not claim public GitHub releases.

The two SDK maintainers are separate disposable StudioNet accounts. Full demo steps use real calls against the revised deployed contract: publish policy; submit/evaluate A; submit/evaluate old B; submit/evaluate docs-only B; submit/evaluate fixed B; publish next revision and assert no inherited approvals. Actual results must be taken from `evidence/demo-results.json` only after the runner successfully asserts them. Earlier unavailable-evidence and authorization receipts remain archived and explicitly associated with the initial deployment. No endpoint shutdown exists.

## Grounding reliability
The semantic prompt enumerates every exact criterion and `flow:<source-path>` ID and sends only the current SDK's verified source and relevant policy fields. It excludes unrelated SDK registrations and opaque fixture transport encodings. One bounded retry is permitted for a model-call, structural, or citation-grounding failure. A valid FAIL or UNKNOWN is returned immediately, so retries cannot cherry-pick a favorable semantic answer. Every validator independently performs the same fetch, integrity verification, review and grounding checks. Initial malformed real-model outputs and diagnostics remain in the verification evidence.
