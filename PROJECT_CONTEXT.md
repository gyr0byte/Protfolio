# Portfolio Context & Memory Handover
**Repository:** `D:\Python\Protfolio`
**Live Site:** https://www.sirjan-dulal.com.np/
**Owner:** Sirjan Dulal (also known publicly as Gaurav Dulal; alias `gyr0byte`)
**Positioning:** AI/ML Developer & Computing Student
**Location:** Belbari, Morang, Nepal
**Education:** BSc (Hons) Computing — Itahari International College (awarded by London Metropolitan University) · Sep 2025 – May 2028 (expected) · Year 2, Semester 1 · A grades in all five first-year modules
**Focus:** Machine Learning, Deep Learning, NLP, Generative AI, RAG, and Agentic AI
**Availability:** Open to remote AI/ML internships
**LinkedIn:** https://www.linkedin.com/in/gaurav-dulal-gyrobyte/
**GitHub:** https://github.com/gyr0byte
**Email:** gqurav69@gmail.com
**Stack:** Vanilla HTML5 / CSS3 / ES6+ JavaScript (terminal-inspired UI), Cloudflare Workers Static Assets (`wrangler.jsonc`)

---

## 1. Completed in Phase 1 (Dec 2026)
- **Identity Alignment:** Standardized professional name to **Sirjan Dulal** (`gyr0byte`), terminal prompt to `sirjan@gyr0byte:~$`, and updated positioning/SEO/JSON-LD (`index.html`, `about.html`, `js/boot.js`, `js/typewriter.js`, `js/cli.js`, `robots.txt`, `sitemap.xml`). Retained `gqurav69@gmail.com` and updated LinkedIn URL to `https://www.linkedin.com/in/gaurav-dulal-gyrobyte/`.
- **Removed Outdated Claims & Personal Info:** Removed University of Tübingen / German master's plans, age & `calculateAge()` / birth date, ward-level location (`Belbari-2`), 2 AM / repetitive motto copy, inaccurate JSON-LD `worksFor` employment claim, placeholder PGP fingerprint, and unverified response-time guarantee.
- **Removed Research Section & OOP Purity Analyzer:** Deleted `#research` section/nav/CSS, `assets/project-previews/oop-purity-analyzer.svg`, OOP Purity Analyzer cards/references across `index.html`, `about.html`, `js/cli.js`, and JSON-LD, plus CLI `research` commands/VFS directory/special cases. Updated contact subject presets to internship-aligned options. General OOP skill node and links in `js/skills-data.js` were preserved with an updated tooltip.
- **Removed Anime Quotation Carousel:** Removed HTML panel, dedicated CSS, `animeQuotes` data, event handlers, and interval timer; simplified `.contact-form` to full width inside `.terminal-body`.
- **Clarified `nvtop` Demo Telemetry:** Retained `nvtop` command and explicitly labeled all simulated GPU statistics and PyTorch training telemetry as demonstration data.
- **Integrated Updated CV:** Replaced obsolete `resume/Gaurav_Dulal_Resume.pdf` with owner-provided `resume/Sirjan_Dulal_CV.pdf` and updated links across desktop/mobile nav (`CV.pdf` / `Download CV`), `about.html`, `js/cli.js`, and `README.md`.
- **Deployment & Contact Housekeeping:** Updated Web3Forms redirect to `https://www.sirjan-dulal.com.np/?sent=true` and added `.assetsignore` so internal docs/config (`AGENTS.md`, `PROJECT_CONTEXT.md`, `README.md`, `wrangler.jsonc`, `.git/`, etc.) are excluded from Cloudflare Workers static asset uploads (deployment only; does not remove files from Git/GitHub).

---

## 2. Completed in Phase 2 (Baseline `286c3d4`)
- **Hero & Navigation Redesign:** Recruiter-focused navigation bar, professional terminal hero card with `Sirjan Dulal` identity, remote AI/ML internship availability badge, primary CTA buttons (`Explore Projects`, `Download CV`, `GitHub`, `LinkedIn`), responsive drawer/hero polish, and light-theme clarity.

---

## 3. Completed in Phase 3 (Dec 2026)
- **Canonical Project Dataset & Sync Tooling:** Added `js/projects-data.js` (5 tiers, 9 projects) as the single source of truth, plus `scripts/sync-projects.js` (`--check` supported) to deterministically generate static HTML inside marker blocks in `index.html` and `about.html`. Excluded `scripts/` from Cloudflare static uploads via `.assetsignore`.
- **AI/ML Project Showcase Restructuring:** Reordered `#projects` into Primary Flagship (`CodeRoast`), Featured Active Projects (`Kundali`, `FlyBot IoT`), Selected AI/ML Applications (`Emotion Classification Engine`, `PDF Question-Answering`, `Next Word Prediction`), Learning and Experimentation (`ML-Foundations`, `Generative AI Experiments` with secondary `Agentic-AI` link), and compact Other Engineering Projects (`Physics Lab`).
- **Card System & Factual Corrections:** Implemented distinct tier layouts, status/ownership badges, verified metric pills (`88.75% Test Accuracy`, `3,038-Quote Dataset`, `65 Jupyter Notebooks`), and dark/light/responsive CSS overrides. Removed stale `LangGraph` tag on Generative AI Experiments, outdated Kundali copy, unverified `sentiment-analysis-me.streamlit.app` URL and inaccurate "gradient boosting" note from `js/cli.js`, and unverified "45 Stars · 8 Forks" / CodeRoast "stacking ensemble" claims from `about.html`. Preserved existing SVG diagrams, Easter egg, and simulated `nvtop` labels.
- **CLI & Profile Page Synchronization:** Refactored `js/cli.js` (`repositories/` VFS and `projects` command) to read dynamically from `window.PORTFOLIO_PROJECTS` and synced `about.html` with all 5 tiers and 9 projects.

---

## 4. Completed in Phase 4 (Dec 2026)
- **Project Copy Refinements:** Updated Emotion Classification Engine to label `88.75%` as *reported* test accuracy and replaced the Next Word Prediction undocumented-loss highlight with automated prediction unit tests (`js/projects-data.js`, synced via `scripts/sync-projects.js`).
- **Skills Alignment & Experience Stages:** Realigned `js/skills-data.js` (7 preserved categories, 83 skills: `46` Applied in Projects, `35` Foundational / Hands-on Learning, `2` Currently Learning — `LangGraph` and `Vectorless RAG`, `69` validated conceptual links). Removed unsupported/unconfirmed items (`faiss`, `tinyllama`, `groq-api`, `render`) and kept planned Agentic-AI topics (`Deep Agents`, guardrails, gateways, evaluation) excluded. Added project-evidence mappings and stage indicators to `js/skills.js`, `js/skills-graph.js` (v3.1 with generalized two-ring layout and dashed amber rings on learning nodes), and `css/sections.css`.
- **Education & Certifications Section:** Created `js/education-data.js` with verified BSc (Hons) Computing details (`A grades in all five first-year modules`, no GPA/percentage) and exactly 4 certifications (credential ID & verify URL only on `Data Analysis and AI` from Itahari International College). Added `scripts/sync-skills-education.js` (`--check` supported) to validate data/links and sync static HTML in `index.html` and `about.html`.
- **Section Hierarchy, Navigation & CLI Sync:** Reordered homepage to `Hero → About → Projects → Skills → Education → Activity → Contact`, upgraded main section headings to semantic `<h2>`, trimmed duplicated degree details from `#whoami`, added `Education` to desktop/mobile nav, and synced `js/cli.js` (`skills`, `skills/`, `education`, `certifications`, `education/`, `resume.json`). Preserved Easter egg and simulated `nvtop` labels.

---

## 5. Completed in Phase 5 (Dec 2026)
- **Case Study Architecture & Styling:** Created `css/case-study.css` (terminal-inspired, Dark/Light theme persistence via `portfolio_theme_mode`, responsive breakpoints, keyboard focus outlines), `scripts/case-studies-data.js` (repo-audited technical content for the six priority projects), and `scripts/sync-case-studies.js` (`--check` supported, validates asset presence & forbids stale tokens/local drive paths).
- **Six Standalone Static Case Studies (`projects/*.html`, no JS required):** `coderoast.html`, `kundali.html`, `flybot-iot.html`, `emotion-classification-engine.html`, `pdf-question-answering.html`, and `next-word-prediction.html` — each with overview, role/contribution, pipeline/architecture breakdown, model/engineering decisions, verified evidence, honest limitations/caveats, repo/source/demo links, and previous/next pagination.
- **Visual Evidence & Provenance:** Added genuine application screenshot `assets/case-studies/next-word-prediction-app.png` (`1920×970`, sourced from `Next_Word_Prediction-LSTM-/docs/screenshot.png`) and three accurate, clearly labeled architecture SVG schematics (`kundali.svg`, `flybot-iot.svg`, `pdf-qa.svg`), reusing `coderoast.svg` and `emotion-classifier.svg`.
- **Integration & SEO:** Extended `js/projects-data.js` with `caseStudyUrl`, updated `scripts/sync-projects.js` to render `View Case Study →` on `index.html` and `about.html` (and verify files exist on disk), updated `js/cli.js` (`projects` and `repositories/*.md`), and added all six URLs to `sitemap.xml`.

---

## 6. Completed in Phase 6 (Dec 2026)
- **Activity Data Integrity (`js/stats.js`, `js/boot.js`, `js/main.js`, `js/cli.js`, `index.html`, `css/sections.css`):** Replaced duplicated fetches, fake fallback counts (`3784+`, `3700+`, `233+`, `198+`, `29+`, `32+`), and random heatmaps with a single-flight validated state layer (`window.ACTIVITY_STATE`), 8s `AbortController` timeouts, strict payload/date validation, UTC calendar-day streak calculation, honest `portfolio_activity_cache_v2` caching (stores valid payloads with `fetchedAt` ISO timestamps only), and explicit `live`/`partial`/`cached`/`unavailable` badges plus `#btnRetryStats`. Distinguished GitHub contributions from commits, removed arbitrary progress bars, and synchronized Hero, `#whoami`, `#stats`, and CLI (`stats`, `neofetch`, `resume.json`). Added `scripts/test-activity-integrity.js` (7 test groups covering deduped UTC streaks, stale windows, malformed payloads, live single-fetch, offline cached/uncached, and partial failure). Kept `nvtop` explicitly simulated and separate.
- **Responsive Navigation, UI Isolation & Floating CLI (`css/cli.css`, `css/terminal.css`, `css/variables.css`, `js/main.js`, `js/skills-graph.js`):** Isolated `#btnViewTree`/`#btnViewGraph` (`.skills-view-btn` + `aria-pressed`) from `#contact .subject-chips .chip-btn`; added collapsible floating CLI bar (`#cliFloatToggle`/`#cliFloatOpenPill`, auto-hidden when modal or form inputs are focused); standardized mobile header to `58px` with `>=44px` touch targets; fixed Light Mode modal/overlay/body surfaces (`#FFFFFF` opaque body, `#EAEEF2` header/input row) and hid closed `.terminal-modal-overlay` with `visibility: hidden`.
- **Accessibility & Cross-Page Theme Support (`css/reset.css`, `index.html`, `about.html`, `scripts/sync-case-studies.js`, `projects/*.html`, `js/cli.js`):** Added skip-to-content links and `<main id="main-content">` across homepage, profile, and all 6 case studies; added `aria-hidden` on decorative layers, accessible `<button>` hero controls, explicit `<label for>` associations on `#contactForm`, `aria-live="off"` on `#roleText`, `role="img"` + `aria-label` on `#skillsGraphCanvas`, Light/Dark theme persistence on `about.html`, and modal focus trap, Escape/backdrop close, focus restoration, and `nvtop`/Snake cleanup. Practical WCAG 2.2 AA-oriented improvements (no formal compliance audit claimed).
- **Motion, Lifecycle & Asset Loading (`js/matrix.js`, `js/particles.js`, `js/animations.js`, `js/typewriter.js`, `js/main.js`, `index.html`):** Fixed invalid `ctx.font` in `js/matrix.js`, throttled/paused canvas and typewriter loops offscreen or when `document.hidden`, added `prefers-reduced-motion` handling (and disabled modal/toast transitions under reduced motion), fail-open scroll reveals, rAF scroll-spy and cursor follower. Replaced `css/main.css` `@import` waterfall with 5 parallel `<link>` tags and added `defer` to all 15 scripts in `index.html`.
  - Measured structural asset deltas vs Phase 5 baseline (`9a53f3b`): `@import` waterfall `5 → 0`, blocking `<script>` tags `15 → 0` (15 deferred), contribution fetch sites `2 → 1`, `index.html` `113,103 → 115,304 B`, `about.html` `30,881 → 34,408 B`, `css/` (7 files) `96,171 → 104,287 B`, `js/` (15 files) `193,994 → 222,438 B`.
- **Evidence Copy Qualifications (`js/projects-data.js`, `scripts/case-studies-data.js`, `js/cli.js`):** Qualified FlyBot IoT safety/runaway statements as simulation-tested behavior with physical hardware validation pending; distinguished Emotion Classification Engine's 16,000-sample source dataset from its 80/20 split (`12,800` train / `3,200` test); replaced `Verified Metric:` with `Documented Metric:` in CLI project entries; qualified minor absolute claims across CodeRoast, Kundali, PDF QA, and Next Word Prediction.

---

## 7. Completed in Phase 7 (Dec 2026)
- **Activity Counter & Heatmap Calendar Fix (`js/stats.js`, `css/sections.css`, `scripts/test-activity-integrity.js`):** Removed count-up `requestAnimationFrame` animation from `renderCounterValue()` so validated non-negative activity counts render synchronously (zero negative flicker, `—` on invalid/unavailable values). Added `buildHeatmapCells()` and `.cell.cell-missing` so dates omitted by the contributions API stay aligned to their true UTC weekday and display honestly as unavailable rather than shifting calendar columns. Expanded `scripts/test-activity-integrity.js` from 7 to 9 test groups.
- **Branded 1200×630 PNG Social Previews (`scripts/generate-og-previews.ps1`, `assets/og/`):** Generated 7 properly encoded `1200×630` PNG previews (`sirjan-dulal-og-v2.png` plus 6 case-study cards `case-study-<slug>-v1.png`, ~42–48 KB each) using built-in Windows `System.Drawing` (`Consolas` + `Segoe UI`), matching the terminal visual identity with zero external installs, logos, or fabricated metrics. Deleted legacy misnamed JPEG `assets/og-preview.png` (`619 KB`, `1024×1024`).
- **Page Metadata, Social Cards & Readable Headings (`index.html`, `about.html`, `css/terminal.css`, `css/case-study.css`, `scripts/case-studies-data.js`, `scripts/sync-case-studies.js`, `projects/*.html`):** Gave all 8 public HTML pages unique, descriptive AI/ML-focused `<title>` and `<meta name="description">`, complete Open Graph (`og:site_name`, `og:image:type`, `og:image:width`, `og:image:height`, `og:image:alt`) and Twitter large-image card tags (no fabricated Twitter handle), subtle `//` recruiter/crawler-readable labels on section `<h2>` headings, favicon on `about.html`, and a direct footer link to `/about`.
- **Structured Data, Canonical URLs & Sitemap (`index.html`, `about.html`, `scripts/sync-case-studies.js`, `scripts/sync-projects.js`, `js/cli.js`, `sitemap.xml`):** Replaced legacy JSON-LD with consistent `@graph` entities (`Person` `#person`, `WebSite` `#website`, `ProfilePage`, `CreativeWork`, `BreadcrumbList` matching visible `.cs-breadcrumb`), distinguishing Itahari International College (attending institution, current student) and London Metropolitan University (awarding university) without claiming employment, completed degree, or using the banner as a personal photo. Aligned canonical tags, internal links, CLI URLs, and `sitemap.xml` to verified Cloudflare `200 OK` clean URLs (`/`, `/about`, `/projects/<slug>`).
- **SEO Validation (`scripts/validate-seo.js`):** Automated checks covering all 8 pages, unique titles/descriptions, canonicals, complete OG/Twitter tags, PNG magic bytes & `1200×630` dimensions, strict JSON-LD parsing & forbidden-field guards, `sitemap.xml`, `robots.txt`, zero `noindex`, zero stale `og-preview.png` references, and untouched `resume/Sirjan_Dulal_CV.pdf`.

### Manual Post-Deployment Indexing Steps (Owner Action)
1. **Google Search Console:** Verify domain/URL-prefix ownership for `https://www.sirjan-dulal.com.np/` if not already verified, submit `https://www.sirjan-dulal.com.np/sitemap.xml`, and run **URL Inspection → Request Indexing** on `/`, `/about`, and `/projects/coderoast` after Cloudflare finishes deploying.
2. **LinkedIn Post Inspector:** Run `https://www.sirjan-dulal.com.np/`, `/about`, and key case studies through LinkedIn Post Inspector to clear cached previews and confirm `sirjan-dulal-og-v2.png` / project-specific cards render properly.
3. **Optional X / Slack / Discord Refresh:** Share or test links after propagation; versioned filenames (`-v2`, `-v1`) bypass stale CDN preview caches automatically.

---

## 8. Completed in Phase 8 — Final Audit & Production Release (Dec 2026)
- **Comprehensive Production Audit:** Verified all 8 canonical URLs (`/`, `/about`, and 6 `/projects/<slug>` case studies) returning `HTTP 200` on Cloudflare, all 8 `.html` legacy paths returning `307` to clean URLs, all 7 `1200×630` PNG social previews returning `HTTP 200` (`image/png`), `resume/Sirjan_Dulal_CV.pdf` byte-for-byte intact since commit `fcba33d` (`88,075 B`), all excluded paths (`.git/HEAD`, `AGENTS.md`, `PROJECT_CONTEXT.md`, `README.md`, `wrangler.jsonc`, `scripts/`, `.assetsignore`, removed `assets/og-preview.png`) returning `404`, `0` broken internal refs, `0` console errors, and `0` horizontal overflow across `1280×800`, `768×1024`, `360×780`, `320×568`, and `667×375`.
- **Two Confirmed Defects Fixed:**
  1. `js/cli.js` (`setTheme()`): Replaced `className = ''` with targeted removal of `theme-light`, `theme-amber`, `theme-cyan`, and `theme-matrix` so `modal-open` / `form-input-focused` are preserved when switching themes inside the open CLI modal.
  2. `js/stats.js` (`loadActivityData()`): Removed the `!force` bypass on the single-flight `inFlightPromise` guard so rapid concurrent `Retry Sync` triggers coalesce cleanly into a single request while sequential retries still re-fetch fresh data. Added Test Group 10 in `scripts/test-activity-integrity.js` (`10/10` passing).
- **Roadmap Complete:** Phases 0–8 are complete. Manual owner follow-ups remain Google Search Console sitemap/URL inspection and LinkedIn Post Inspector cache refresh.

---

## 9. Completed in Phase 9 — Identity SEO & AI Discoverability (Dec 2026)
- **Unified Public Identity (`index.html`, `about.html`, `css/sections.css`):** Preserved **Sirjan Dulal** as the primary professional name while adding **Gaurav Dulal** as an alternative public name and retaining **gyr0byte** as the developer alias. Added concise visible identity statements on the homepage (`#hero` note + `#whoami` `ALT NAME` row and bio) and About page (subtitle + `#whoami` intro).
- **Metadata & Structured Data (`index.html`, `about.html`, `sitemap.xml`, `scripts/validate-seo.js`):** Updated titles, meta descriptions, Open Graph / Twitter titles, descriptions, and image alt text, plus `ProfilePage` name/description, to naturally connect Sirjan Dulal, Gaurav Dulal, and gyr0byte. Extended the existing `Person` JSON-LD entity (`@id: https://www.sirjan-dulal.com.np/#person`) with `"alternateName": ["Gaurav Dulal", "gyr0byte"]` while preserving canonical URLs, `affiliation`, `sameAs` links, and all project/skills/education synced blocks. Updated `sitemap.xml` `<lastmod>` to `2026-12-24` for `/` and `/about` only.
- **Crawler Accessibility & Cloudflare Audit (`robots.txt`):** Added explicit `Allow: /` blocks for `Googlebot`, `Bingbot`, `OAI-SearchBot`, `PerplexityBot`, and `*` while keeping the `Sitemap:` directive. Live production probes confirmed all four crawlers receive `HTTP 200 OK` on `/robots.txt`, `/`, `/about`, and `/sitemap.xml`. Observed Cloudflare's prepended Managed `robots.txt` block (`Content-Signal: search=yes,ai-train=no,use=reference`, omitting `ai-input`, and disallowing ~28 training crawlers including `GPTBot`, `ClaudeBot`, `Claude-Web`, `anthropic-ai`, `Google-Extended`, `Applebot-Extended`, `meta-externalagent`, `GoogleOther`, `cohere-ai`, and `MistralAI-Training`); no Cloudflare production settings were changed without owner approval.
- **Validation & Guardrails:** Extended `scripts/validate-seo.js` to assert `Person.alternateName`, identity presence in titles/descriptions/visible `<main>`, `ProfilePage` parity, explicit `robots.txt` allowances, and updated `sitemap.xml` dates. Left `resume/Sirjan_Dulal_CV.pdf`, all six case studies, JS/CLI features, and GitHub/LinkedIn profile settings untouched.

---

## 10. Key Files Reference
- `index.html`: Primary landing page (terminal UI, boot sequence, projects, skills, education, stats, contact form, Gyr0shell modal)
- `about.html`: Standalone text-based profile page for crawlers & recruiters (projects, skills, and education synced via scripts)
- `projects/*.html`: Six standalone evidence-backed case studies generated from `scripts/case-studies-data.js`
- `css/case-study.css`: Shared styling for standalone case study pages
- `js/projects-data.js`: Single source of truth for the 5-tier, 9-project showcase (includes `caseStudyUrl`)
- `js/skills-data.js`: Single source of truth for skills tree, summary, and neural graph (7 categories, 83 skills)
- `js/education-data.js`: Single source of truth for degree and 4 verified certifications
- `scripts/sync-projects.js` / `scripts/sync-skills-education.js` / `scripts/sync-case-studies.js`: Deterministic HTML generators and drift checkers (`--check`)
- `assets/og/`: Branded `1200×630` PNG social previews for portfolio (`sirjan-dulal-og-v2.png`) and all 6 case studies
- `scripts/generate-og-previews.ps1`: Reusable `System.Drawing` generator for `assets/og/*.png`
- `scripts/validate-seo.js`: Automated validator for metadata, OG PNG dimensions, JSON-LD, `sitemap.xml`, and `robots.txt`
- `scripts/test-activity-integrity.js`: Unit and failure-mode verification script for `js/stats.js`
- `css/variables.css`: Color tokens and dark/amber/cyan/matrix/light theme definitions
- `css/sections.css`: Section layouts, project showcase cards, badges, responsive rules
- `css/terminal.css`: Navigation bar, terminal window chrome, traffic-light dots
- `css/cli.css`: Floating CLI bar, Gyr0shell modal, autocomplete, `nvtop` styles
- `js/main.js`: Core controller, theme toggling, scroll spy, contact form telemetry
- `js/boot.js`: Terminal boot sequence and uptime badge
- `js/typewriter.js`: Hero role switcher
- `js/skills.js` / `js/skills-graph.js`: Directory tree renderer & Canvas neural skills graph visualizer (v3.1)
- `js/stats.js`: Validated single-flight GitHub/LeetCode API sync, UTC streak math, honest caching, heatmap renderer
- `js/cli.js`: Gyr0shell v2.6.0 CLI emulator, virtual filesystem, `nvtop` demo, ASCII Snake
- `resume/Sirjan_Dulal_CV.pdf`: Current downloadable CV
- `.assetsignore` / `wrangler.jsonc`: Cloudflare Workers static assets deployment config
