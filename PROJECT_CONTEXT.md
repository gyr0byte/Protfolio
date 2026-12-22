# Portfolio Context & Memory Handover
**Repository:** `D:\Python\Protfolio`
**Live Site:** https://www.sirjan-dulal.com.np/
**Owner:** Sirjan Dulal (`gyr0byte`)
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

## 4. Planned Roadmap (Phases 4–7)
- **Phase 4:** Skills directory/graph alignment and dynamic CLI skills sync with `window.SKILLS_DATA`.
- **Phase 5:** Case studies, real application screenshot assets, and education/certifications section design.
- **Phase 6:** Comprehensive accessibility, mobile responsiveness, and performance fixes (e.g. `.chip-btn` collision, light-mode drawer/modal overrides, `var(--text)` bug, duplicate contributions API fetch, off-screen canvas throttling, `prefers-reduced-motion`).
- **Phase 7:** Replace `assets/og-preview.png` (currently legacy `GAURAV_DULAL` 1024×1024 JPEG with `.png` extension; does not match `1200x630` OG metadata) and finalize deployment verification.

---

## 5. Key Files Reference
- `index.html`: Primary landing page (terminal UI, boot sequence, skills, projects, stats, contact form, Gyr0shell modal)
- `about.html`: Standalone text-based profile page for crawlers & recruiters (projects synced via `scripts/sync-projects.js`)
- `js/projects-data.js`: Single source of truth for the 5-tier, 9-project showcase
- `scripts/sync-projects.js`: Deterministic HTML generator and drift checker (`node scripts/sync-projects.js --check`)
- `css/variables.css`: Color tokens and dark/amber/cyan/matrix/light theme definitions
- `css/sections.css`: Section layouts, project showcase cards, badges, responsive rules
- `css/terminal.css`: Navigation bar, terminal window chrome, traffic-light dots
- `css/cli.css`: Floating CLI bar, Gyr0shell modal, autocomplete, `nvtop` styles
- `js/main.js`: Core controller, theme toggling, scroll spy, contact form telemetry
- `js/boot.js`: Terminal boot sequence and uptime badge
- `js/typewriter.js`: Hero role switcher
- `js/skills-data.js`: Single source of truth for skills tree and neural graph (7 categories, 76 skills)
- `js/skills.js` / `js/skills-graph.js`: Directory tree renderer & Canvas neural skills graph visualizer
- `js/stats.js`: GitHub/LeetCode live API sync, streak calculation, lazy heatmap
- `js/cli.js`: Gyr0shell v2.6.0 CLI emulator, virtual filesystem, `nvtop` demo, ASCII Snake
- `resume/Sirjan_Dulal_CV.pdf`: Current downloadable CV
- `.assetsignore` / `wrangler.jsonc`: Cloudflare Workers static assets deployment config
