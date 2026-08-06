# Resume Leadership Brief Design

## Objective

Redesign the German and English resume website and generated PDFs as a concise, professional leadership dossier. The result should communicate product and technology leadership quickly without resembling a SaaS dashboard or a generic resume template.

The primary audience is hiring managers and senior leaders evaluating Thomas Lichtenecker for product and technology leadership roles. The page's single job is to establish leadership scope, career progression, and operating principles with minimal reading effort.

## Approved Direction

The approved direction is the refined **Product Leadership Brief**:

- White editorial canvas instead of a dark sidebar.
- Precise alignment and fine rules instead of cards, pills, shadows, and icon tiles.
- Short profile and role summaries supported by factual scope information.
- A compact four-part leadership model kept together as one conceptual system.
- A visible profile portrait in the masthead on web, mobile, and PDF.

The aesthetic risk is removing nearly all conventional resume containers. Hierarchy must come from typography, spacing, rules, and content structure rather than decoration.

## Visual System

### Color

- Ink: `#111827` for names, headings, and primary text.
- Leadership indigo: `#29368f` for the top rule, role line, and key emphasis.
- Product teal: `#0f766e` for factual scope markers.
- Steel: `#586578` for metadata and secondary text.
- Rule: `#d8e0e9` for dividers.
- Canvas: `#f3f5f7` around the white resume surface on screen.

Color is functional. Indigo identifies leadership and hierarchy; teal identifies responsibility and scope. Neither color is used as a decorative wash or gradient.

### Typography

- Use IBM Plex Sans for display and body copy. Its technical character suits a product and technology leader while remaining highly readable.
- Use IBM Plex Mono sparingly for dates and compact metadata where tabular alignment helps scanning.
- The name is the largest type on the page, with a tight line-height and normal letter spacing.
- Body copy remains comfortable on screen and at least approximately 10pt in the generated PDF.
- Labels use restrained uppercase styling with normal letter spacing.

### Shape and Detail

- No nested cards.
- No rounded containers around sections or experience entries.
- No shadows inside the document surface.
- Avoid pills for competencies and dates.
- Use one document-level top rule, hairline section rules, and a narrow teal scope rule within experience entries.
- The website canvas may have a subtle outer shadow only to distinguish the document from the page background.

## Responsive Web Layout

### Utility Bar

Place language selection and PDF download in a quiet utility row above the document. These remain obvious controls but do not compete with the resume content.

### Masthead

Use a two-column masthead:

- Left: name and professional role.
- Right: the existing profile picture from `public/profileshot.jpg`.
- Below: a full-width contact line containing location, email, phone, website, and LinkedIn.

The portrait uses a restrained rectangular crop with grayscale treatment. It remains visible on mobile at a smaller fixed size and has descriptive alt text.

### Profile and Focus

Use a narrow label rail and a wider content column. The profile becomes one concise leadership statement rather than two long paragraphs.

Competencies appear as short inline focus groups separated by typographic dividers, not chips. Languages appear as text metadata rather than progress bars, because exact proficiency percentages imply false precision.

### Leadership Model

Display Vertrauen, Offenheit, Exzellenz, and Empowerment as one four-column operating model. Each principle has a title and one short sentence.

- Four columns on wide screens.
- Two-by-two grid on tablet and mobile.
- Fine internal rules encode that the principles belong to one system.
- The four principles are never split across PDF pages.

### Experience

Experience entries use three information zones:

1. Date range in the label rail.
2. Role, company, and concise description in the main column.
3. A narrow factual scope block for team size, platform responsibility, budget, portfolio, or equivalent facts when supported by the source content.

Current and recent roles receive slightly more detail. Older roles become progressively shorter while retaining important progression and outcomes. Dates never wrap.

### Education

Education uses the same date-rail structure as experience, providing a consistent closing section without a separate card treatment.

### Mobile

- Collapse label rails above their content.
- Keep the portrait visible in the masthead.
- Collapse the scope block below each role with a top teal rule.
- Keep all text and controls within the viewport without horizontal scrolling.
- Preserve visible keyboard focus states.

## Content Strategy

Editorial content remains in the existing German and English Markdown files.

- Reduce the profile to one concise paragraph.
- Express each leadership principle in one sentence.
- Give each role a concise responsibility statement.
- Retain meaningful achievements and scope, but remove repeated process narration.
- Do not invent metrics or responsibilities that are not present in the source resume.
- Keep both languages structurally equivalent while allowing idiomatic wording.

Experience frontmatter gains an optional `scope` string array for short, factual responsibility markers. These values are editorial content, remain language-specific, and are rendered only when present.

## PDF Composition

The PDF shares the web visual system but uses explicit print composition and targeted page-break rules.

Target distribution:

1. Masthead with profile picture, contact details, profile, focus areas, languages, and all four leadership principles.
2. Current role and Head of Business Consulting.
3. Head of Software Quality, Project Manager, and Founder.
4. Development Team Lead and education.

The exact vertical spacing may be calibrated during rendering, but the four-page hierarchy is intentional. Experience entries, education entries, and the leadership model are atomic print units and must not split internally.

## Component Architecture

Keep Markdown frontmatter as the single source of truth. Refactor the current monolithic layout into focused Astro components that can be reused by screen and print composition:

- `ResumeMasthead.astro`: name, role, portrait, contact data, and utility actions.
- `ProfileSummary.astro`: concise profile and focus metadata.
- `LeadershipModel.astro`: four-principle system.
- `ExperienceEntry.astro`: date, role, company, summary, and optional scope details.
- `EducationList.astro`: education entries using the shared date rail.

`ModernResume.astro` remains responsible for document structure, language metadata, and choosing the normal-flow screen composition or explicit PDF composition when `PUBLIC_PDF_VIEW` is enabled. Components receive typed props and do not duplicate editorial copy.

## Accessibility and Semantics

- Use one `h1` for the person's name.
- Use `h2` elements for major sections and `h3` elements for roles or principle titles.
- Keep all contact links keyboard accessible and visibly focused.
- Use meaningful link labels and preserve phone/email URI schemes.
- Give the portrait useful alt text.
- Ensure text and rule colors meet WCAG AA contrast where applicable.
- Do not rely on color alone to communicate hierarchy.

## Verification

### Code Checks

- Run formatting, Astro diagnostics, TypeScript checks, and the production build.
- Verify both `/` and `/de` are statically generated.

### Web Visual QA

- Render and inspect English and German at desktop and mobile widths.
- Confirm the profile picture loads and is framed correctly.
- Confirm dates, contact details, controls, and long German text do not wrap or overflow unexpectedly.
- Confirm the layout has no nested cards, decorative gradients, or redundant icon containers.

### PDF QA

- Generate both PDFs through the existing Playwright workflow.
- Confirm each PDF contains exactly four A4 pages.
- Render every page to PNG and inspect visual balance, legibility, alignment, page transitions, and portrait rendering.
- Confirm no experience entry, education entry, or leadership model is split across pages.
- Confirm no heading is orphaned at a page bottom.

## Success Criteria

- The web resume reads as a professional leadership dossier rather than a dashboard or template.
- The profile picture is visible and intentional on web, mobile, and PDF.
- A reader can identify current role, leadership scope, and career progression within the first viewport or first PDF page.
- Editorial copy is materially shorter without losing supported accomplishments or responsibilities.
- German and English variants remain equivalent and idiomatic.
- Both generated PDFs contain four balanced pages with no visual defects.
