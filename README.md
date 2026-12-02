# CI/CD, interactive

Short, visual lessons that teach how CI/CD pipelines work. Step through the story of a
commit on an isometric map, watch the Build, Tests and Deploy tiles fill in, and break a
stage on purpose to see how the pipeline protects production.

Live: https://cicd.visualizedalgorithms.org

## Stack

React, TypeScript and Vite. Hash routing, so the static build works on any host.
Tests with Vitest, linting with ESLint, translations with i18next.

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
