'use strict';

const fs = require('fs');
const path = require('path');
const { tiers, projects } = require('../js/projects-data.js');
const { caseStudies } = require('./case-studies-data.js');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'projects');

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Render inline `code` and **bold** safely after escaping HTML.
function formatRichText(text) {
    return escapeHtml(text)
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function getTierTitleMap() {
    const map = {};
    for (const t of tiers) map[t.id] = t.title;
    return map;
}

function renderList(items, extraClass) {
    const cls = extraClass ? `cs-list ${extraClass}` : 'cs-list';
    return `<ul class="${cls}">\n${items.map(item => `                <li>${formatRichText(item)}</li>`).join('\n')}\n            </ul>`;
}

function renderCaseStudyHtml(cs, project, prevItem, nextItem, tierTitle) {
    const statusClass = project.statusVariant === 'completed'
        ? 'cs-pill-status-completed'
        : 'cs-pill-status-prototype';

    const metricPill = project.metric
        ? `\n                <span class="cs-pill cs-pill-metric">${escapeHtml(project.metric)}</span>`
        : '';

    const tagsHtml = project.tech
        .map(t => `                <span class="cs-tag">${escapeHtml(t)}</span>`)
        .join('\n');

    const actionButtons = [
        `                <a href="${escapeHtml(project.repoUrl)}" target="_blank" rel="noopener noreferrer" class="cs-btn cs-btn-primary">${escapeHtml(project.repoLabel || 'View Repo ↗')}</a>`
    ];
    if (project.sourceUrl) {
        actionButtons.push(`                <a href="${escapeHtml(project.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="cs-btn cs-btn-secondary">${escapeHtml(project.sourceLabel || 'View Source ↗')}</a>`);
    }
    if (project.demoUrl) {
        const titleAttr = project.demoTitle ? ` title="${escapeHtml(project.demoTitle)}"` : '';
        actionButtons.push(`                <a href="${escapeHtml(project.demoUrl)}" target="_blank" rel="noopener noreferrer" class="cs-btn cs-btn-secondary"${titleAttr}>${escapeHtml(project.demoLabel || 'Live Demo ↗')}</a>`);
    }

    const visualBadgeClass = cs.visual.kind === 'screenshot' ? 'evidence-screenshot' : 'evidence-diagram';
    const visualPath = `../${cs.visual.src}`;

    const componentsHtml = cs.components.map(c => [
        `                <article class="cs-card">`,
        `                    <h3 class="cs-card-title">${formatRichText(c.title)}</h3>`,
        `                    <p class="cs-card-text">${formatRichText(c.text)}</p>`,
        `                </article>`
    ].join('\n')).join('\n');

    const tableHtml = cs.table
        ? [
            `            <div class="cs-table-wrap">`,
            `                <table class="cs-table">`,
            `                    <caption class="sr-only">${escapeHtml(cs.table.caption)}</caption>`,
            `                    <thead>`,
            `                        <tr>${cs.table.headers.map(h => `<th>${escapeHtml(h)}</th>`).join('')}</tr>`,
            `                    </thead>`,
            `                    <tbody>`,
            ...cs.table.rows.map(row => `                        <tr>${row.map(cell => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`),
            `                    </tbody>`,
            `                </table>`,
            `            </div>`
        ].join('\n')
        : '';

    const sourceLinkItems = [
        `                <li><a href="${escapeHtml(project.repoUrl)}" target="_blank" rel="noopener noreferrer" class="cs-inline-link">Repository: ${escapeHtml(project.repoUrl)} ↗</a></li>`,
        ...(project.demoUrl ? [`                <li><a href="${escapeHtml(project.demoUrl)}" target="_blank" rel="noopener noreferrer" class="cs-inline-link">Demo: ${escapeHtml(project.demoUrl)} ↗</a></li>`] : []),
        ...cs.sourceLinks.map(l => `                <li><a href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer" class="cs-inline-link">Source: ${escapeHtml(l.label)} ↗</a></li>`)
    ].join('\n');

    const prevHtml = prevItem
        ? `            <a href="/${escapeHtml(prevItem.cleanPath)}" class="cs-pager-link">\n                <span class="cs-pager-label">← Previous Case Study</span>\n                <span>${escapeHtml(prevItem.name)}</span>\n            </a>`
        : `            <a href="/#projects" class="cs-pager-link">\n                <span class="cs-pager-label">← Back</span>\n                <span>All Projects</span>\n            </a>`;

    const nextHtml = nextItem
        ? `            <a href="/${escapeHtml(nextItem.cleanPath)}" class="cs-pager-link cs-pager-link-next">\n                <span class="cs-pager-label">Next Case Study →</span>\n                <span>${escapeHtml(nextItem.name)}</span>\n            </a>`
        : `            <a href="/#projects" class="cs-pager-link cs-pager-link-next">\n                <span class="cs-pager-label">Explore More →</span>\n                <span>All Projects</span>\n            </a>`;

    const canonicalPath = '/' + project.caseStudyUrl.replace(/\.html$/, '');
    const canonicalUrl = `https://www.sirjan-dulal.com.np${canonicalPath}`;
    const ogImagePath = cs.ogImage || 'assets/og/sirjan-dulal-og-v2.png';
    const ogImageUrl = `https://www.sirjan-dulal.com.np/${ogImagePath}`;
    const ogImageAlt = cs.ogImageAlt || `${project.name} case study by Sirjan Dulal (gyr0byte)`;
    const pageTitle = cs.seoTitle || `${project.name} — Case Study | Sirjan Dulal (gyr0byte)`;

    const jsonLd = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'CreativeWork',
                '@id': `${canonicalUrl}#case-study`,
                url: canonicalUrl,
                name: project.name,
                headline: pageTitle,
                description: cs.metaDescription,
                inLanguage: 'en',
                isPartOf: { '@id': 'https://www.sirjan-dulal.com.np/#website' },
                author: { '@id': 'https://www.sirjan-dulal.com.np/#person' },
                image: {
                    '@type': 'ImageObject',
                    url: ogImageUrl,
                    width: 1200,
                    height: 630
                },
                keywords: project.tech,
                codeRepository: project.repoUrl
            },
            {
                '@type': 'BreadcrumbList',
                '@id': `${canonicalUrl}#breadcrumb`,
                itemListElement: [
                    {
                        '@type': 'ListItem',
                        position: 1,
                        name: 'Home',
                        item: 'https://www.sirjan-dulal.com.np/'
                    },
                    {
                        '@type': 'ListItem',
                        position: 2,
                        name: 'Projects',
                        item: 'https://www.sirjan-dulal.com.np/#projects'
                    },
                    {
                        '@type': 'ListItem',
                        position: 3,
                        name: project.name,
                        item: canonicalUrl
                    }
                ]
            }
        ]
    }, null, 6).replace(/\n/g, '\n    ');

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(pageTitle)}</title>
    <meta name="description" content="${escapeHtml(cs.metaDescription)}">
    <meta name="author" content="Sirjan Dulal">
    <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}">

    <meta property="og:type" content="article">
    <meta property="og:site_name" content="Sirjan Dulal (gyr0byte)">
    <meta property="og:title" content="${escapeHtml(pageTitle)}">
    <meta property="og:description" content="${escapeHtml(cs.metaDescription)}">
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
    <meta property="og:image" content="${escapeHtml(ogImageUrl)}">
    <meta property="og:image:type" content="image/png">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${escapeHtml(ogImageAlt)}">

    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escapeHtml(pageTitle)}">
    <meta name="twitter:description" content="${escapeHtml(cs.metaDescription)}">
    <meta name="twitter:image" content="${escapeHtml(ogImageUrl)}">
    <meta name="twitter:image:alt" content="${escapeHtml(ogImageAlt)}">

    <script type="application/ld+json">
    ${jsonLd}
    </script>

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700;800&display=swap" rel="stylesheet">

    <script>
        try {
            if (localStorage.getItem('portfolio_theme_mode') === 'light') {
                document.documentElement.classList.add('theme-light');
            }
        } catch (e) {}
    </script>

    <link rel="stylesheet" href="../css/variables.css">
    <link rel="stylesheet" href="../css/reset.css">
    <link rel="stylesheet" href="../css/terminal.css">
    <link rel="stylesheet" href="../css/case-study.css">
</head>
<body class="cs-page">
    <a href="#main-content" class="skip-link">Skip to main content</a>
    <header class="cs-header">
        <a href="/" class="nav-logo" aria-label="Sirjan Dulal home">
            <span>&gt;</span> gyr0byte_<span class="blink-cursor" aria-hidden="true"></span>
        </a>
        <nav class="cs-header-nav" aria-label="Case study navigation">
            <a href="/#projects" class="cs-nav-link cs-nav-link-back">← Projects</a>
            <a href="/about" class="cs-nav-link">About</a>
            <a href="/resume/Sirjan_Dulal_CV.pdf" target="_blank" rel="noopener noreferrer" class="cs-nav-link cs-nav-link-cv">Download CV</a>
            <button type="button" class="cs-theme-btn" id="themeToggleBtn" aria-label="Switch to Light Mode" title="Switch to Light Mode">🌙</button>
        </nav>
    </header>

    <main class="cs-container" id="main-content">
        <nav class="cs-breadcrumb" aria-label="Breadcrumb">
            <span class="prompt-user">sirjan@gyr0byte:~$</span>
            <a href="/">Home</a> /
            <a href="/#projects">Projects</a> /
            <span>${escapeHtml(project.name)}</span>
        </nav>

        <header class="cs-hero">
            <div class="cs-meta-strip">
                <span class="cs-pill cs-pill-tier">${escapeHtml(project.order)} // ${escapeHtml(tierTitle)}</span>
                <span class="cs-pill ${statusClass}">${escapeHtml(project.status)}</span>${metricPill}
            </div>
            <h1 class="cs-title">${escapeHtml(project.name)}</h1>
            <p class="cs-ownership">${escapeHtml(project.ownership)}</p>
            <p class="cs-lead">${escapeHtml(project.summary)}</p>
            <div class="cs-tags" aria-label="Technologies">
${tagsHtml}
            </div>
            <div class="cs-actions">
${actionButtons.join('\n')}
            </div>
        </header>

        <figure class="cs-visual-card">
            <div class="cs-visual-bar">
                <span class="cs-evidence-badge ${visualBadgeClass}">${escapeHtml(cs.visual.badge)}</span>
                <span>${escapeHtml(cs.visual.src)}</span>
            </div>
            <div class="cs-visual-frame">
                <img src="${escapeHtml(visualPath)}"
                     alt="${escapeHtml(cs.visual.alt)}"
                     width="${cs.visual.width}"
                     height="${cs.visual.height}"
                     decoding="async">
            </div>
            <figcaption class="cs-visual-caption">${escapeHtml(cs.visual.caption)}</figcaption>
        </figure>

        <section class="cs-section" id="overview">
            <h2 class="cs-section-heading"><span class="prompt-user">$</span> cat overview.md <span class="cs-heading-label">// Overview</span></h2>
${cs.overview.map(p => `            <p class="cs-prose">${formatRichText(p)}</p>`).join('\n')}
        </section>

        <section class="cs-section" id="role">
            <h2 class="cs-section-heading"><span class="prompt-user">$</span> cat role.md <span class="cs-heading-label">// Role &amp; Contribution</span></h2>
            ${renderList(cs.role)}
        </section>

        <section class="cs-section" id="architecture">
            <h2 class="cs-section-heading"><span class="prompt-user">$</span> cat architecture.md <span class="cs-heading-label">// Architecture</span></h2>
            <pre class="cs-pipeline" tabindex="0" aria-label="System architecture pipeline">${escapeHtml(cs.pipeline)}</pre>
            <div class="cs-grid-2">
${componentsHtml}
            </div>
        </section>

        <section class="cs-section" id="decisions">
            <h2 class="cs-section-heading"><span class="prompt-user">$</span> cat decisions.md <span class="cs-heading-label">// Key Decisions</span></h2>
            ${renderList(cs.decisions)}
        </section>

        <section class="cs-section" id="evidence">
            <h2 class="cs-section-heading"><span class="prompt-user">$</span> cat evidence.md <span class="cs-heading-label">// Evidence &amp; Results</span></h2>
            ${renderList(cs.evidence)}
${tableHtml}
            <div class="cs-callout">
                <strong>${escapeHtml(cs.callout.title)}:</strong> ${formatRichText(cs.callout.text)}
            </div>
        </section>

        <section class="cs-section" id="limitations">
            <h2 class="cs-section-heading"><span class="prompt-user">$</span> cat limitations.md <span class="cs-heading-label">// Limitations &amp; Status</span></h2>
            ${renderList(cs.limitations, 'cs-list-muted')}
        </section>

        <section class="cs-section" id="links">
            <h2 class="cs-section-heading"><span class="prompt-user">$</span> ls links/ <span class="cs-heading-label">// Repository &amp; Links</span></h2>
            <ul class="cs-list">
${sourceLinkItems}
            </ul>
        </section>

        <nav class="cs-pager" aria-label="Case study pagination">
${prevHtml}
${nextHtml}
        </nav>
    </main>

    <footer class="cs-footer">
        <p>&copy; 2025–2026 Sirjan Dulal (gyr0byte) · <a href="/#projects" class="cs-inline-link">Back to Portfolio</a> · <a href="/about" class="cs-inline-link">Profile</a></p>
    </footer>

    <script>
        (function() {
            var btn = document.getElementById('themeToggleBtn');
            function applyTheme(isLight) {
                document.documentElement.classList.toggle('theme-light', isLight);
                document.body.classList.toggle('theme-light', isLight);
                if (btn) {
                    btn.textContent = isLight ? '☀️' : '🌙';
                    btn.setAttribute('aria-label', isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode');
                    btn.setAttribute('title', isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode');
                }
            }
            var initialLight = false;
            try {
                initialLight = localStorage.getItem('portfolio_theme_mode') === 'light';
            } catch (e) {}
            applyTheme(initialLight);
            if (btn) {
                btn.addEventListener('click', function() {
                    var nextLight = !document.body.classList.contains('theme-light');
                    try {
                        localStorage.setItem('portfolio_theme_mode', nextLight ? 'light' : 'dark');
                    } catch (e) {}
                    applyTheme(nextLight);
                });
            }
        })();
    </script>
</body>
</html>
`;
}

function main() {
    const checkOnly = process.argv.includes('--check');
    const projectMap = new Map(projects.map(p => [p.id, p]));
    const tierTitleMap = getTierTitleMap();
    const errors = [];

    if (caseStudies.length !== 6) {
        errors.push(`Expected 6 case studies, found ${caseStudies.length}.`);
    }

    const expectedOutputs = [];
    for (let i = 0; i < caseStudies.length; i++) {
        const cs = caseStudies[i];
        const project = projectMap.get(cs.projectId);
        if (!project) {
            errors.push(`Unknown projectId in case-studies-data.js: ${cs.projectId}`);
            continue;
        }
        if (!project.caseStudyUrl) {
            errors.push(`Project '${project.id}' is missing caseStudyUrl in js/projects-data.js`);
            continue;
        }
        const assetPath = path.join(ROOT, cs.visual.src);
        if (!fs.existsSync(assetPath)) {
            errors.push(`Missing case study visual asset: ${cs.visual.src} (${cs.projectId})`);
        }
        if (cs.ogImage && !fs.existsSync(path.join(ROOT, cs.ogImage))) {
            errors.push(`Missing case study OG preview asset: ${cs.ogImage} (${cs.projectId})`);
        }
        const fileName = path.basename(project.caseStudyUrl);
        const cleanPath = project.caseStudyUrl.replace(/\.html$/, '');
        expectedOutputs.push({ cs, project, fileName, cleanPath, targetPath: path.join(ROOT, project.caseStudyUrl) });
    }

    if (errors.length) {
        console.error('Case study validation failed:');
        for (const err of errors) console.error(`  - ${err}`);
        process.exit(1);
    }

    const forbiddenTokens = [
        'OOP Purity Analyzer',
        'Tübingen',
        'D:\\',
        'C:\\',
        'sentiment-analysis-me.streamlit.app',
        'GPA'
    ];

    if (!checkOnly && !fs.existsSync(OUT_DIR)) {
        fs.mkdirSync(OUT_DIR, { recursive: true });
    }

    let outOfSync = false;
    for (let i = 0; i < expectedOutputs.length; i++) {
        const entry = expectedOutputs[i];
        const prevItem = i > 0 ? { cleanPath: expectedOutputs[i - 1].cleanPath, name: expectedOutputs[i - 1].project.name } : null;
        const nextItem = i < expectedOutputs.length - 1 ? { cleanPath: expectedOutputs[i + 1].cleanPath, name: expectedOutputs[i + 1].project.name } : null;
        const tierTitle = tierTitleMap[entry.project.tier] || entry.project.tier.toUpperCase();
        const html = renderCaseStudyHtml(entry.cs, entry.project, prevItem, nextItem, tierTitle);

        for (const token of forbiddenTokens) {
            if (html.includes(token)) {
                console.error(`Forbidden token '${token}' found in generated ${entry.project.caseStudyUrl}`);
                process.exit(1);
            }
        }

        if (checkOnly) {
            if (!fs.existsSync(entry.targetPath)) {
                console.error(`Missing generated case study: ${path.relative(ROOT, entry.targetPath)}`);
                outOfSync = true;
            } else {
                const current = fs.readFileSync(entry.targetPath, 'utf8');
                if (current.replace(/\r\n/g, '\n') !== html.replace(/\r\n/g, '\n')) {
                    console.error(`Out of sync: ${path.relative(ROOT, entry.targetPath)}`);
                    outOfSync = true;
                }
            }
        } else {
            fs.writeFileSync(entry.targetPath, html, 'utf8');
            console.log(`Generated: ${path.relative(ROOT, entry.targetPath)}`);
        }
    }

    if (checkOnly) {
        if (outOfSync) process.exit(1);
        console.log(`OK: All ${expectedOutputs.length} case study pages and referenced visual assets are in sync.`);
    }
}

main();
