# SunsetGate verification

Observed 2026-12-11. Results below are generated from actual SDK receipts and finalized-state captures. This public source release keeps the transaction IDs and condensed verification records; raw captures and debugging logs remain in the original source archive.

## Outcome

**Complete StudioNet acceptance sequence passed.**

Current contract: [`0xA72bC3060E2C05B0Dc8d57ab57cDcC1f4B0e3616`](https://explorer-studio.genlayer.com/contracts/0xA72bC3060E2C05B0Dc8d57ab57cDcC1f4B0e3616), StudioNet chain 61999, RPC https://studio.genlayer.com/api. Deployment: [`0xe3807dad1fb1bd1b61abda9de5dd3728a8fd39061d3db927690052247bd704d7`](https://explorer-studio.genlayer.com/transactions/0xe3807dad1fb1bd1b61abda9de5dd3728a8fd39061d3db927690052247bd704d7).

Controlled fixture evidence is public via stateless HTTPBingo URLs. The controlled SDK fixtures are served as proofs, not published as separate SDK repositories. Every validator fetches and verifies the actual Git commit→root tree→file path→blob graph and the raw source SHA-256, then independently reviews code and citations. These are synthetic SDKs, clearly marked as fixtures; this is not a claim about a real installed SDK population.

## Acceptance: expected versus observed

| Step | Revision | Expected verdict/count | Actual | Expected gate | Actual gate | Passed |
| --- | --- | --- | --- | --- | --- | --- |
| SDK A migrated | 1 | READY | READY | BLOCKED | BLOCKED | True |
| SDK B still legacy | 1 | BLOCKED | BLOCKED | BLOCKED | BLOCKED | True |
| SDK B docs-only | 1 | INSUFFICIENT EVIDENCE | INSUFFICIENT EVIDENCE | BLOCKED | BLOCKED | True |
| SDK B fixed | 1 | READY | READY | CLEARED | CLEARED | True |
| New policy revision resets approvals | 2 | 0 | 0 | BLOCKED | BLOCKED | True |

The runner waits for FINALIZED and FINISHED_WITH_RETURN before reading LATEST_FINAL and asserting each step. Publishing the next revision must show zero approvals. `evidence/demo-results.json` contains observed results, not substituted expected data.

## Latest finalized read

```json
{
  "revisions": [
    {
      "revision": 1,
      "policyDigest": "3616a3e4df7f47d152289f7eb1e47eafe7fe26815043380c0a07a72d662af024",
      "locked": true,
      "gate": "CLEARED",
      "ready": 2,
      "required": 2
    },
    {
      "revision": 2,
      "policyDigest": "3616a3e4df7f47d152289f7eb1e47eafe7fe26815043380c0a07a72d662af024",
      "locked": true,
      "gate": "BLOCKED",
      "ready": 0,
      "required": 2
    }
  ],
  "observedAt": "2026-12-11T09:39:19.986Z",
  "contract": "0xA72bC3060E2C05B0Dc8d57ab57cDcC1f4B0e3616",
  "sourceSha256": "9867fab511140b5529e75b1df013a9c944f44557de5a44d3ff3b3dc173e1e5e0",
  "sourceMatches": true,
  "snapshot": "LATEST_FINAL",
  "revision": 2,
  "gate": "BLOCKED",
  "ready": 0,
  "required": 2,
  "releases": [
    {
      "sdk": "a",
      "version": "1.0.0-hash-test",
      "commit": "c1bb2570a45fb6cc5fe4deda11f60aec27dc6e75",
      "verdict": "INSUFFICIENT EVIDENCE",
      "reason": "SOURCE_UNAVAILABLE_OR_ALTERED"
    },
    {
      "sdk": "b"
    }
  ]
}
```

The dashboard reads get_state from LATEST_FINAL itself. It does not use these capture files as its data source. Nonfinal state is speculative; clearance is effective only in a finalized revision snapshot.

## Actual finalized transaction IDs

The table retains initial unsuccessful attempts and a diagnostic deployment as well as the final acceptance run. Finalized execution errors below are expected negative tests, not successful writes. Explorer links are navigation references; claims are backed by SDK receipts.

| Action | Contract recipient | Transaction / explorer | Stored status | Execution result |
| --- | --- | --- | --- | --- |
| Deploy SunsetGate | `0xc9FC1867B24092f3694A1180721c29dEbCE2bF9E` | [`0xc072674752e5125f38e0f1d1db724308a87b1dc0d802092df925d3fa7e236edb`](https://explorer-studio.genlayer.com/transactions/0xc072674752e5125f38e0f1d1db724308a87b1dc0d802092df925d3fa7e236edb) | FINALIZED | FINISHED_WITH_RETURN |
| Publish UNPUBLISHED controlled-fixture policy | `0xc9FC1867B24092f3694A1180721c29dEbCE2bF9E` | [`0x3319705df6e4aa7ac5c1f6c53f38a06a4072140c24071d32186fe8bed2e50dd8`](https://explorer-studio.genlayer.com/transactions/0x3319705df6e4aa7ac5c1f6c53f38a06a4072140c24071d32186fe8bed2e50dd8) | FINALIZED | FINISHED_WITH_RETURN |
| Submit unpublished fixture A | `0xc9FC1867B24092f3694A1180721c29dEbCE2bF9E` | [`0x890981fd040b369bb2699f52a83f76cbaac808f63ca87e5063cea7b977cb33bf`](https://explorer-studio.genlayer.com/transactions/0x890981fd040b369bb2699f52a83f76cbaac808f63ca87e5063cea7b977cb33bf) | FINALIZED | FINISHED_WITH_RETURN |
| Evaluate inaccessible fixture A: expect insufficient | `0xc9FC1867B24092f3694A1180721c29dEbCE2bF9E` | [`0xeb5ae2ec97ab24bdf3fc4aee7d7b414d3abb964307be7cb734ff71a31350b365`](https://explorer-studio.genlayer.com/transactions/0xeb5ae2ec97ab24bdf3fc4aee7d7b414d3abb964307be7cb734ff71a31350b365) | FINALIZED | FINISHED_WITH_RETURN |
| Submit unpublished fixture B | `0xc9FC1867B24092f3694A1180721c29dEbCE2bF9E` | [`0xa67e932de0a1a0836be00ede2499a552c8c3dfb688ad4b1ea91b4ab0ef5b19bc`](https://explorer-studio.genlayer.com/transactions/0xa67e932de0a1a0836be00ede2499a552c8c3dfb688ad4b1ea91b4ab0ef5b19bc) | FINALIZED | FINISHED_WITH_RETURN |
| Evaluate inaccessible fixture B: expect insufficient | `0xc9FC1867B24092f3694A1180721c29dEbCE2bF9E` | [`0x3ac63e9ba9d352437e8e9069d8a87c84edac8d13b033c9aaa8ecfabb6148f3f0`](https://explorer-studio.genlayer.com/transactions/0x3ac63e9ba9d352437e8e9069d8a87c84edac8d13b033c9aaa8ecfabb6148f3f0) | FINALIZED | FINISHED_WITH_RETURN |
| Unauthorized policy publish | `0xc9FC1867B24092f3694A1180721c29dEbCE2bF9E` | [`0xa80f3ac16a65efec0b5fd8488a7e13997df6d43b00a77325b5d135ec92a4c497`](https://explorer-studio.genlayer.com/transactions/0xa80f3ac16a65efec0b5fd8488a7e13997df6d43b00a77325b5d135ec92a4c497) | FINALIZED | FINISHED_WITH_ERROR |
| Unauthorized SDK submission | `0xc9FC1867B24092f3694A1180721c29dEbCE2bF9E` | [`0x551b93a436cfceb447d87f439631b037493ef015f37f4d964a33b8f8ea244dbc`](https://explorer-studio.genlayer.com/transactions/0x551b93a436cfceb447d87f439631b037493ef015f37f4d964a33b8f8ea244dbc) | FINALIZED | FINISHED_WITH_ERROR |
| Locked policy edit | `0xc9FC1867B24092f3694A1180721c29dEbCE2bF9E` | [`0xec1f8088412d50ec2bf5ada4fa877f096b88571f51cdc70e740b9417a16133f3`](https://explorer-studio.genlayer.com/transactions/0xec1f8088412d50ec2bf5ada4fa877f096b88571f51cdc70e740b9417a16133f3) | FINALIZED | FINISHED_WITH_ERROR |
| Repeated release evaluation | `0xc9FC1867B24092f3694A1180721c29dEbCE2bF9E` | [`0xdf41a05bc6c1d26b235287af260ce859f18b4d46e5f1f9564eed425c49f1b901`](https://explorer-studio.genlayer.com/transactions/0xdf41a05bc6c1d26b235287af260ce859f18b4d46e5f1f9564eed425c49f1b901) | FINALIZED | FINISHED_WITH_ERROR |
| Deploy SunsetGate | `0xCFec9Dda720D744B854fbd1AF4144AF4e442d493` | [`0x667eef5db0e44bdfb5359fefea19fe91c3908c662d05c15f99cac7d51d4c101a`](https://explorer-studio.genlayer.com/transactions/0x667eef5db0e44bdfb5359fefea19fe91c3908c662d05c15f99cac7d51d4c101a) | FINALIZED | FINISHED_WITH_RETURN |
| Publish acceptance policy | `0xCFec9Dda720D744B854fbd1AF4144AF4e442d493` | [`0x129aae5176306e23ef886648062656b48a80b9283b62ef8933f006d1540cd2cb`](https://explorer-studio.genlayer.com/transactions/0x129aae5176306e23ef886648062656b48a80b9283b62ef8933f006d1540cd2cb) | FINALIZED | FINISHED_WITH_RETURN |
| Submit SDK A migrated | `0xCFec9Dda720D744B854fbd1AF4144AF4e442d493` | [`0xce20d0ffe454e9e2dd3bdb6dcb445dc87bd9252e4fc32411d5bf877de3aa476d`](https://explorer-studio.genlayer.com/transactions/0xce20d0ffe454e9e2dd3bdb6dcb445dc87bd9252e4fc32411d5bf877de3aa476d) | FINALIZED | FINISHED_WITH_RETURN |
| Evaluate SDK A migrated | `0xCFec9Dda720D744B854fbd1AF4144AF4e442d493` | [`0x120a323c08d175a4dfd329a582515e6d11af4990470fab5a45fc87eb1312af41`](https://explorer-studio.genlayer.com/transactions/0x120a323c08d175a4dfd329a582515e6d11af4990470fab5a45fc87eb1312af41) | FINALIZED | FINISHED_WITH_RETURN |
| Deploy public-source transport diagnostic | `0x5C5c89BD7c995c552476667aaB24c5f32131baF0` | [`0x0644ec4c83f5248211e63de49b005570035161fdb15bf75c56793556313309fb`](https://explorer-studio.genlayer.com/transactions/0x0644ec4c83f5248211e63de49b005570035161fdb15bf75c56793556313309fb) | FINALIZED | FINISHED_WITH_RETURN |
| Deploy SunsetGate | `0xa812D0d8b889d53C26591dBAf2F63eCFD1Acacfc` | [`0x953dff2113a6fb755bbf7df4bbb4dc62acde81f98ceb54000f1aa43bc302f35c`](https://explorer-studio.genlayer.com/transactions/0x953dff2113a6fb755bbf7df4bbb4dc62acde81f98ceb54000f1aa43bc302f35c) | FINALIZED | FINISHED_WITH_RETURN |
| Publish acceptance policy | `0xa812D0d8b889d53C26591dBAf2F63eCFD1Acacfc` | [`0x793f4dcd88feec71f6cf2c03d2a0abcce7f8779da270d260a7f9568a0e37c378`](https://explorer-studio.genlayer.com/transactions/0x793f4dcd88feec71f6cf2c03d2a0abcce7f8779da270d260a7f9568a0e37c378) | FINALIZED | FINISHED_WITH_RETURN |
| Submit SDK A migrated | `0xa812D0d8b889d53C26591dBAf2F63eCFD1Acacfc` | [`0xd1786ffa59059746f5f498fa5a04d053665370762d7995a48b7ef064b3916ded`](https://explorer-studio.genlayer.com/transactions/0xd1786ffa59059746f5f498fa5a04d053665370762d7995a48b7ef064b3916ded) | FINALIZED | FINISHED_WITH_RETURN |
| Evaluate SDK A migrated | `0xa812D0d8b889d53C26591dBAf2F63eCFD1Acacfc` | [`0xdd520de66a6b6f9f067dbd5a001b0155a7e111405a3f2fc4375738a84edb408d`](https://explorer-studio.genlayer.com/transactions/0xdd520de66a6b6f9f067dbd5a001b0155a7e111405a3f2fc4375738a84edb408d) | FINALIZED | FINISHED_WITH_RETURN |
| Deploy SunsetGate | `0x9EB7777aa3fc4D87f64609c6C695B4b97946e056` | [`0x19f67a4ba88286749861b140ff513199243934b54deaea41a41861b0225c0e4b`](https://explorer-studio.genlayer.com/transactions/0x19f67a4ba88286749861b140ff513199243934b54deaea41a41861b0225c0e4b) | FINALIZED | FINISHED_WITH_RETURN |
| Publish acceptance policy | `0x9EB7777aa3fc4D87f64609c6C695B4b97946e056` | [`0x5fb5f3d5c9966cbb94061c4ec9c9f989f65431b8bc9cee09231e5cd8419f9765`](https://explorer-studio.genlayer.com/transactions/0x5fb5f3d5c9966cbb94061c4ec9c9f989f65431b8bc9cee09231e5cd8419f9765) | FINALIZED | FINISHED_WITH_RETURN |
| Submit SDK A migrated | `0x9EB7777aa3fc4D87f64609c6C695B4b97946e056` | [`0x153f5665c07afc397d28502ed25f86887076fa407924c4491128e71082a6038e`](https://explorer-studio.genlayer.com/transactions/0x153f5665c07afc397d28502ed25f86887076fa407924c4491128e71082a6038e) | FINALIZED | FINISHED_WITH_RETURN |
| Evaluate SDK A migrated | `0x9EB7777aa3fc4D87f64609c6C695B4b97946e056` | [`0xdac4dbb6fe8889b6a4f0eac11a4ced16bdb345de4e3608d28f5ee2b789d0bdd9`](https://explorer-studio.genlayer.com/transactions/0xdac4dbb6fe8889b6a4f0eac11a4ced16bdb345de4e3608d28f5ee2b789d0bdd9) | FINALIZED | FINISHED_WITH_RETURN |
| Submit SDK B still legacy | `0x9EB7777aa3fc4D87f64609c6C695B4b97946e056` | [`0xc78ae58a9ce32f0fd65316d1176ffdb772140d9322c637c9612d78139948f1c2`](https://explorer-studio.genlayer.com/transactions/0xc78ae58a9ce32f0fd65316d1176ffdb772140d9322c637c9612d78139948f1c2) | FINALIZED | FINISHED_WITH_RETURN |
| Evaluate SDK B still legacy | `0x9EB7777aa3fc4D87f64609c6C695B4b97946e056` | [`0x90bb3194d8fb3a3cf4978bb1315c988f6cda4d5d866ece97fddcc26f9e2bf414`](https://explorer-studio.genlayer.com/transactions/0x90bb3194d8fb3a3cf4978bb1315c988f6cda4d5d866ece97fddcc26f9e2bf414) | FINALIZED | FINISHED_WITH_RETURN |
| Submit SDK B docs-only | `0x9EB7777aa3fc4D87f64609c6C695B4b97946e056` | [`0x996fcd98e60b5a36bbea3b02120b50c1bf2c5c3fe37cbe0b0a71719898561296`](https://explorer-studio.genlayer.com/transactions/0x996fcd98e60b5a36bbea3b02120b50c1bf2c5c3fe37cbe0b0a71719898561296) | FINALIZED | FINISHED_WITH_RETURN |
| Evaluate SDK B docs-only | `0x9EB7777aa3fc4D87f64609c6C695B4b97946e056` | [`0x883c053de70e611297ebd857cb47f982bdb5c7da7b9ef63cffd620f7410234da`](https://explorer-studio.genlayer.com/transactions/0x883c053de70e611297ebd857cb47f982bdb5c7da7b9ef63cffd620f7410234da) | FINALIZED | FINISHED_WITH_RETURN |
| Submit SDK B fixed | `0x9EB7777aa3fc4D87f64609c6C695B4b97946e056` | [`0x36b155083fc6143aa048f24db0153f33af8820888ffc6aafc1368e6155c553cf`](https://explorer-studio.genlayer.com/transactions/0x36b155083fc6143aa048f24db0153f33af8820888ffc6aafc1368e6155c553cf) | FINALIZED | FINISHED_WITH_RETURN |
| Evaluate SDK B fixed | `0x9EB7777aa3fc4D87f64609c6C695B4b97946e056` | [`0xe1cb00bf2714501da2f3df2b62e4907019b97aa4a26b1184dcfe3b276f989525`](https://explorer-studio.genlayer.com/transactions/0xe1cb00bf2714501da2f3df2b62e4907019b97aa4a26b1184dcfe3b276f989525) | FINALIZED | FINISHED_WITH_RETURN |
| Submit new B 2.0.1 adopting shared migrated source commit | `0x9EB7777aa3fc4D87f64609c6C695B4b97946e056` | [`0x376589301833eae2502a3623d5046cf2962fc94c308c19310a7f18e53e5990a7`](https://explorer-studio.genlayer.com/transactions/0x376589301833eae2502a3623d5046cf2962fc94c308c19310a7f18e53e5990a7) | FINALIZED | FINISHED_WITH_RETURN |
| Evaluate new B 2.0.1 shared migrated source | `0x9EB7777aa3fc4D87f64609c6C695B4b97946e056` | [`0x796ce85a81a4a47f92fdf0c6c1ea0d7900606b38c785ff1b6e89b285b13ae1f1`](https://explorer-studio.genlayer.com/transactions/0x796ce85a81a4a47f92fdf0c6c1ea0d7900606b38c785ff1b6e89b285b13ae1f1) | FINALIZED | FINISHED_WITH_RETURN |
| Deploy semantic-review diagnostic | `0xa99079F31e64a3B78e8F3caEe85DACCB50c84bbf` | [`0x3f025625c6469b8b248921f4587f05a87db69ef45309d83b25fa910386b7a945`](https://explorer-studio.genlayer.com/transactions/0x3f025625c6469b8b248921f4587f05a87db69ef45309d83b25fa910386b7a945) | FINALIZED | FINISHED_WITH_RETURN |
| Deploy SunsetGate | `0xA72bC3060E2C05B0Dc8d57ab57cDcC1f4B0e3616` | [`0xe3807dad1fb1bd1b61abda9de5dd3728a8fd39061d3db927690052247bd704d7`](https://explorer-studio.genlayer.com/transactions/0xe3807dad1fb1bd1b61abda9de5dd3728a8fd39061d3db927690052247bd704d7) | FINALIZED | FINISHED_WITH_RETURN |
| Publish acceptance policy | `0xA72bC3060E2C05B0Dc8d57ab57cDcC1f4B0e3616` | [`0xdf4f4f190e0ab78102710cb36309fadd146e511527598c5a431d8a58d8610105`](https://explorer-studio.genlayer.com/transactions/0xdf4f4f190e0ab78102710cb36309fadd146e511527598c5a431d8a58d8610105) | FINALIZED | FINISHED_WITH_RETURN |
| Submit SDK A migrated | `0xA72bC3060E2C05B0Dc8d57ab57cDcC1f4B0e3616` | [`0xdf4673579ef99503138a003a8d1d894fcce33065f88cdc62380eb6da234a43c8`](https://explorer-studio.genlayer.com/transactions/0xdf4673579ef99503138a003a8d1d894fcce33065f88cdc62380eb6da234a43c8) | FINALIZED | FINISHED_WITH_RETURN |
| Evaluate SDK A migrated | `0xA72bC3060E2C05B0Dc8d57ab57cDcC1f4B0e3616` | [`0x8f49498c7e60aa2f2232fd25b75a97b86c4b8371ce28aa14c51cdb177862a883`](https://explorer-studio.genlayer.com/transactions/0x8f49498c7e60aa2f2232fd25b75a97b86c4b8371ce28aa14c51cdb177862a883) | FINALIZED | FINISHED_WITH_RETURN |
| Submit SDK B still legacy | `0xA72bC3060E2C05B0Dc8d57ab57cDcC1f4B0e3616` | [`0x9fa88c615784ab2cc4c0e9062b9d00aabb1ec10177d6bf6b2cdf2db1e2de054a`](https://explorer-studio.genlayer.com/transactions/0x9fa88c615784ab2cc4c0e9062b9d00aabb1ec10177d6bf6b2cdf2db1e2de054a) | FINALIZED | FINISHED_WITH_RETURN |
| Evaluate SDK B still legacy | `0xA72bC3060E2C05B0Dc8d57ab57cDcC1f4B0e3616` | [`0x6086dc7a2c5d83cbe134b8b64f5dff7965ae94bfb8ff76055a45f05289283842`](https://explorer-studio.genlayer.com/transactions/0x6086dc7a2c5d83cbe134b8b64f5dff7965ae94bfb8ff76055a45f05289283842) | FINALIZED | FINISHED_WITH_RETURN |
| Submit SDK B docs-only | `0xA72bC3060E2C05B0Dc8d57ab57cDcC1f4B0e3616` | [`0x0d5e208ce8a973a094f232fed610b6846cc5c4bb6c81e79e34b994ee2a02a2f9`](https://explorer-studio.genlayer.com/transactions/0x0d5e208ce8a973a094f232fed610b6846cc5c4bb6c81e79e34b994ee2a02a2f9) | FINALIZED | FINISHED_WITH_RETURN |
| Evaluate SDK B docs-only | `0xA72bC3060E2C05B0Dc8d57ab57cDcC1f4B0e3616` | [`0xc536e27c70f5cf291ea708999b4680055bc317f710970364bf9a86a6076effe8`](https://explorer-studio.genlayer.com/transactions/0xc536e27c70f5cf291ea708999b4680055bc317f710970364bf9a86a6076effe8) | FINALIZED | FINISHED_WITH_RETURN |
| Submit SDK B fixed | `0xA72bC3060E2C05B0Dc8d57ab57cDcC1f4B0e3616` | [`0xa254764b4bc41af4a82164195a1340a37fed213c1952623a947063815cec0dfe`](https://explorer-studio.genlayer.com/transactions/0xa254764b4bc41af4a82164195a1340a37fed213c1952623a947063815cec0dfe) | FINALIZED | FINISHED_WITH_RETURN |
| Evaluate SDK B fixed | `0xA72bC3060E2C05B0Dc8d57ab57cDcC1f4B0e3616` | [`0x174fbc3bda4340dd019b8185acffcdb53b09a74ac4df74584a9182461cbc0185`](https://explorer-studio.genlayer.com/transactions/0x174fbc3bda4340dd019b8185acffcdb53b09a74ac4df74584a9182461cbc0185) | FINALIZED | FINISHED_WITH_RETURN |
| New revision: approvals reset | `0xA72bC3060E2C05B0Dc8d57ab57cDcC1f4B0e3616` | [`0x17ca41f3d085d1cf820788d383592abe9dc3da0259d99e007beaa404675eb12f`](https://explorer-studio.genlayer.com/transactions/0x17ca41f3d085d1cf820788d383592abe9dc3da0259d99e007beaa404675eb12f) | FINALIZED | FINISHED_WITH_RETURN |
| Browser controlled signer: Submit Fixture SDK A 1.0.0-hash-test | `0xA72bC3060E2C05B0Dc8d57ab57cDcC1f4B0e3616` | [`0x6d8399120ddb5f9119983e96735591ddfc954275282122c8f48d75a490600f15`](https://explorer-studio.genlayer.com/transactions/0x6d8399120ddb5f9119983e96735591ddfc954275282122c8f48d75a490600f15) | FINALIZED | FINISHED_WITH_RETURN |
| Browser controlled signer: Review Fixture SDK A 1.0.0-hash-test | `0xA72bC3060E2C05B0Dc8d57ab57cDcC1f4B0e3616` | [`0x76d8f6a1f5c5167faadac4aeb67651447d11742d972a3e3a45a3f94653f3ca57`](https://explorer-studio.genlayer.com/transactions/0x76d8f6a1f5c5167faadac4aeb67651447d11742d972a3e3a45a3f94653f3ca57) | FINALIZED | FINISHED_WITH_RETURN |
| Unauthorized policy publish | `0xA72bC3060E2C05B0Dc8d57ab57cDcC1f4B0e3616` | [`0x65539219219a3d066101322c9c7f446d38ea8e1a205b0513075d739a5789249a`](https://explorer-studio.genlayer.com/transactions/0x65539219219a3d066101322c9c7f446d38ea8e1a205b0513075d739a5789249a) | FINALIZED | FINISHED_WITH_ERROR |
| Unauthorized SDK submission | `0xA72bC3060E2C05B0Dc8d57ab57cDcC1f4B0e3616` | [`0x34722e14326948859270fc9b84008d9ba7dec047c8e809d4840216cc68bfec0f`](https://explorer-studio.genlayer.com/transactions/0x34722e14326948859270fc9b84008d9ba7dec047c8e809d4840216cc68bfec0f) | FINALIZED | FINISHED_WITH_ERROR |
| Locked policy edit | `0xA72bC3060E2C05B0Dc8d57ab57cDcC1f4B0e3616` | [`0x1a25cf67aa3bac46055154ab222cb7804ee32ee199cb403a18d5c687f7710ccc`](https://explorer-studio.genlayer.com/transactions/0x1a25cf67aa3bac46055154ab222cb7804ee32ee199cb403a18d5c687f7710ccc) | FINALIZED | FINISHED_WITH_ERROR |
| Repeated release evaluation | `0xA72bC3060E2C05B0Dc8d57ab57cDcC1f4B0e3616` | [`0xfa0654f0bbaf2a1d58c9b35f9581a5e80452e9b1c6aa7ce9f153732c133a3889`](https://explorer-studio.genlayer.com/transactions/0xfa0654f0bbaf2a1d58c9b35f9581a5e80452e9b1c6aa7ce9f153732c133a3889) | FINALIZED | FINISHED_WITH_ERROR |

For semantic READY evaluations, consensus need not be unanimous. The receipt vote tallies below are observed, not inferred:

| READY evaluation | Agree | Disagree | Idle/other |
| --- | --- | --- | --- |
| Evaluate SDK A migrated | 3 | 1 | 1 |
| Evaluate SDK B fixed | 3 | 0 | 2 |

Each receipt is saved as `evidence/<transaction-id>.json`. IDs are persisted immediately after submission in `evidence/transactions.jsonl`. Prior source revisions are retained at `evidence/v1-source.py` and `evidence/v2-source.py` and `evidence/v3-source.py` and `evidence/v4-source.py`; their deployment metadata is under `evidence/archive-v1/` and `evidence/archive-v2/` and `evidence/archive-v3/` and `evidence/archive-v4/`. Current source identity is checked through getContractCode and SHA-256 in `evidence/code-verification.json`.

## Security and invalid transitions

| Case | Actual finalized execution | Actual rollback reason | State unchanged |
| --- | --- | --- | --- |
| Unauthorized policy publish | FINALIZED/FINISHED_WITH_ERROR | `Provider only` | True |
| Unauthorized SDK submission | FINALIZED/FINISHED_WITH_ERROR | `Registered maintainer only` | True |
| Locked policy edit | FINALIZED/FINISHED_WITH_ERROR | `Policy revision is locked` | True |
| Repeated release evaluation | FINALIZED/FINISHED_WITH_ERROR | `Release already reviewed; submit a new pinned release` | True |

## Actual browser write and hash-mismatch test

A controlled injected test signer (key retained in Node, never sent to the browser) exercised actual browser SDK submit/evaluate transactions after the revision reset. This is not an external wallet extension. The submitted raw-file hash was intentionally wrong. Observed result:

```json
{
  "passed": true,
  "wallet": "Controlled injected test bridge; private key stays in Node. External wallet extension remains unverified.",
  "revision": 2,
  "journal": [
    {
      "hash": "0x76d8f6a1f5c5167faadac4aeb67651447d11742d972a3e3a45a3f94653f3ca57",
      "label": "Review Fixture SDK A 1.0.0-hash-test",
      "state": "finalized",
      "detail": "FINISHED_WITH_RETURN"
    },
    {
      "hash": "0x6d8399120ddb5f9119983e96735591ddfc954275282122c8f48d75a490600f15",
      "label": "Submit Fixture SDK A 1.0.0-hash-test",
      "state": "finalized",
      "detail": "FINISHED_WITH_RETURN"
    }
  ],
  "actualVerdict": "INSUFFICIENT EVIDENCE",
  "actualSourceStates": [
    {
      "id": "spec",
      "state": "VERIFIED"
    },
    {
      "id": "guide",
      "state": "VERIFIED"
    },
    {
      "id": "base:client.py",
      "state": "VERIFIED"
    },
    {
      "id": "head:client.py",
      "state": "HASH_MISMATCH"
    }
  ],
  "observedAt": "2026-12-11T09:36:42.133Z"
}
```

Local tests also cover missing/hash-altered evidence; oversized/error responses; forged leader verdicts, hashes and excerpts; semantic citation rejection; validator disagreement; wrong permissions; duplicate versions/commits; locked edits; old-revision submissions; new latest candidate blocking an old approval; mutable refs and traversal; incomplete AI output; fixture proof host restrictions and commit/tree/blob/path tampering. Tests execute actual contract source with an explicitly mocked host/web/AI. They are not represented as real model consensus.

## Build and UI verification

- `npm test`: 30 Python contract/cryptographic tests and 8 JavaScript transaction-state tests. See `evidence/local-tests.txt` for the actual final run.
- `npm run build`: TypeScript and Vite production build. See `evidence/build.txt`; the SDK bundle remains large (~842 kB / ~199 kB gzip), a nonfatal warning.
- `npm run test:ui`: see `evidence/ui-results.json` and screenshots under `evidence/screenshots/`. Checks use actual StudioNet reads without RPC mocks at 1440, 768, 390, 360, 320 pixels.
- Configured authenticated preview hostname returns HTTP 200; direct signing-key paths return HTTP 403. See `evidence/preview-verification.json`.
- Public reads never request a wallet. SDK writes use registered disposable test accounts. User-wallet secrets are not bundled or onchain.

## Failed attempts, corrections and remaining limits

The initial unavailable-fixture deployment did not clear the gate; its unpublished URLs were unavailable, and its broad error handler also masked a runtime API mismatch. A subsequent stateless-proof attempt also returned insufficient: the official documentation example used response.status_code, but the contract-header-pinned GenVM runtime exposes response.status. A dedicated deployed diagnostic and simulations observed AttributeError. A subsequent review attempt verified all Git proofs but found JSON-mode AI output was already decoded, requiring an object/string compatibility helper. The final contract handles both documented and pinned-runtime response shapes; regression tests cover both. None of these incomplete attempts was called READY. Isolated semantic diagnostics then observed model output that omitted the mandatory flow check or renamed its ID; the final prompt enumerates the exact IDs and allows one malformed-output retry. A valid semantic FAIL or UNKNOWN returns immediately and is not retried. All failed/insufficient attempt receipts are retained rather than hidden.

The additional official Direct Mode smoke test still fails before contract construction: genlayer-test 0.30.2 loading the pinned SDK raises genlayer.py.calldata.DecodingError: unexpected end of memory (wrapped in ImportError). See `evidence/direct-smoke.log`, `evidence/direct-smoke-result.json`, and `tests/direct_smoke.py`. No passing Direct Mode result is claimed. Real StudioNet deployment/transactions are a separate verification route.

Remaining limits: real external injected-wallet extension signing; malicious-source prompt injection against real validators; appeals/reorg behavior; measured production fee profiling; independent security audit; unbounded registry/storage scale; real production SDKs and complete real API specifications. Readiness covers only named releases and provider-declared paths/flows, never all users or production traffic. The legacy-literal veto conservatively includes comments/dead code. Git SHA-1 object identity is supplemented by SHA-256 raw-file pins. The fixture Git proof transport supports flat root-tree paths only and is forbidden outside fixture policies.

StudioNet is resettable. Nothing was deployed to mainnet. No public repository was created, no endpoint was shut down, and source archives exclude disposable signing keys.
