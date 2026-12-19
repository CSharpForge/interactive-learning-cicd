# cicd — CI/CD, interactive

Follows the standard in `../CLAUDE.md` (same approach as the Dilum Sanjaya style:
one topic, short visual lessons, original content). Only app-specific notes live here.

- Topic: CI/CD pipelines. Live at https://cicd.visualizedalgorithms.org. Route topic id: `cicd`.
- Accent color: violet (`--accent` in `src/styles/tokens.css`, light + dark values).
- Languages: English (source) and Arabic (RTL). The Arabic should be reviewed by a native speaker.
- 16 lessons in 5 chapters (see `src/lessons/index.ts`):
  1. Pipeline basics: how a commit travels, a broken stage stops the line, staging first.
  2. Speed and quality: run tests in parallel (runners slider), cache the slow parts (toggle),
     quality gates (coverage bar slider).
  3. Safe releases: rolling deploy (batch size, bug), blue/green (bug), canary (traffic slider, bug).
  4. Staying in control: roll back or fix forward, feature flags, build your own pipeline (sandbox).
- Scenes: `RouteScene` (laptop, repo, cache, lint, build, tests, gate, staging, production) and
  `FleetScene` (load balancer + servers/runners). Icons are in `src/scenes/Icon.tsx`.
- Adding a lesson: write its story in `src/lessons/<chapter>.ts`, register it in `src/lessons/index.ts`,
  add `lessons/text/<id>.en.json` and `.ar.json`, and add any new chapter text to `i18n/locales/*.json`.
  `npm test` tells you exactly which keys are missing.
- Lint is ESLint on purpose: `oxlint` (the Vite template default) crashes on CPUs without AVX2
  (the dev box). TypeScript is pinned to 6.0.x because typescript-eslint does not support 7 yet.
- Deploy: `./deploy.sh` (CI builds the image, the shared script in CSharpForge/app-deploy runs it on 192.168.0.200 behind NPM; `--rollback`, `--status`). Runbook: `../CLAUDE.md`.

## Books
Lessons are based on: Continuous Delivery (Humble & Farley), Accelerate (Forsgren, Humble & Kim), Site Reliability Engineering ch. 8. See `src/lessons/sources.ts` and the parent CLAUDE.md, "Books first".
