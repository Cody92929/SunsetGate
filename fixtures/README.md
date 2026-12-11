# Controlled local fixtures
These tiny Python SDK files and spec/guide are synthetic fixtures. Tests intercept their raw.githubusercontent.com source requests in memory. No fixture repository has been published, and these files are not publicly fetchable by StudioNet validators. Synthetic commit IDs used by the local test harness do not refer to published Git commits. They are never presented as remote proof.

`base.py` is the legacy baseline; `a-ready.py` migrates; `b-blocked.py` changes code but retains the legacy call; `b-fixed.py` fixes it. Docs-only B uses the exact `base.py` covered source bytes with a different pinned test release commit. The immutable-reference and hash checks execute in tests; network and AI responses are mocked and labeled as such.

## Public stateless transport
`public-proof-policy.json` and `public-demo.json` use public stateless HTTPBingo URLs that encode these synthetic fixtures' Git commit/tree/blob objects. No Git repository is published. Each validator must fetch the response and cryptographically verify the actual commit→tree→path→blob graph and then the file SHA-256 before semantic review. This transport is allowed only in policies marked `fixture: true`. A response is data, never review instructions. See PLAN.md and VERIFICATION.md for observed remote results.
