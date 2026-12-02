
# Assistance record

No specific AI tool is required; manual completion is equally valid.

| Field | Record |
|---|---|
| Tool category (chat assistant / agent / none) | Chat assistant |
| Prompt or request summary (no personal data, no credentials) | "Help me implement and verify a contextual hint feature for a TypeScript game. Explain the requirements, help with test cases, browser checks, fallback behaviour, stale responses and project evidence documentation." |
| Context supplied and context excluded | Supplied: P3 assignment requirements, reference board layout, relevant project code, test outputs, terminal results, browser screenshots and evidence examples. Excluded: personal information, passwords, credentials and unrelated files. |
| Files the assistance changed (from the diff) | No source-code files were directly modified by ChatGPT. ChatGPT drafted documentation content for `evidence.md`, `evaluation-record.md`, `browser-checks.md` and this `assistance-record.md`, which I reviewed and copied into my project. |
| What I inspected and the independent checks I ran myself | Reviewed the suggested implementation and documentation. Ran `npm run check:rules` and `npm run check:browser`. Previously recorded results included 45 passing rule tests and 10 passing Playwright tests. Checked browser behaviour for success, validation, timeout, unavailable server and stale responses. |
| What I rejected or corrected, and why | Did not copy the reference exemplar as actual evidence. Replaced example information with project-specific observations. Kept local stub results separate from real model results. |

> **Look-for:** a prompt summary that contains no personal data; generated or assisted files identified honestly; evidence that the learner inspected the output and independently ran checks.
