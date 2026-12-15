/** What each lesson is based on: book chapters first, then at most one official page to check it online. */
export interface Source { label: string; url: string }
export interface Book { title: string; authors: string; edition?: string; year: number; url: string; chapters: Record<number, string> }
/** A chapter of a book; `url` points at that chapter when the book is free to read online. */
export interface Reading { book: keyof typeof BOOKS; chapter: number; url?: string }

/** Chapter titles are copied from each publisher's table of contents (checked 2026-12-15). */
export const BOOKS = {
  cd: { title: "Continuous Delivery", authors: "Jez Humble, David Farley", year: 2010, url: "https://www.oreilly.com/library/view/continuous-delivery-reliable/9780321670250/",
    chapters: { 1: "The Problem of Delivering Software", 2: "Configuration Management", 3: "Continuous Integration", 4: "Implementing a Testing Strategy", 5: "Anatomy of the Deployment Pipeline", 6: "Build and Deployment Scripting", 7: "The Commit Stage", 8: "Automated Acceptance Testing", 9: "Testing Nonfunctional Requirements", 10: "Deploying and Releasing Applications", 11: "Managing Infrastructure and Environments", 12: "Managing Data", 13: "Managing Components and Dependencies", 14: "Advanced Version Control", 15: "Managing Continuous Delivery" } },
  accelerate: { title: "Accelerate", authors: "Nicole Forsgren, Jez Humble, Gene Kim", year: 2018, url: "https://www.oreilly.com/library/view/accelerate/9781457191435/",
    chapters: { 1: "Accelerate", 2: "Measuring Performance", 3: "Measuring and Changing Culture", 4: "Technical Practices", 5: "Architecture", 6: "Integrating Infosec into the Delivery Lifecycle", 7: "Management Practices for Software", 8: "Product Development" } },
  sre: { title: "Site Reliability Engineering", authors: "Beyer, Jones, Petoff, Murphy (eds.), Google", year: 2016, url: "https://sre.google/sre-book/table-of-contents/",
    chapters: { 3: "Embracing Risk", 4: "Service Level Objectives", 6: "Monitoring Distributed Systems", 8: "Release Engineering", 17: "Testing for Reliability", 19: "Load Balancing at the Frontend", 20: "Load Balancing in the Datacenter", 21: "Handling Overload", 22: "Addressing Cascading Failures", 26: "Data Integrity: What You Read Is What You Wrote", 27: "Reliable Product Launches at Scale" } },
} satisfies Record<string, Book>

export const READING: Record<string, Reading[]> = {
  'blue-green': [{ book: 'cd', chapter: 10 }, { book: 'cd', chapter: 12 }],
  'broken-stage-stops-line': [{ book: 'cd', chapter: 5 }, { book: 'cd', chapter: 3 }],
  'build-once': [{ book: 'cd', chapter: 5 }, { book: 'sre', chapter: 8, url: "https://sre.google/sre-book/release-engineering/" }],
  'cache-the-slow-parts': [{ book: 'cd', chapter: 5 }, { book: 'cd', chapter: 13 }],
  'canary': [{ book: 'cd', chapter: 10 }],
  'db-migrations': [{ book: 'cd', chapter: 12 }, { book: 'cd', chapter: 5 }],
  'feature-flags': [{ book: 'accelerate', chapter: 4 }, { book: 'cd', chapter: 13 }],
  'flaky-tests': [{ book: 'accelerate', chapter: 4 }],
  'how-a-commit-travels': [{ book: 'cd', chapter: 5 }, { book: 'cd', chapter: 3 }],
  'parallel-tests': [{ book: 'cd', chapter: 5 }, { book: 'cd', chapter: 8 }],
  'quality-gates': [{ book: 'cd', chapter: 5 }, { book: 'cd', chapter: 7 }],
  'rollback': [{ book: 'cd', chapter: 5 }, { book: 'cd', chapter: 10 }, { book: 'accelerate', chapter: 2 }],
  'rolling-deploy': [{ book: 'cd', chapter: 10 }, { book: 'cd', chapter: 5 }],
  'sandbox': [{ book: 'cd', chapter: 5 }, { book: 'cd', chapter: 4 }],
  'secrets': [{ book: 'cd', chapter: 5 }, { book: 'cd', chapter: 2 }, { book: 'accelerate', chapter: 6 }],
  'staging-first': [{ book: 'cd', chapter: 5 }, { book: 'cd', chapter: 11 }],
}

/** Lessons no book on the list covers, and why; they rest on their official page instead. */
export const WITHOUT_BOOK: Record<string, string> = {
}

/** One official page per lesson, so a reader without the book can still check the idea. */
export const SOURCES: Record<string, Source[]> = {
  'blue-green': [{ label: "Martin Fowler: Blue Green Deployment", url: "https://martinfowler.com/bliki/BlueGreenDeployment.html" }],
  'broken-stage-stops-line': [{ label: "Martin Fowler: Continuous Integration", url: "https://martinfowler.com/articles/continuousIntegration.html" }],
  'build-once': [{ label: "The Twelve-Factor App: Config", url: "https://12factor.net/config" }],
  'cache-the-slow-parts': [{ label: "GitHub Docs: Dependency caching reference", url: "https://docs.github.com/en/actions/reference/workflows-and-actions/dependency-caching" }],
  'canary': [{ label: "Google SRE Workbook: Canarying Releases", url: "https://sre.google/workbook/canarying-releases/" }],
  'db-migrations': [{ label: "Martin Fowler: Parallel Change", url: "https://martinfowler.com/bliki/ParallelChange.html" }],
  'feature-flags': [{ label: "Martin Fowler: Feature Toggles (aka Feature Flags)", url: "https://martinfowler.com/articles/feature-toggles.html" }],
  'flaky-tests': [{ label: "Google Testing Blog: Flaky Tests at Google and How We Mitigate Them", url: "https://testing.googleblog.com/2016/05/flaky-tests-at-google-and-how-we.html" }],
  'how-a-commit-travels': [{ label: "Martin Fowler: Continuous Integration", url: "https://martinfowler.com/articles/continuousIntegration.html" }],
  'parallel-tests': [{ label: "GitHub Docs: Running variations of jobs in a workflow", url: "https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/run-job-variations" }],
  'quality-gates': [{ label: "Martin Fowler: Test Coverage", url: "https://martinfowler.com/bliki/TestCoverage.html" }],
  'rollback': [{ label: "DORA: Software delivery performance metrics", url: "https://dora.dev/guides/dora-metrics/" }],
  'rolling-deploy': [{ label: "Kubernetes Docs: Deployments", url: "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" }],
  'sandbox': [{ label: "Martin Fowler: Deployment Pipeline", url: "https://martinfowler.com/bliki/DeploymentPipeline.html" }],
  'secrets': [{ label: "OWASP: Top 10 CI/CD Security Risks", url: "https://owasp.org/www-project-top-10-ci-cd-security-risks/" }],
  'staging-first': [{ label: "Martin Fowler: Deployment Pipeline", url: "https://martinfowler.com/bliki/DeploymentPipeline.html" }],
}
