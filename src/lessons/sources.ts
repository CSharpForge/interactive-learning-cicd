/** Official documentation each lesson's facts were checked against (shown under "Checked against"). */
export interface Source { label: string; url: string }

export const SOURCES: Record<string, Source[]> = {
  'how-a-commit-travels': [
    { label: "Martin Fowler: Continuous Integration", url: 'https://martinfowler.com/articles/continuousIntegration.html' },
    { label: "Martin Fowler: Deployment Pipeline", url: 'https://martinfowler.com/bliki/DeploymentPipeline.html' },
  ],
  'broken-stage-stops-line': [
    { label: "Martin Fowler: Continuous Integration", url: 'https://martinfowler.com/articles/continuousIntegration.html' },
    { label: "GitHub Docs: Understanding GitHub Actions", url: 'https://docs.github.com/en/actions/get-started/understand-github-actions' },
  ],
  'staging-first': [
    { label: "Martin Fowler: Deployment Pipeline", url: 'https://martinfowler.com/bliki/DeploymentPipeline.html' },
    { label: "continuousdelivery.com: What is Continuous Delivery?", url: 'https://continuousdelivery.com/' },
  ],
  'parallel-tests': [
    { label: "GitHub Docs: Running variations of jobs in a workflow", url: 'https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/run-job-variations' },
    { label: "Martin Fowler: Continuous Integration", url: 'https://martinfowler.com/articles/continuousIntegration.html' },
  ],
  'cache-the-slow-parts': [
    { label: "GitHub Docs: Dependency caching reference", url: 'https://docs.github.com/en/actions/reference/workflows-and-actions/dependency-caching' },
  ],
  'quality-gates': [
    { label: "Martin Fowler: Test Coverage", url: 'https://martinfowler.com/bliki/TestCoverage.html' },
    { label: "Martin Fowler: Deployment Pipeline", url: 'https://martinfowler.com/bliki/DeploymentPipeline.html' },
  ],
  'rolling-deploy': [
    { label: "Kubernetes Docs: Deployments", url: 'https://kubernetes.io/docs/concepts/workloads/controllers/deployment/' },
  ],
  'blue-green': [
    { label: "Martin Fowler: Blue Green Deployment", url: 'https://martinfowler.com/bliki/BlueGreenDeployment.html' },
    { label: "Martin Fowler: Parallel Change", url: 'https://martinfowler.com/bliki/ParallelChange.html' },
  ],
  'canary': [
    { label: "Google SRE Workbook: Canarying Releases", url: 'https://sre.google/workbook/canarying-releases/' },
    { label: "Martin Fowler: Canary Release", url: 'https://martinfowler.com/bliki/CanaryRelease.html' },
  ],
  'rollback': [
    { label: "DORA: Software delivery performance metrics", url: 'https://dora.dev/guides/dora-metrics/' },
    { label: "Martin Fowler: Parallel Change", url: 'https://martinfowler.com/bliki/ParallelChange.html' },
  ],
  'feature-flags': [
    { label: "Martin Fowler: Feature Toggles (aka Feature Flags)", url: 'https://martinfowler.com/articles/feature-toggles.html' },
  ],
  'sandbox': [
    { label: "Martin Fowler: Deployment Pipeline", url: 'https://martinfowler.com/bliki/DeploymentPipeline.html' },
    { label: "OWASP: Top 10 CI/CD Security Risks", url: 'https://owasp.org/www-project-top-10-ci-cd-security-risks/' },
  ],
  'build-once': [
    { label: "The Twelve-Factor App: Config", url: 'https://12factor.net/config' },
    { label: "Google SRE Book: Release Engineering", url: 'https://sre.google/sre-book/release-engineering/' },
    { label: "Martin Fowler: Deployment Pipeline", url: 'https://martinfowler.com/bliki/DeploymentPipeline.html' },
  ],
  'flaky-tests': [
    { label: "Google Testing Blog: Flaky Tests at Google and How We Mitigate Them", url: 'https://testing.googleblog.com/2016/05/flaky-tests-at-google-and-how-we.html' },
    { label: "Martin Fowler: Continuous Integration", url: 'https://martinfowler.com/articles/continuousIntegration.html' },
  ],
  'db-migrations': [
    { label: "Martin Fowler: Parallel Change", url: 'https://martinfowler.com/bliki/ParallelChange.html' },
    { label: "Martin Fowler: Blue Green Deployment", url: 'https://martinfowler.com/bliki/BlueGreenDeployment.html' },
  ],
  'secrets': [
    { label: "OWASP: Top 10 CI/CD Security Risks", url: 'https://owasp.org/www-project-top-10-ci-cd-security-risks/' },
    { label: "GitHub Docs: Secrets in GitHub Actions", url: 'https://docs.github.com/en/actions/concepts/security/secrets' },
    { label: "The Twelve-Factor App: Config", url: 'https://12factor.net/config' },
  ],
}
