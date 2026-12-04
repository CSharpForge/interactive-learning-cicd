# CI/CD, interactive

Sixteen short, visual lessons that teach how CI/CD pipelines work, in English and Arabic.
Step through each story on an isometric map, change a setting (runners, cache, coverage bar,
canary traffic, feature flags...) and watch the metrics react. A final sandbox lets you build
your own pipeline and see which bugs it catches.

Live: https://cicd.visualizedalgorithms.org

## Stack

React, TypeScript and Vite. Hash routing, so the static build works on any host.
Tests with Vitest, linting with ESLint, translations with i18next.
Lessons are data: a story generator plus a text file per language (`src/lessons`).

## Develop

```bash
npm install
npm run dev        # local dev server
npm run typecheck && npm run lint && npm test
npm run build      # static site in dist/
```

## Docker

```bash
docker build -t interactive-learning-cicd .
docker run --rm -p 8080:80 interactive-learning-cicd
```

The image builds the site and serves `dist/` with nginx on port 80.

## Notes

The teaching approach (one topic per app, short step-by-step lessons with a visual that
responds to you) is inspired by the interactive learning apps of
[Dilum Sanjaya](https://dilum.dev). All lessons, diagrams and styling here are original.
