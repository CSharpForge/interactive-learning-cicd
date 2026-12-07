# CI/CD, interactive

Sixteen short, visual lessons that teach how CI/CD pipelines work, in English and Arabic.
Step through each story on an isometric map, change a setting (runners, cache, coverage bar,
canary traffic, feature flags...) and watch the metrics react. A final sandbox lets you build
your own pipeline and see which bugs it catches.

**[Try it live →](https://cicd.visualizedalgorithms.org)**

![First lesson of CI/CD, interactive: an interactive diagram next to step-by-step notes](docs/screenshot-lesson.png)

## What you'll learn

**1. Pipeline basics**

1. How a commit travels
2. A broken stage stops the line
3. Staging first, production second

**2. Speed and quality**

4. Run tests in parallel
5. Cache the slow parts
6. Quality gates

**3. Safe releases**

7. Rolling deploy
8. Blue/green deploy
9. Canary release

**4. Staying in control**

10. Roll back or fix forward
11. Feature flags
12. Build your own pipeline

**5. Real-world pipelines**

13. Build once, deploy everywhere
14. Flaky tests
15. Change the database without downtime
16. Keep secrets out of the pipeline

![Course overview with all 16 lessons](docs/screenshot-overview.png)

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

## License

[MIT](LICENSE). Free and open source.
