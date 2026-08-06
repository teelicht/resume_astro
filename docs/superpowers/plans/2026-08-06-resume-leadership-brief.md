# Resume Leadership Brief Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the bilingual Astro resume as a concise, mobile-friendly leadership dossier and generate balanced four-page English and German PDFs.

**Architecture:** Keep Markdown frontmatter as the single source of truth, introduce one typed resume model, and split the monolithic layout into focused Astro components shared by screen and print. The website uses normal responsive flow; `PUBLIC_PDF_VIEW=true` applies explicit page-break boundaries to the same content so PDF pagination is deterministic without duplicating editorial copy.

**Tech Stack:** Astro 5, TypeScript, Tailwind CSS 4, Markdown frontmatter, IBM Plex Fontsource packages, Playwright, pdf-lib, pnpm.

## Global Constraints

- English remains the default route at `/`; German remains available at `/de`.
- Keep the site statically generated with no client-side framework or hydration.
- Preserve editorial content in `src/pages/index.md` and `src/pages/de.md`.
- Do not invent metrics, responsibilities, or achievements that are absent from the source resume.
- The existing `public/profileshot.jpg` must remain visible on desktop, at `390x844`, and on PDF page 1.
- Use a white document surface, ink `#111827`, leadership indigo `#29368f`, product teal `#0f766e`, steel `#586578`, rule `#d8e0e9`, and canvas `#f3f5f7`.
- Use normal letter spacing everywhere; do not use negative tracking.
- Do not use gradients, nested cards, section cards, rounded experience containers, competency pills, date pills, or language progress bars.
- At `390px` width, the document must have no horizontal overflow; the leadership model must be `2x2`; date rails and scope blocks must stack cleanly.
- Individual leadership models, experience entries, and education entries must never split internally in print.
- Both generated PDFs must contain exactly four A4 pages.
- Work with existing uncommitted edits in `AGENTS.md`, `src/pages/index.md`, and `src/pages/de.md`; never overwrite or revert them.

---

## File Map

### Create

- `src/types/resume.ts`: shared frontmatter, experience, education, and scope types.
- `src/components/ResumeMasthead.astro`: utility controls, name, role, portrait, and contact line.
- `src/components/ProfileSummary.astro`: profile statement, focus areas, and languages.
- `src/components/LeadershipModel.astro`: four-principle responsive system.
- `src/components/ExperienceEntry.astro`: date rail, role summary, and optional scope facts.
- `src/components/EducationList.astro`: education section using the shared date-rail rhythm.
- `playwright.config.ts`: desktop and `390x844` projects with an Astro web server.
- `test/e2e/resume-smoke.spec.ts`: bilingual page availability and baseline responsiveness.
- `test/e2e/resume-layout.spec.ts`: masthead, portrait, leadership, experience, and mobile layout contracts.
- `test/e2e/resume-content.spec.ts`: concise bilingual editorial copy contracts.
- `test/pdf-layout.test.mjs`: four-page PDF count contract.

### Modify

- `src/layouts/ModernResume.astro`: replace dashboard composition with the shared leadership-dossier composition.
- `src/components/LanguageSwitcher.astro`: replace segmented card styling with quiet text navigation.
- `src/styles.css`: design tokens, IBM Plex font roles, document surface, responsive details, focus styles, and targeted print rules.
- `src/pages/index.md`: concise English copy and factual scope arrays.
- `src/pages/de.md`: concise German copy and factual scope arrays.
- `scripts/generate-pdf.js`: use CSS page size and deterministic print settings.
- `package.json`: fonts, pdf-lib, Playwright scripts, and full verification command.
- `pnpm-lock.yaml`: dependency lock updates.
- `.gitignore`: ignore `.superpowers/` and generated QA images under `tmp/pdfs/`.
- `public/resume_thomas-lichtenecker.pdf`: regenerated four-page English PDF.
- `public/lebenslauf_thomas-lichtenecker.pdf`: regenerated four-page German PDF.

### Remove After Migration

- `src/components/TimelineItem.astro`
- `src/components/SkillList.astro`
- `src/components/LanguageBar.astro`

---

### Task 1: Establish the Responsive Test Harness and Dependencies

**Files:**

- Create: `playwright.config.ts`
- Create: `test/e2e/resume-smoke.spec.ts`
- Modify: `package.json`
- Modify: `pnpm-lock.yaml`

**Interfaces:**

- Produces: Playwright projects named `desktop` and `mobile`, both using `baseURL: "http://127.0.0.1:4321"`.
- Produces: `pnpm test:e2e` and `pnpm test:pdf` scripts used by all later tasks.

- [ ] **Step 1: Install the approved font and PDF-test dependencies**

Run:

```bash
pnpm remove @fontsource/poppins
pnpm add -D @fontsource-variable/ibm-plex-sans@^5.3.0 @fontsource/ibm-plex-mono@^5.3.0 pdf-lib@^1.17.1
```

Expected: `package.json` and `pnpm-lock.yaml` replace Poppins with the two IBM Plex packages and add pdf-lib.

- [ ] **Step 2: Add the Playwright configuration**

Create `playwright.config.ts`:

```ts
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./test/e2e",
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:4321",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "desktop",
      use: { viewport: { width: 1440, height: 1000 } },
    },
    {
      name: "mobile",
      use: {
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
      },
    },
  ],
  webServer: {
    command: "pnpm dev --host 127.0.0.1 --port 4321",
    url: "http://127.0.0.1:4321",
    reuseExistingServer: !process.env.CI,
  },
});
```

- [ ] **Step 3: Add baseline smoke tests that pass against the existing site**

Create `test/e2e/resume-smoke.spec.ts`:

```ts
import { expect, test } from "@playwright/test";

for (const route of ["/", "/de"]) {
  test(`${route} renders without horizontal overflow`, async ({ page }) => {
    await page.goto(route);
    await expect(page.locator("h1")).toContainText("Thomas Lichtenecker");
    await expect(
      page.getByRole("img", { name: "Thomas Lichtenecker" }),
    ).toBeVisible();

    const widths = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(widths.content).toBeLessThanOrEqual(widths.viewport);
  });
}
```

- [ ] **Step 4: Add package scripts**

Set these scripts in `package.json`:

```json
{
  "check": "astro check && tsc --noEmit",
  "test:e2e": "playwright test",
  "test:pdf": "node --test test/pdf-layout.test.mjs",
  "test": "pnpm check && pnpm test:e2e",
  "verify": "pnpm test && pnpm build && pnpm pdf && pnpm test:pdf"
}
```

- [ ] **Step 5: Run the baseline tests**

Run: `pnpm test:e2e`

Expected: 4 tests pass, covering two routes across desktop and mobile.

- [ ] **Step 6: Commit**

```bash
git add package.json pnpm-lock.yaml playwright.config.ts test/e2e/resume-smoke.spec.ts
git commit -m "test: add responsive resume test harness"
```

---

### Task 2: Introduce the Typed Content Model and Concise Bilingual Copy

**Files:**

- Create: `src/types/resume.ts`
- Create: `test/e2e/resume-content.spec.ts`
- Modify: `src/layouts/ModernResume.astro`
- Modify: `src/pages/index.md`
- Modify: `src/pages/de.md`

**Interfaces:**

- Produces: `ResumeFrontmatter`, `ExperienceItem`, `EducationItem`, `LeadershipPillar`, and `ResumeStrings` types.
- Produces: optional `ExperienceItem.scope: string[]` rendered by Task 5.
- Consumes: existing Markdown frontmatter passed by Astro as `Astro.props.frontmatter`.

- [ ] **Step 1: Write a failing content test for the approved concise profile**

Create `test/e2e/resume-content.spec.ts`:

```ts
import { expect, test } from "@playwright/test";

test("English profile uses the concise leadership statement", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByText(/I build product teams that translate technical complexity/),
  ).toBeVisible();
});

test("German profile uses the concise leadership statement", async ({
  page,
}) => {
  await page.goto("/de");
  await expect(
    page.getByText(/Ich baue Produktteams auf, die technische Komplexität/),
  ).toBeVisible();
});
```

- [ ] **Step 2: Run the content test to verify it fails**

Run: `pnpm exec playwright test test/e2e/resume-content.spec.ts --project=desktop`

Expected: FAIL because both approved profile sentences are absent.

- [ ] **Step 3: Add the shared type model**

Create `src/types/resume.ts`:

```ts
export type ResumeLanguage = "en" | "de";

export interface SocialLink {
  name: string;
  url: string;
  icon: string;
}

export interface ExperienceItem {
  title: string;
  company: string;
  date: string;
  description: string;
  scope?: string[];
}

export interface EducationItem {
  title: string;
  institution: string;
  date: string;
  description?: string;
}

export interface LeadershipPillar {
  title: string;
  description: string;
}

export interface ResumeStrings {
  download: string;
  leadership: string;
  technology: string;
  languages: string;
  leadershipPillarsTitle: string;
  aboutTitle: string;
  workExperience: string;
  education: string;
  scope: string;
}

export interface ResumeFrontmatter {
  title: string;
  name: string;
  role: string;
  pdfLink: string;
  about: string;
  lang: ResumeLanguage;
  facts: {
    location: string;
    email: string;
    phone?: string;
    website?: string;
    birth: string;
    nationality: string;
  };
  socials: SocialLink[];
  competencies: { leadership: string[]; technology: string[] };
  languages: { language: string; level: string }[];
  leadershipPillars: LeadershipPillar[];
  experience: ExperienceItem[];
  education: EducationItem[];
  strings: ResumeStrings;
}
```

In `ModernResume.astro`, replace the inline interface with:

```ts
import type { ResumeFrontmatter } from "../types/resume";

const { frontmatter } = Astro.props as { frontmatter: ResumeFrontmatter };
```

- [ ] **Step 4: Replace the profile and pillar copy with the approved concise wording**

Use these exact English values in `src/pages/index.md`:

```yaml
about: |
  I build product teams that translate technical complexity into reliable customer experiences. At REWE International IT, I lead 30+ people and own the eCommerce product strategy, delivery, and budget.

leadershipPillars:
  - title: Trust
    description: Responsibility begins with trust given in advance.
  - title: Openness
    description: Psychological safety creates room for clear decisions and learning.
  - title: Excellence
    description: Strong specialists need a shared purpose and enabling conditions.
  - title: Empowerment
    description: Developing people is part of the leadership responsibility.
```

Use these exact German values in `src/pages/de.md`:

```yaml
about: |
  Ich baue Produktteams auf, die technische Komplexität in verlässliche Kundenerlebnisse übersetzen. Bei REWE International IT führe ich über 30 Mitarbeitende und verantworte Produktstrategie, Delivery und Budget des eCommerce-Software-Stacks.

leadershipPillars:
  - title: Vertrauen
    description: Verantwortung beginnt mit einem Vertrauensvorschuss.
  - title: Offenheit
    description: Psychologische Sicherheit schafft Raum für klare Entscheidungen und Lernen.
  - title: Exzellenz
    description: Starke Spezialist:innen brauchen ein gemeinsames Wozu und passende Rahmenbedingungen.
  - title: Empowerment
    description: Die Entwicklung von Menschen ist Teil der Führungsaufgabe.
```

Remove `percent` from both language lists and add `scope: Scope` / `scope: Verantwortung` to the two `strings` maps.

- [ ] **Step 5: Replace each role description and add factual scope arrays**

Use these exact English summaries and scope values:

```yaml
experience:
  - description: Lead three cross-functional product teams responsible for BILLA's online shops in Austria and Czechia, including ERP integration, ETL processes, cloud infrastructure, accessibility, and software quality.
    scope: [3 product teams, 30+ people, €5M+ budget, Web · Android · iOS]
  - description: Led business consulting and portfolio management for RIAG.digital, introducing Kanban- and Flight Levels-based planning to improve roadmap alignment and decision transparency.
    scope: [Portfolio & roadmap, Flight Levels, Stakeholder alignment]
  - description: Led embedded Quality Engineers and defined the quality automation strategy across Cypress, Appium, Cucumber, XRay, and SonarQube.
    scope: [Quality strategy, Automation, Embedded teams]
  - description: Restructured and delivered the Merkur online shop by consolidating partners, unifying delivery processes, and modernizing the development toolchain.
    scope: [Shop launch, Partner consolidation, Delivery process]
  - description: Co-founded a software consultancy and delivered mobile applications and a data-management solution for the City of Vienna.
    scope: [Company building, Mobile products, Public sector]
  - description: Progressed from C#/ASP.NET developer to Backend Development Team Lead during company growth from 4 to 70 people, ultimately leading 15 web and mobile developers.
    scope: [15 developers, Web & mobile, Technical strategy]
```

Use these exact German summaries and scope values:

```yaml
experience:
  - description: Führung von drei cross-funktionalen Produktteams für die BILLA Online-Shops in Österreich und Tschechien einschließlich ERP-Integration, ETL-Prozessen, Cloud-Infrastruktur, Barrierefreiheit und Softwarequalität.
    scope: [3 Produktteams, 30+ Mitarbeitende, €5M+ Budget, Web · Android · iOS]
  - description: Leitung von Business Consulting und Portfoliomanagement für RIAG.digital sowie Einführung einer Kanban- und Flight-Levels-basierten Planung für bessere Roadmap-Abstimmung und Entscheidungstransparenz.
    scope: [Portfolio & Roadmap, Flight Levels, Stakeholder Alignment]
  - description: Führung eingebetteter Quality Engineers und Definition der Testautomatisierungsstrategie mit Cypress, Appium, Cucumber, XRay und SonarQube.
    scope: [Qualitätsstrategie, Automatisierung, Eingebettete Teams]
  - description: Neustrukturierung und Auslieferung des Merkur Online-Shops durch Konsolidierung der Partner, Vereinheitlichung der Delivery-Prozesse und Modernisierung der Entwicklungswerkzeuge.
    scope: [Shop-Launch, Partnerkonsolidierung, Delivery-Prozess]
  - description: Mitgründung einer Softwareberatung und Entwicklung mobiler Anwendungen sowie einer Datenmanagement-Lösung für die Stadt Wien.
    scope: [Unternehmensaufbau, Mobile Produkte, Öffentlicher Sektor]
  - description: Entwicklung vom C#/ASP.NET-Entwickler zum Backend Development Team Lead während des Unternehmenswachstums von 4 auf 70 Personen; zuletzt Führung von 15 Web- und Mobile-Entwickler:innen.
    scope: [15 Entwickler:innen, Web & Mobile, Technische Strategie]
```

Preserve each role's existing `title`, `company`, and `date` exactly unless correcting an obvious typo already present in the user's working copy.

- [ ] **Step 6: Run content and type checks**

Run:

```bash
pnpm check
pnpm exec playwright test test/e2e/resume-content.spec.ts --project=desktop
```

Expected: Astro/TypeScript diagnostics pass and both content tests pass.

- [ ] **Step 7: Commit**

```bash
git add src/types/resume.ts src/layouts/ModernResume.astro src/pages/index.md src/pages/de.md test/e2e/resume-content.spec.ts
git commit -m "content: tighten bilingual leadership resume copy"
```

---

### Task 3: Build the Responsive Masthead and Utility Controls

**Files:**

- Create: `src/components/ResumeMasthead.astro`
- Create: `test/e2e/resume-layout.spec.ts`
- Modify: `src/components/LanguageSwitcher.astro`
- Modify: `src/layouts/ModernResume.astro`
- Modify: `src/styles.css`

**Interfaces:**

- Consumes: `name`, `role`, `facts`, `socials`, `lang`, `pdfLink`, `downloadLabel`, and `pdfView`.
- Produces: `[data-testid="resume-portrait"]`, `[data-testid="contact-line"]`, and `[data-testid="utility-bar"]` contracts.

- [ ] **Step 1: Write failing masthead and mobile tests**

Add to `test/e2e/resume-layout.spec.ts`:

```ts
import { expect, test } from "@playwright/test";

test("masthead keeps the portrait and contact line visible", async ({
  page,
}) => {
  await page.goto("/de");
  await expect(page.getByTestId("resume-portrait")).toBeVisible();
  await expect(page.getByTestId("contact-line")).toContainText("Mödling");
  await expect(page.getByTestId("contact-line")).toContainText(
    "+43 650 900 5 009",
  );
});

test("utility controls remain keyboard reachable", async ({ page }) => {
  await page.goto("/");
  const utilityBar = page.getByTestId("utility-bar");
  await expect(
    utilityBar.getByRole("link", { name: /German|Deutsch/ }),
  ).toBeVisible();
  await expect(
    utilityBar.getByRole("link", { name: /Download/ }),
  ).toBeVisible();
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `pnpm exec playwright test test/e2e/resume-layout.spec.ts`

Expected: FAIL because the test IDs and new utility composition do not exist.

- [ ] **Step 3: Implement `ResumeMasthead.astro`**

Use this component contract and structure:

```astro
---
import { Icon } from "astro-icon/components";
import LanguageSwitcher from "./LanguageSwitcher.astro";
import type { ResumeFrontmatter } from "../types/resume";

interface Props {
  resume: ResumeFrontmatter;
  pdfView: boolean;
}

const { resume, pdfView } = Astro.props;
const linkedIn = resume.socials.find((social) =>
  social.name.toLowerCase().includes("linkedin"),
);
---

{
  !pdfView && (
    <nav
      data-testid="utility-bar"
      aria-label="Resume utilities"
      class="utility-bar"
    >
      <LanguageSwitcher currentLang={resume.lang} />
      <a class="download-link" href={resume.pdfLink} download>
        <Icon name="mdi:download" aria-hidden="true" />
        {resume.strings.download}
      </a>
    </nav>
  )
}

<header class="resume-masthead">
  <div>
    <h1>{resume.name}</h1>
    <p class="resume-role">{resume.role}</p>
  </div>
  <img
    data-testid="resume-portrait"
    src="/profileshot.jpg"
    alt={resume.name}
    width="224"
    height="264"
  />
</header>

<address data-testid="contact-line" class="contact-line">
  <span>{resume.facts.location}</span>
  <a href={`mailto:${resume.facts.email}`}>{resume.facts.email}</a>
  {
    resume.facts.phone && (
      <a href={`tel:${resume.facts.phone}`}>{resume.facts.phone}</a>
    )
  }
  {
    resume.facts.website && (
      <a href={resume.facts.website}>
        {resume.facts.website.replace(/^https?:\/\//, "")}
      </a>
    )
  }
  {linkedIn && <a href={linkedIn.url}>LinkedIn</a>}
</address>
```

Add scoped styles with these exact layout rules:

```css
.resume-masthead {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 4.5rem;
  gap: 1rem;
  align-items: start;
  padding: 2rem 1.25rem 1.5rem;
}

.resume-masthead img {
  width: 4.5rem;
  height: 5.375rem;
  object-fit: cover;
  filter: grayscale(1) contrast(1.05);
}

@media (min-width: 640px) {
  .resume-masthead {
    grid-template-columns: minmax(0, 1fr) 7rem;
    gap: 3rem;
    padding: 3rem 3.375rem 2.125rem;
  }

  .resume-masthead img {
    width: 7rem;
    height: 8.25rem;
  }
}
```

Do not add a border radius or shadow to the portrait.

- [ ] **Step 4: Restyle `LanguageSwitcher.astro` as quiet text navigation**

Keep both links and `aria-current`, but remove background, border, radius, and shadow. Separate the links with a text divider and provide visible `:focus-visible` styling.

- [ ] **Step 5: Import IBM Plex and establish global tokens**

At the top of `ModernResume.astro`:

```ts
import "@fontsource-variable/ibm-plex-sans";
import "@fontsource/ibm-plex-mono/400.css";
```

In `src/styles.css`, define the approved colors and set:

```css
body {
  margin: 0;
  font-family: "IBM Plex Sans Variable", sans-serif;
  background: #f3f5f7;
  color: #111827;
}

:focus-visible {
  outline: 2px solid #29368f;
  outline-offset: 3px;
}
```

- [ ] **Step 6: Integrate the masthead and run tests**

Render `ResumeMasthead` at the top of the document surface in `ModernResume.astro`.

Run:

```bash
pnpm check
pnpm exec playwright test test/e2e/resume-layout.spec.ts
```

Expected: masthead, portrait, contact, and utility tests pass in desktop and mobile projects.

- [ ] **Step 7: Commit**

```bash
git add src/components/ResumeMasthead.astro src/components/LanguageSwitcher.astro src/layouts/ModernResume.astro src/styles.css test/e2e/resume-layout.spec.ts
git commit -m "feat: add responsive resume masthead"
```

---

### Task 4: Build the Profile, Focus Areas, and Leadership Model

**Files:**

- Create: `src/components/ProfileSummary.astro`
- Create: `src/components/LeadershipModel.astro`
- Modify: `src/layouts/ModernResume.astro`
- Modify: `test/e2e/resume-layout.spec.ts`

**Interfaces:**

- `ProfileSummary` consumes `about`, `competencies`, `languages`, and `strings`.
- `LeadershipModel` consumes `pillars: LeadershipPillar[]` and `title: string`.
- Produces: `[data-testid="profile-summary"]`, `[data-testid="focus-areas"]`, and `[data-testid="leadership-model"]`.

- [ ] **Step 1: Add failing profile and leadership tests**

Append:

```ts
test("leadership principles form one responsive system", async ({
  page,
}, testInfo) => {
  await page.goto("/de");
  const model = page.getByTestId("leadership-model");
  await expect(model.locator("article")).toHaveCount(4);

  const columnCount = await model.evaluate(
    (element) =>
      getComputedStyle(element).gridTemplateColumns.split(" ").length,
  );
  expect(columnCount).toBe(testInfo.project.name === "mobile" ? 2 : 4);
});

test("focus areas use text instead of chips or progress bars", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByTestId("focus-areas")).toBeVisible();
  await expect(page.locator('[role="progressbar"]')).toHaveCount(0);
});
```

- [ ] **Step 2: Run to verify failure**

Run: `pnpm exec playwright test test/e2e/resume-layout.spec.ts`

Expected: FAIL because the new profile and leadership components are absent.

- [ ] **Step 3: Implement `ProfileSummary.astro`**

Render a semantic section with a narrow label rail and a wider content column. Parse `about` with `marked.parse`, then render leadership competencies, technology competencies, and languages as inline text groups separated by visible typographic dividers. Do not render `span` elements with pill backgrounds and do not render proficiency percentages.

Required outer structure:

```astro
<section data-testid="profile-summary" class="resume-section profile-summary">
  <h2 class="section-label">{strings.aboutTitle}</h2>
  <div>
    <div class="profile-copy" set:html={marked.parse(about)} />
    <div data-testid="focus-areas" class="focus-areas">
      <div>
        <h3>{strings.leadership}</h3>
        <p>{competencies.leadership.join(" · ")}</p>
      </div>
      <div>
        <h3>{strings.technology}</h3>
        <p>{competencies.technology.join(" · ")}</p>
      </div>
      <div>
        <h3>{strings.languages}</h3>
        <p>
          {
            languages
              .map(({ language, level }) => `${language}: ${level}`)
              .join(" · ")
          }
        </p>
      </div>
    </div>
  </div>
</section>
```

- [ ] **Step 4: Implement `LeadershipModel.astro`**

Required structure:

```astro
<section class="leadership-section pdf-atomic">
  <h2>{title}</h2>
  <div data-testid="leadership-model" class="leadership-model">
    {
      pillars.map((pillar) => (
        <article>
          <h3>{pillar.title}</h3>
          <p>{pillar.description}</p>
        </article>
      ))
    }
  </div>
</section>
```

Use `grid-template-columns: repeat(2, minmax(0, 1fr))` by default and four columns from `lg`. Use internal `#d8e0e9` rules and a single indigo top rule; do not wrap each principle in a card.

- [ ] **Step 5: Integrate and run tests**

Run:

```bash
pnpm check
pnpm exec playwright test test/e2e/resume-layout.spec.ts
```

Expected: profile, focus, and leadership tests pass in both projects.

- [ ] **Step 6: Commit**

```bash
git add src/components/ProfileSummary.astro src/components/LeadershipModel.astro src/layouts/ModernResume.astro test/e2e/resume-layout.spec.ts
git commit -m "feat: add leadership profile sections"
```

---

### Task 5: Replace Timeline Cards with Experience and Education Rows

**Files:**

- Create: `src/components/ExperienceEntry.astro`
- Create: `src/components/EducationList.astro`
- Modify: `src/layouts/ModernResume.astro`
- Modify: `test/e2e/resume-layout.spec.ts`
- Remove: `src/components/TimelineItem.astro`
- Remove: `src/components/SkillList.astro`
- Remove: `src/components/LanguageBar.astro`

**Interfaces:**

- `ExperienceEntry` consumes `item: ExperienceItem`, `scopeLabel: string`, and `pageBreakBefore?: boolean`.
- `EducationList` consumes `items: EducationItem[]` and `title: string`.
- Produces: `[data-testid="experience-entry"]`, `[data-testid="experience-date"]`, and `[data-testid="experience-scope"]`.

- [ ] **Step 1: Add failing experience and mobile-layout tests**

Append:

```ts
test("experience entries expose concise scope facts", async ({ page }) => {
  await page.goto("/de");
  await expect(page.getByTestId("experience-entry")).toHaveCount(6);
  await expect(page.getByTestId("experience-scope").first()).toContainText(
    "30+ Mitarbeitende",
  );
  await expect(page.getByTestId("experience-date").first()).toHaveCSS(
    "white-space",
    "nowrap",
  );
});

test("mobile experience remains within the viewport", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile");
  await page.goto("/de");
  const widths = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(widths.content).toBeLessThanOrEqual(widths.viewport);
  await expect(page.getByTestId("experience-scope").first()).toBeVisible();
});
```

- [ ] **Step 2: Run to verify failure**

Run: `pnpm exec playwright test test/e2e/resume-layout.spec.ts`

Expected: FAIL because the row and scope contracts are absent.

- [ ] **Step 3: Implement `ExperienceEntry.astro`**

Use this semantic structure:

```astro
<article
  data-testid="experience-entry"
  class:list={[
    "experience-entry pdf-atomic",
    { "pdf-break-before": pageBreakBefore },
  ]}
>
  <time data-testid="experience-date" class="experience-date">{item.date}</time>
  <div class="experience-main">
    <div>
      <h3>{item.title}</h3>
      <p class="company">{item.company}</p>
      <div class="experience-copy" set:html={marked.parse(item.description)} />
    </div>
    {
      item.scope && item.scope.length > 0 && (
        <aside data-testid="experience-scope" class="experience-scope">
          <h4>{scopeLabel}</h4>
          <ul>
            {item.scope.map((fact) => (
              <li>{fact}</li>
            ))}
          </ul>
        </aside>
      )
    }
  </div>
</article>
```

Desktop grid: `9.5rem minmax(0, 1fr)` for date/content, with `minmax(0, 1fr) 12rem` inside the content. Mobile: one column; scope moves below the description and changes from a left teal rule to a top teal rule.

- [ ] **Step 4: Implement `EducationList.astro`**

Use the same outer date/content grid, one `article.pdf-atomic` per education entry, and hairline dividers between entries. Render descriptions with `marked.parse` and keep dates `white-space: nowrap`.

- [ ] **Step 5: Integrate entries and remove obsolete dashboard components**

In `ModernResume.astro`, render all experience items with:

```astro
{
  experience.map((item, index) => (
    <ExperienceEntry
      item={item}
      scopeLabel={strings.scope}
      pageBreakBefore={PDF_VIEW && (index === 2 || index === 5)}
    />
  ))
}
```

Render `EducationList` immediately after experience. Remove all imports and usage of `TimelineItem`, `SkillList`, and `LanguageBar`, then delete those files.

- [ ] **Step 6: Run tests**

Run:

```bash
pnpm check
pnpm exec playwright test test/e2e/resume-layout.spec.ts
```

Expected: all layout tests pass in desktop and mobile projects.

- [ ] **Step 7: Commit**

```bash
git add src/components/ExperienceEntry.astro src/components/EducationList.astro src/layouts/ModernResume.astro test/e2e/resume-layout.spec.ts
git add -u src/components/TimelineItem.astro src/components/SkillList.astro src/components/LanguageBar.astro
git commit -m "feat: replace resume cards with editorial rows"
```

---

### Task 6: Complete the Shared Screen Composition and Responsive Polish

**Files:**

- Modify: `src/layouts/ModernResume.astro`
- Modify: `src/styles.css`
- Modify: `test/e2e/resume-smoke.spec.ts`
- Modify: `.gitignore`

**Interfaces:**

- Consumes: all components from Tasks 3-5.
- Produces: one `.resume-document` surface and consistent `.resume-section` grid behavior.

- [ ] **Step 1: Strengthen the mobile smoke test before final styling**

Add these assertions to each route's smoke test:

```ts
const portraitBox = await page.getByTestId("resume-portrait").boundingBox();
expect(portraitBox).not.toBeNull();
expect(portraitBox!.x + portraitBox!.width).toBeLessThanOrEqual(390);

for (const locator of await page.locator("a, button").all()) {
  const box = await locator.boundingBox();
  if (box) expect(box.x + box.width).toBeLessThanOrEqual(390);
}
```

Guard the `390` assertions with `testInfo.project.name === "mobile"` so desktop uses its own viewport width.

- [ ] **Step 2: Run mobile tests and note any failures**

Run: `pnpm exec playwright test --project=mobile`

Expected: any remaining overflow or portrait framing problem fails before the polish pass.

- [ ] **Step 3: Finalize the document surface and responsive spacing**

Use this top-level structure in `ModernResume.astro`:

```astro
<body>
  <div class="page-canvas">
    <article class="resume-document">
      <ResumeMasthead resume={frontmatter} pdfView={PDF_VIEW} />
      <main>
        <ProfileSummary
          about={frontmatter.about}
          competencies={frontmatter.competencies}
          languages={frontmatter.languages}
          strings={frontmatter.strings}
        />
        <LeadershipModel
          pillars={frontmatter.leadershipPillars}
          title={frontmatter.strings.leadershipPillarsTitle}
        />
        <section
          class:list={["experience-section", { "pdf-break-before": PDF_VIEW }]}
        >
          <h2>{frontmatter.strings.workExperience}</h2>
          {
            frontmatter.experience.map((item, index) => (
              <ExperienceEntry
                item={item}
                scopeLabel={frontmatter.strings.scope}
                pageBreakBefore={PDF_VIEW && (index === 2 || index === 5)}
              />
            ))
          }
          <EducationList
            items={frontmatter.education}
            title={frontmatter.strings.education}
          />
        </section>
      </main>
    </article>
  </div>
</body>
```

Use stable breakpoints rather than viewport-scaled fonts. At mobile widths, remove outer canvas padding and shadow, reduce masthead/section horizontal padding to `1.25rem`, and ensure all grids use `minmax(0, 1fr)`.

- [ ] **Step 4: Add generated-design directories to `.gitignore`**

Append:

```gitignore
.superpowers/
tmp/pdfs/
test-results/
playwright-report/
```

- [ ] **Step 5: Run all web checks**

Run:

```bash
pnpm test
pnpm build
```

Expected: Astro diagnostics, TypeScript, 12+ Playwright assertions, and both static routes pass.

- [ ] **Step 6: Commit**

```bash
git add src/layouts/ModernResume.astro src/styles.css test/e2e/resume-smoke.spec.ts .gitignore
git commit -m "feat: complete mobile leadership brief layout"
```

---

### Task 7: Make PDF Pagination Explicit and Verify Four Pages

**Files:**

- Create: `test/pdf-layout.test.mjs`
- Modify: `src/styles.css`
- Modify: `scripts/generate-pdf.js`
- Modify: `package.json`
- Modify: `public/resume_thomas-lichtenecker.pdf`
- Modify: `public/lebenslauf_thomas-lichtenecker.pdf`

**Interfaces:**

- Consumes: `.pdf-break-before` and `.pdf-atomic` classes created by the shared components.
- Produces: two four-page A4 PDFs checked by `pnpm test:pdf`.

- [ ] **Step 1: Add a failing PDF page-count test**

Create `test/pdf-layout.test.mjs`:

```js
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import assert from "node:assert/strict";
import { PDFDocument } from "pdf-lib";

for (const path of [
  "public/resume_thomas-lichtenecker.pdf",
  "public/lebenslauf_thomas-lichtenecker.pdf",
]) {
  test(`${path} contains four pages`, async () => {
    const bytes = await readFile(path);
    const document = await PDFDocument.load(bytes);
    assert.equal(document.getPageCount(), 4);
  });
}
```

- [ ] **Step 2: Run to verify failure**

Run: `pnpm test:pdf`

Expected: FAIL because the current PDFs contain five pages.

- [ ] **Step 3: Replace broad print avoidance with targeted print rules**

In `src/styles.css`, remove the current global `section, .card, .bg-white { break-inside: avoid; }` rule and use:

```css
@media print {
  @page {
    size: A4;
    margin: 10mm 12mm 12mm;
  }

  body {
    background: #fff;
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
  }

  .page-canvas,
  .resume-document {
    width: auto;
    max-width: none;
    margin: 0;
    padding: 0;
    box-shadow: none;
  }

  .pdf-break-before {
    break-before: page;
  }

  .pdf-atomic,
  .experience-entry,
  .education-entry,
  .leadership-section {
    break-inside: avoid;
  }

  h1,
  h2,
  h3,
  h4 {
    break-after: avoid;
  }
}
```

Add print-specific spacing and type adjustments only when needed to fit the approved content; keep body copy at approximately 10pt or larger.

- [ ] **Step 4: Update Playwright PDF settings**

In both `page.pdf()` calls in `scripts/generate-pdf.js`, replace pixel margins and `scale: 0.9` with:

```js
await page.pdf({
  path,
  preferCSSPageSize: true,
  printBackground: true,
});
```

Extract a small `generatePdf(page, url, path)` helper so English and German use identical settings.

- [ ] **Step 5: Generate PDFs and run the page-count test**

Run:

```bash
pnpm pdf
pnpm test:pdf
```

Expected: both PDFs regenerate and both page-count tests pass with exactly four pages.

- [ ] **Step 6: Render all PDF pages for visual inspection**

Run:

```bash
mkdir -p tmp/pdfs/en tmp/pdfs/de
pdftoppm -png -r 144 public/resume_thomas-lichtenecker.pdf tmp/pdfs/en/page
pdftoppm -png -r 144 public/lebenslauf_thomas-lichtenecker.pdf tmp/pdfs/de/page
```

Inspect all eight PNGs. Verify page 1 contains the portrait and all four leadership principles; pages 2-4 follow the approved role distribution; no entry, heading, or education item splits; no page has accidental large blank regions.

- [ ] **Step 7: Commit**

```bash
git add scripts/generate-pdf.js src/styles.css test/pdf-layout.test.mjs package.json public/resume_thomas-lichtenecker.pdf public/lebenslauf_thomas-lichtenecker.pdf
git commit -m "feat: compose balanced four-page resume PDFs"
```

---

### Task 8: Final Cross-Language Visual QA and Delivery

**Files:**

- Modify only files with defects found during this task.

**Interfaces:**

- Consumes: all test and rendering commands from Tasks 1-7.
- Produces: verified desktop, mobile, English, German, and PDF outputs.

- [ ] **Step 1: Format all changed source files**

Run:

```bash
pnpm exec prettier --write src scripts test playwright.config.ts package.json
```

- [ ] **Step 2: Run the complete automated verification**

Run:

```bash
pnpm verify
```

Expected: all Astro, TypeScript, Playwright, build, PDF generation, and four-page tests pass with zero failures.

- [ ] **Step 3: Capture desktop and mobile screenshots**

Capture `/` and `/de` at `1440x1000` and `390x844`. Inspect:

- portrait crop and visibility;
- utility controls and focus states;
- contact wrapping;
- leadership `4x1` desktop and `2x2` mobile grids;
- date and scope alignment;
- no horizontal overflow or overlapping text;
- no card/pill/dashboard styling remaining.

- [ ] **Step 4: Reinspect all eight final PDF page renders**

Confirm the final regenerated PDFs, not an earlier build, satisfy the design specification and contain no blank, clipped, overlapped, or split content.

- [ ] **Step 5: Review the final diff against the design spec**

Run:

```bash
git diff --check
git status --short
```

Confirm every requirement in `docs/superpowers/specs/2026-08-06-resume-leadership-brief-design.md` is represented by implementation or verification evidence. Confirm unrelated user edits remain intact.

- [ ] **Step 6: Commit any final QA corrections**

If Step 3 or Step 4 required corrections, stage only the specific implementation files reported by `git diff --name-only`, verify the staged diff with `git diff --cached --check`, and commit with:

```bash
git commit -m "fix: polish responsive resume presentation"
```

If no corrections were required, do not create an empty commit.
