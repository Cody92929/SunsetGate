# GenLayer API verification notes

Official documentation was fetched on 2026-12-11, starting at the requested Equivalence Principle page. URLs are listed in PLAN.md. SDK 2.2.0 and the stable StudioNet chain preset were inspected and used, including sim_getFeeConfig compatibility detection, fee estimates, finalized receipts, isSuccessful, LATEST_FINAL reads and source retrieval.

Live checks exposed two differences between snippets in the current docs and the SDK bundled by the docs' pinned GenVM dependency `py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6`:

- The pinned web Response dataclass exposes `status`, not the `status_code` shown in the documentation example. The contract supports both and tests the actual pinned form. A deployed diagnostic and its saved simulation results contain the observed AttributeError from the initial assumption.
- The pinned `exec_prompt(..., response_format='json')` returns a decoded object, while several docs snippets call json.loads on its result. `prompt_json` accepts the actual decoded object or a string and passes it to the same substantive review and citation checks. The object is never approved just for having valid fields.

The hosted SDK receipt also exposes `status_name` and a lifecycle object (`{state: 'finalized', outcome: 'accepted'}`), rather than a scalar lifecycle string. All receipt helpers use the observed shape plus documented compatibility fields and require successful contract execution.

The extra official Direct Mode smoke test has a separate loader incompatibility before contract construction. It is retained and reported as failed. Hosted StudioNet execution is verified independently; no local mock is represented as GenVM execution or real model consensus.
