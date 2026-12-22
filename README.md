# Sirjan Dulal (gyr0byte) — AI/ML Portfolio (Terminal / CLI Edition)

Personal portfolio website for **Sirjan Dulal** (`gyr0byte`), AI/ML Developer & Computing Student focused on Machine Learning, Deep Learning, NLP, Generative AI, RAG, and Agentic AI. Built with vanilla HTML, CSS, and JavaScript using a terminal-inspired interface.

Live site: https://www.sirjan-dulal.com.np/

---

## Features

- **Gyr0shell v2.6.0 Terminal Emulator**: Interactive modal CLI accessible via `Ctrl + ~`, floating input bar, or terminal window controls. Includes virtual filesystem navigation (`pwd`, `cd`, `ls`, `tree`, `cat`), tab/ghost autocomplete, `whoami`, `skills`, `projects`, `stats`, `contact`, `theme`, `audio`, `matrix`, `cowsay`, `sudo hire`, `play snake`, and a simulated `nvtop` GPU/training demo (clearly labeled as demonstration data).
- **Skills Directory Tree & Neural Network Graph**: Shared single-source dataset (`js/skills-data.js`, 7 categories, 83 skills) distinguishing **Applied in Projects** (`46`), **Foundational / Hands-on Learning** (`35`), and **Currently Learning** (`2`: `LangGraph`, `Vectorless RAG`). Powers the recruiter-scannable summary, expandable directory tree, interactive Canvas graph visualizer, `about.html`, and Gyr0shell CLI (`skills` / `skills/`).
- **Education & Certifications**: Dedicated `#education` section driven by `js/education-data.js` covering BSc (Hons) Computing (Itahari International College, London Metropolitan University) and 4 confirmed certifications (with official verification link on the Itahari International College certificate). Synced to `index.html`, `about.html`, and CLI (`education` / `certifications`).
- **Live GitHub & LeetCode Integration**: Single-flight validated fetch layer (`js/stats.js`) syncing GitHub profile, rolling-window contributions (with exact UTC streak math and real heatmap cells), and LeetCode status across Hero, `#whoami`, `#stats`, and Gyr0shell CLI (`stats`, `neofetch`, `resume.json`). Displays honest `live`, `partial`, `cached` (only after a valid fetch, with UTC timestamp), and `unavailable` states with zero fabricated fallback counts or random heatmap data.
- **Hero Canvas Particle Network & Boot Sequence**: Lightweight terminal boot sequence, glitch title, role switcher, and canvas particle network.
- **Dark / Light & Color Themes**: Supports `green` (default dark), `amber`, `cyan`, `matrix`, and `light` themes with zero-flash persistence across `index.html`, `about.html`, and all six `projects/*.html` case studies.
- **Projects Showcase & Case Studies**: Single-source dataset (`js/projects-data.js`, 5 tiers, 9 projects) deterministically synchronized to static HTML in `index.html` and `about.html` via `scripts/sync-projects.js`, loaded dynamically by the Gyr0shell CLI (`projects` command and `repositories/` virtual filesystem), and linked to six standalone static case studies (`projects/*.html`) generated from repo-audited evidence via `scripts/sync-case-studies.js`.
- **CV Integration**: Direct PDF link (`resume/Sirjan_Dulal_CV.pdf`, labeled `CV.pdf` / `Download CV`) embedded in navigation controls and `about.html`.
- **Contact System**: Web3Forms-backed contact form with email copy button, internship-oriented subject preset chips, and live character/word/read-time telemetry.
- **SEO, Social Previews & Structured Data**: Unique titles/descriptions, verified clean HTTPS canonical URLs (`/`, `/about`, `/projects/<slug>`), complete Open Graph & Twitter large-image cards backed by 7 branded `1200×630` PNGs (`assets/og/`), Schema.org `@graph` JSON-LD (`Person`, `WebSite`, `ProfilePage`, `CreativeWork`, `BreadcrumbList`), `robots.txt`, and `sitemap.xml`. Validated via `scripts/validate-seo.js`.

---

## Tech Stack

- **Frontend**: Vanilla HTML5, CSS3 (Custom Properties, Flexbox, Grid), JavaScript (ES6+)
- **APIs**: GitHub REST API, GitHub Contributions API, LeetCode Public API, Web3Forms
- **Graphics & Audio**: HTML5 Canvas API, Web Audio API
- **Hosting**: Cloudflare Workers Static Assets (`wrangler.jsonc` + `.assetsignore`)

---

## Repository Structure

```text
├── .assetsignore                # Excludes internal docs/config from Cloudflare static uploads
├── AGENTS.md                    # Agent guidelines & handover pointer
├── PROJECT_CONTEXT.md           # Project context & phased roadmap
├── README.md                    # Project documentation
├── index.html                   # Primary portfolio page
├── about.html                   # Standalone crawler/recruiter profile page
├── robots.txt                   # Crawler directives
├── sitemap.xml                  # XML sitemap
├── wrangler.jsonc               # Cloudflare Workers static assets config
├── assets/
│   ├── favicon.svg              # Terminal prompt SVG favicon (>_)
│   ├── og/                      # Branded 1200×630 PNG social previews (portfolio + 6 case studies)
│   ├── case-studies/            # Verified genuine application screenshots
│   └── project-previews/        # Architecture schematic SVGs for projects
├── projects/                    # Six standalone static case study pages (no JS required)
├── scripts/
│   ├── sync-projects.js         # Deterministic projects HTML generator/checker (--check)
│   ├── sync-skills-education.js # Deterministic skills/education generator/checker (--check)
│   ├── case-studies-data.js     # Repo-audited case study source data (6 priority projects)
│   ├── sync-case-studies.js     # Deterministic case study generator/checker (--check)
│   ├── generate-og-previews.ps1 # Generates 7 branded 1200×630 PNG social previews (System.Drawing)
│   ├── validate-seo.js          # Validates metadata, OG PNGs, JSON-LD, sitemap & robots.txt
│   └── test-activity-integrity.js # Automated unit/failure-mode tests for js/stats.js
├── css/
│   ├── case-study.css           # Standalone case study styling (dark & light themes)
│   ├── main.css                 # Master stylesheet importer
│   ├── variables.css            # Design tokens & theme overrides
│   ├── reset.css                # Base resets, scrollbars, CRT scanlines, cursor follower
│   ├── terminal.css             # Navigation header & terminal window frames
│   ├── sections.css             # Section layouts, project cards & responsive rules
│   └── cli.css                  # Terminal modal, floating CLI bar, toast & nvtop styles
├── js/
│   ├── animations.js            # IntersectionObserver scroll reveal engine
│   ├── audio.js                 # Web Audio API key click & ambient hum synthesizer
│   ├── boot.js                  # Hero boot sequence & uptime badge
│   ├── cli.js                   # Gyr0shell v2.6.0 emulator & virtual filesystem
│   ├── education-data.js        # Single source of truth for degree & 4 certifications
│   ├── main.js                  # App controller, themes, scroll spy & contact form UI
│   ├── matrix.js                # Canvas Matrix digital rain effect
│   ├── particles.js             # Hero canvas particle network
│   ├── projects-data.js         # Single source of truth for project showcase (5 tiers, 9 projects)
│   ├── projects.js              # Project link interaction hooks
│   ├── skills-data.js           # Single source of truth for skills tree & graph
│   ├── skills.js                # Interactive skills directory tree renderer
│   ├── skills-graph.js          # Interactive neural skill network graph visualizer
│   ├── stats.js                 # Validated single-flight GitHub/LeetCode sync & heatmap renderer
│   └── typewriter.js            # Hero role switcher typewriter effect
└── resume/
    └── Sirjan_Dulal_CV.pdf      # Downloadable CV document
```

---

## Running Locally

No build step or package manager is required.

```bash
git clone https://github.com/gyr0byte/Protfolio.git
cd Protfolio
npx --yes serve -l 8080 .
```

Then open `http://localhost:8080` in your browser.
