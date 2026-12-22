'use strict';

const fs = require('fs');
const path = require('path');
const { tiers, projects } = require('../js/projects-data.js');

const ROOT = path.resolve(__dirname, '..');
const INDEX_PATH = path.join(ROOT, 'index.html');
const ABOUT_PATH = path.join(ROOT, 'about.html');

const INDEX_START = '<!-- PROJECTS:START -->';
const INDEX_END = '<!-- PROJECTS:END -->';
const ABOUT_START = '<!-- REPOSITORIES:START -->';
const ABOUT_END = '<!-- REPOSITORIES:END -->';

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function renderTechTags(tech, label, indent) {
    const items = tech.map((t) => `${indent}    <span class="tag">${escapeHtml(t)}</span>`).join('\n');
    return `${indent}<div class="tech-tags" aria-label="${escapeHtml(label)} technologies">\n${items}\n${indent}</div>`;
}

function renderHighlights(highlights, indent) {
    const items = highlights.map((h) => `${indent}    <li>${escapeHtml(h)}</li>`).join('\n');
    return `${indent}<ul class="project-highlights">\n${items}\n${indent}</ul>`;
}

function renderMetaRow(project, indent) {
    const parts = [];
    if (project.ownership) {
        parts.push(`${indent}    <span class="project-ownership">${escapeHtml(project.ownership)}</span>`);
    }
    if (project.metric) {
        parts.push(`${indent}    <span class="project-metric-pill">${escapeHtml(project.metric)}</span>`);
    }
    if (!parts.length) return '';
    return `${indent}<div class="project-meta-row">\n${parts.join('\n')}\n${indent}</div>`;
}

function renderFootnote(project, indent) {
    if (!project.footnote) return '';
    return `${indent}<p class="project-footnote">${escapeHtml(project.footnote)}</p>`;
}

function renderRelatedNote(project, indent) {
    if (!project.relatedRepo) return '';
    const r = project.relatedRepo;
    return [
        `${indent}<div class="project-related-note">`,
        `${indent}    <span class="project-related-label">${escapeHtml(r.label)}:</span>`,
        `${indent}    <a href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer" class="project-related-link">${escapeHtml(r.name)} ↗</a>`,
        `${indent}    <span class="project-related-detail">— ${escapeHtml(r.note)}</span>`,
        `${indent}</div>`
    ].join('\n');
}

function renderLinks(project, indent, primaryRepo, compactBtn) {
    const repoClasses = ['btn-link'];
    if (primaryRepo) repoClasses.push('btn-primary');
    if (compactBtn) repoClasses.push('btn-compact');

    const secondaryClasses = ['btn-link'];
    if (compactBtn) secondaryClasses.push('btn-compact');

    const links = [];
    if (project.caseStudyUrl) {
        const csClasses = ['btn-link', 'btn-case-study'];
        if (compactBtn) csClasses.push('btn-compact');
        const csHref = '/' + project.caseStudyUrl.replace(/\.html$/, '');
        links.push(`${indent}    <a href="${escapeHtml(csHref)}" class="${csClasses.join(' ')}">View Case Study →</a>`);
    }
    links.push(`${indent}    <a href="${escapeHtml(project.repoUrl)}" target="_blank" rel="noopener noreferrer" class="${repoClasses.join(' ')}">${escapeHtml(project.repoLabel || 'View Repo ↗')}</a>`);
    if (project.sourceUrl) {
        links.push(`${indent}    <a href="${escapeHtml(project.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="${secondaryClasses.join(' ')}">${escapeHtml(project.sourceLabel || 'View Source ↗')}</a>`);
    }
    if (project.demoUrl) {
        const titleAttr = project.demoTitle ? ` title="${escapeHtml(project.demoTitle)}"` : '';
        links.push(`${indent}    <a href="${escapeHtml(project.demoUrl)}" target="_blank" rel="noopener noreferrer" class="${secondaryClasses.join(' ')}"${titleAttr}>${escapeHtml(project.demoLabel || 'Live Demo ↗')}</a>`);
    }
    return `${indent}<div class="project-links">\n${links.join('\n')}\n${indent}</div>`;
}

function renderVisual(visual, extraClass, indent) {
    if (!visual) return '';
    const cls = extraClass ? `project-visual-frame ${extraClass}` : 'project-visual-frame';
    const caption = visual.caption
        ? `\n${indent}    <figcaption class="visual-caption">${escapeHtml(visual.caption)}</figcaption>`
        : '';
    return [
        `${indent}<figure class="${cls}">`,
        `${indent}    <img src="${escapeHtml(visual.src)}"`,
        `${indent}         alt="${escapeHtml(visual.alt)}"`,
        `${indent}         width="640" height="380" loading="lazy" decoding="async">${caption}`,
        `${indent}</figure>`
    ].join('\n');
}

function renderCardBody(project, options, indent) {
    const blocks = [
        `${indent}<div class="project-topline">`,
        `${indent}    <span class="project-index">${escapeHtml(project.order)} // ${escapeHtml(options.indexLabel)}</span>`,
        `${indent}    <span class="project-status status-${escapeHtml(project.statusVariant)}">${escapeHtml(project.status)}</span>`,
        `${indent}</div>`,
        `${indent}<h4 class="project-name">${escapeHtml(project.name)}</h4>`,
        renderMetaRow(project, indent),
        `${indent}<p class="project-summary">${escapeHtml(project.summary)}</p>`,
        renderTechTags(project.tech, project.name, indent),
        renderHighlights(project.highlights, indent),
        renderRelatedNote(project, indent),
        renderFootnote(project, indent),
        renderLinks(project, indent, Boolean(options.primaryRepo), Boolean(options.compactBtn))
    ].filter(Boolean);

    return blocks.join('\n');
}

function renderIndexCard(project, mode) {
    const baseIndent = mode.indent;
    const innerIndent = baseIndent + '    ';
    const indexLabelMap = {
        flagship: 'FLAGSHIP',
        featured: 'ACTIVE',
        selectedLead: 'NLP · ENSEMBLE',
        selected: 'AI/ML APP',
        learning: 'LEARNING',
        other: 'ENGINEERING'
    };

    if (mode.split) {
        const cardClass = mode.className;
        const bodyIndent = innerIndent + '    ';
        return [
            `${baseIndent}<!-- ${escapeHtml(project.order)} — ${escapeHtml(project.name)} -->`,
            `${baseIndent}<article class="project-card ${cardClass}" id="project-${escapeHtml(project.id)}">`,
            `${innerIndent}<div class="project-split${mode.reverse ? ' project-split-reverse' : ''}${mode.compactSplit ? ' project-split-compact' : ''}">`,
            `${bodyIndent}<div class="project-body">`,
            renderCardBody(project, {
                indexLabel: indexLabelMap[mode.kind],
                primaryRepo: mode.primaryRepo,
                compactBtn: mode.compactBtn
            }, bodyIndent + '    '),
            `${bodyIndent}</div>`,
            renderVisual(project.visual, mode.visualClass || '', bodyIndent),
            `${innerIndent}</div>`,
            `${baseIndent}</article>`
        ].join('\n');
    }

    const parts = [
        `${baseIndent}<!-- ${escapeHtml(project.order)} — ${escapeHtml(project.name)} -->`,
        `${baseIndent}<article class="project-card ${mode.className}" id="project-${escapeHtml(project.id)}">`
    ];
    if (project.visual) {
        parts.push(renderVisual(project.visual, mode.visualClass || '', innerIndent));
    }
    parts.push(`${innerIndent}<div class="project-body">`);
    parts.push(renderCardBody(project, {
        indexLabel: indexLabelMap[mode.kind],
        primaryRepo: mode.primaryRepo,
        compactBtn: mode.compactBtn
    }, innerIndent + '    '));
    parts.push(`${innerIndent}</div>`);
    parts.push(`${baseIndent}</article>`);
    return parts.join('\n');
}

function generateIndexProjectsHtml() {
    const byTier = new Map();
    for (const tier of tiers) {
        byTier.set(tier.id, []);
    }
    for (const project of projects) {
        if (!byTier.has(project.tier)) {
            throw new Error(`Unknown tier '${project.tier}' for project '${project.id}'`);
        }
        byTier.get(project.tier).push(project);
    }

    const tierBlocks = [];

    for (const tier of tiers) {
        const list = byTier.get(tier.id);
        const header = [
            `                <div class="projects-tier projects-tier-${escapeHtml(tier.id)}">`,
            `                    <div class="projects-tier-header">`,
            `                        <span class="prompt-user" aria-hidden="true">$</span>`,
            `                        <h3 class="projects-tier-title">${escapeHtml(tier.title)}</h3>`,
            `                        <span class="projects-tier-sub">${escapeHtml(tier.subtitle)}</span>`,
            `                    </div>`
        ];

        const body = [];

        if (tier.id === 'flagship') {
            for (const p of list) {
                body.push(renderIndexCard(p, {
                    kind: 'flagship',
                    className: 'project-card-flagship',
                    split: Boolean(p.visual),
                    primaryRepo: true,
                    indent: '                    '
                }));
            }
        } else if (tier.id === 'featured') {
            body.push('                    <div class="projects-featured-grid">');
            for (const p of list) {
                body.push(renderIndexCard(p, {
                    kind: 'featured',
                    className: 'project-card-featured',
                    indent: '                        '
                }));
            }
            body.push('                    </div>');
        } else if (tier.id === 'selected') {
            const lead = list[0];
            const rest = list.slice(1);
            if (lead) {
                body.push(renderIndexCard(lead, {
                    kind: 'selectedLead',
                    className: 'project-card-selected-lead',
                    split: Boolean(lead.visual),
                    compactSplit: true,
                    visualClass: 'project-visual-compact',
                    indent: '                    '
                }));
            }
            if (rest.length) {
                body.push('                    <div class="projects-selected-grid">');
                for (const p of rest) {
                    body.push(renderIndexCard(p, {
                        kind: 'selected',
                        className: 'project-card-selected',
                        compactBtn: true,
                        indent: '                        '
                    }));
                }
                body.push('                    </div>');
            }
        } else if (tier.id === 'learning') {
            body.push('                    <div class="projects-learning-grid">');
            for (const p of list) {
                body.push(renderIndexCard(p, {
                    kind: 'learning',
                    className: 'project-card-learning',
                    visualClass: 'project-visual-learning',
                    compactBtn: true,
                    indent: '                        '
                }));
            }
            body.push('                    </div>');
        } else if (tier.id === 'other') {
            for (const p of list) {
                body.push(renderIndexCard(p, {
                    kind: 'other',
                    className: 'project-card-other',
                    compactBtn: true,
                    indent: '                    '
                }));
            }
        }

        tierBlocks.push([...header, ...body, '                </div>'].join('\n'));
    }

    return tierBlocks.join('\n\n');
}

function generateAboutReposHtml() {
    const byTier = new Map();
    for (const tier of tiers) {
        byTier.set(tier.id, []);
    }
    for (const project of projects) {
        byTier.get(project.tier).push(project);
    }

    const blocks = [];
    for (const tier of tiers) {
        const list = byTier.get(tier.id);
        const lines = [
            `    <h3 class="repo-tier-title">${escapeHtml(tier.title)}</h3>`,
            `    <ul class="repo-list">`
        ];

        for (const p of list) {
            const metaParts = [p.status, p.ownership];
            if (p.metric) metaParts.push(p.metric);

            lines.push(`        <li class="repo-item">`);
            lines.push(`            <div class="repo-header"><strong>${escapeHtml(p.order)}. <a href="${escapeHtml(p.repoUrl)}">${escapeHtml(p.name)}</a></strong></div>`);
            lines.push(`            <p class="repo-meta">${escapeHtml(metaParts.join(' · '))}</p>`);
            lines.push(`            <p>${escapeHtml(p.summary)}</p>`);
            lines.push(`            <ul class="repo-highlights">`);
            for (const h of p.highlights) {
                lines.push(`                <li>${escapeHtml(h)}</li>`);
            }
            lines.push(`            </ul>`);
            if (p.relatedRepo) {
                lines.push(`            <p class="repo-note">${escapeHtml(p.relatedRepo.label)}: <a href="${escapeHtml(p.relatedRepo.url)}">${escapeHtml(p.relatedRepo.name)}</a> — ${escapeHtml(p.relatedRepo.note)}</p>`);
            }
            if (p.footnote) {
                lines.push(`            <p class="repo-note">${escapeHtml(p.footnote)}</p>`);
            }
            const linkItems = [];
            if (p.caseStudyUrl) {
                const csHref = '/' + p.caseStudyUrl.replace(/\.html$/, '');
                linkItems.push(`<a href="${escapeHtml(csHref)}">View Case Study</a>`);
            }
            linkItems.push(`<a href="${escapeHtml(p.repoUrl)}">${escapeHtml(p.repoLabel.replace(/\s*↗$/, ''))}</a>`);
            if (p.sourceUrl) {
                linkItems.push(`<a href="${escapeHtml(p.sourceUrl)}">${escapeHtml(p.sourceLabel.replace(/\s*↗$/, ''))}</a>`);
            }
            if (p.demoUrl) {
                linkItems.push(`<a href="${escapeHtml(p.demoUrl)}">${escapeHtml(p.demoLabel.replace(/\s*↗$/, ''))}</a>`);
            }
            lines.push(`            <p class="repo-links">${linkItems.join(' · ')}</p>`);
            lines.push(`        </li>`);
        }

        lines.push(`    </ul>`);
        blocks.push(lines.join('\n'));
    }

    return blocks.join('\n\n');
}

function replaceBlock(content, startMarker, endMarker, generated, filePath) {
    const startIdx = content.indexOf(startMarker);
    const endIdx = content.indexOf(endMarker);
    if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
        throw new Error(`Missing or invalid markers (${startMarker} / ${endMarker}) in ${filePath}`);
    }
    const before = content.slice(0, startIdx + startMarker.length);
    const after = content.slice(endIdx);
    const newline = content.includes('\r\n') ? '\r\n' : '\n';
    const normalizedGenerated = generated.replace(/\r?\n/g, newline);
    return `${before}${newline}${normalizedGenerated}${newline}${after}`;
}

function validateDataset() {
    const errors = [];

    if (projects.length !== 9) {
        errors.push(`Expected 9 projects, found ${projects.length}.`);
    }

    for (const p of projects) {
        if (p.caseStudyUrl) {
            const csPath = path.join(ROOT, p.caseStudyUrl);
            if (!fs.existsSync(csPath)) {
                errors.push(`Missing case study page: ${p.caseStudyUrl} (${p.id})`);
            }
        }
        if (p.visual && p.visual.src) {
            const assetPath = path.join(ROOT, p.visual.src);
            if (!fs.existsSync(assetPath)) {
                errors.push(`Missing project preview asset: ${p.visual.src} (${p.id})`);
            }
        }
        if (p.id === 'generative-ai-experiments') {
            if (p.tech.some((t) => /langgraph/i.test(t))) {
                errors.push('LangGraph must not be listed in Generative AI Experiments tech tags.');
            }
        }
    }

    const serialized = JSON.stringify({ tiers, projects });
    const forbidden = [
        'OOP Purity Analyzer',
        'sentiment-analysis-me.streamlit.app',
        'Tübingen'
    ];
    for (const token of forbidden) {
        if (serialized.includes(token)) {
            errors.push(`Forbidden stale token found in project dataset: ${token}`);
        }
    }

    return errors;
}

function main() {
    const checkOnly = process.argv.includes('--check');
    const datasetErrors = validateDataset();
    if (datasetErrors.length) {
        console.error('Project dataset validation failed:');
        for (const err of datasetErrors) {
            console.error(`  - ${err}`);
        }
        process.exit(1);
    }

    const indexHtml = fs.readFileSync(INDEX_PATH, 'utf8');
    const aboutHtml = fs.readFileSync(ABOUT_PATH, 'utf8');

    const hasIndexMarkers = indexHtml.includes(INDEX_START) && indexHtml.includes(INDEX_END);
    const hasAboutMarkers = aboutHtml.includes(ABOUT_START) && aboutHtml.includes(ABOUT_END);

    const targets = [];
    if (hasIndexMarkers || checkOnly) {
        if (!hasIndexMarkers) {
            throw new Error(`Missing sync markers in ${INDEX_PATH}`);
        }
        targets.push({
            filePath: INDEX_PATH,
            current: indexHtml,
            next: replaceBlock(indexHtml, INDEX_START, INDEX_END, generateIndexProjectsHtml(), INDEX_PATH)
        });
    }
    if (hasAboutMarkers || checkOnly) {
        if (!hasAboutMarkers) {
            throw new Error(`Missing sync markers in ${ABOUT_PATH}`);
        }
        targets.push({
            filePath: ABOUT_PATH,
            current: aboutHtml,
            next: replaceBlock(aboutHtml, ABOUT_START, ABOUT_END, generateAboutReposHtml(), ABOUT_PATH)
        });
    }

    if (checkOnly) {
        let outOfSync = false;
        for (const t of targets) {
            if (t.current !== t.next) {
                console.error(`Out of sync: ${path.relative(ROOT, t.filePath)}`);
                outOfSync = true;
            }
        }
        if (outOfSync) {
            process.exit(1);
        }
        console.log('OK: Project showcase data, assets, index.html, and about.html are in sync.');
        return;
    }

    for (const t of targets) {
        if (t.current !== t.next) {
            fs.writeFileSync(t.filePath, t.next, 'utf8');
            console.log(`Updated: ${path.relative(ROOT, t.filePath)}`);
        } else {
            console.log(`Unchanged: ${path.relative(ROOT, t.filePath)}`);
        }
    }
}

main();
