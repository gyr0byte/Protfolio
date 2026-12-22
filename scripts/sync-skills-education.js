'use strict';

const fs = require('fs');
const path = require('path');
const skillsData = require('../js/skills-data.js');
const educationData = require('../js/education-data.js');
const projectsData = require('../js/projects-data.js');

const ROOT = path.resolve(__dirname, '..');
const INDEX_PATH = path.join(ROOT, 'index.html');
const ABOUT_PATH = path.join(ROOT, 'about.html');

const INDEX_SKILLS_SUMMARY_START = '<!-- SKILLS_SUMMARY:START -->';
const INDEX_SKILLS_SUMMARY_END = '<!-- SKILLS_SUMMARY:END -->';
const INDEX_SKILLS_TREE_START = '<!-- SKILLS_TREE_STATIC:START -->';
const INDEX_SKILLS_TREE_END = '<!-- SKILLS_TREE_STATIC:END -->';
const INDEX_EDU_START = '<!-- EDUCATION:START -->';
const INDEX_EDU_END = '<!-- EDUCATION:END -->';

const ABOUT_SKILLS_START = '<!-- SKILLS:START -->';
const ABOUT_SKILLS_END = '<!-- SKILLS:END -->';
const ABOUT_EDU_START = '<!-- EDUCATION:START -->';
const ABOUT_EDU_END = '<!-- EDUCATION:END -->';

const EXPECTED_CATEGORY_IDS = ['ml', 'dl_nlp', 'genai', 'lang', 'backend', 'testing', 'math'];

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function buildProjectMap() {
    const map = {};
    for (const p of projectsData.projects) {
        map[p.id] = p.name;
    }
    return map;
}

function buildSkillMap() {
    const map = {};
    for (const cat of skillsData.categories) {
        for (const sk of cat.skills) {
            map[sk.id] = sk;
        }
    }
    return map;
}

function validateData() {
    const errors = [];
    const catIds = skillsData.categories.map(c => c.id);
    if (catIds.join(',') !== EXPECTED_CATEGORY_IDS.join(',')) {
        errors.push(`Category IDs mismatch. Expected ${EXPECTED_CATEGORY_IDS.join(', ')}, got ${catIds.join(', ')}`);
    }

    const skillIds = new Set();
    const projectIds = new Set(projectsData.projects.map(p => p.id));

    for (const cat of skillsData.categories) {
        for (const sk of cat.skills) {
            if (skillIds.has(sk.id)) {
                errors.push(`Duplicate skill ID: ${sk.id}`);
            }
            skillIds.add(sk.id);
            if (!skillsData.stages[sk.stage]) {
                errors.push(`Invalid stage '${sk.stage}' for skill '${sk.id}'`);
            }
            for (const ev of (sk.evidence || [])) {
                if (!projectIds.has(ev)) {
                    errors.push(`Invalid project evidence '${ev}' on skill '${sk.id}'`);
                }
            }
        }
    }

    for (const [src, tgt] of skillsData.conceptualLinks) {
        if (!skillIds.has(src) || !skillIds.has(tgt)) {
            errors.push(`Invalid conceptualLink: ['${src}', '${tgt}']`);
        }
    }

    for (const id of ['langgraph', 'vectorless-rag']) {
        const sk = skillsData.getSkillById(id);
        if (!sk || sk.stage !== 'learning') {
            errors.push(`Skill '${id}' must exist and have stage 'learning'`);
        }
    }

    for (const group of skillsData.coreSummary) {
        for (const id of group.skillIds) {
            if (!skillIds.has(id)) {
                errors.push(`coreSummary '${group.id}' references unknown skill ID '${id}'`);
            }
        }
    }

    if (educationData.certifications.length !== 4) {
        errors.push(`Expected exactly 4 certifications, found ${educationData.certifications.length}`);
    }
    for (const cert of educationData.certifications) {
        if (cert.id === 'iic-data-analysis-ai') {
            if (!cert.credentialId || !cert.verifyUrl) {
                errors.push('IIC Data Analysis and AI certificate must include credentialId and verifyUrl');
            }
        } else {
            if (cert.verifyUrl || cert.credentialId) {
                errors.push(`Unexpected credentialId/verifyUrl on '${cert.id}'`);
            }
        }
    }

    const serialized = JSON.stringify({
        categories: skillsData.categories,
        coreSummary: skillsData.coreSummary,
        education: educationData.education,
        certifications: educationData.certifications
    });
    const forbidden = ['Deep Agents', 'guardrails', 'gateways', 'OOP Purity Analyzer', 'Tübingen', 'GPA'];
    for (const token of forbidden) {
        if (serialized.includes(token)) {
            errors.push(`Forbidden token found in skills/education dataset: ${token}`);
        }
    }

    return errors;
}

function generateIndexSkillsSummaryHtml() {
    const skillMap = buildSkillMap();
    const counts = skillsData.getStageCounts();
    const total = skillsData.getTotalSkillCount();

    const cards = skillsData.coreSummary.map((group) => {
        const stageMeta = skillsData.stages[group.stage];
        const chips = group.skillIds.map((id) => {
            const sk = skillMap[id];
            const stageCls = sk ? ` chip-stage-${escapeHtml(sk.stage)}` : '';
            const tip = sk ? ` title="${escapeHtml(skillsData.stages[sk.stage].label)}"` : '';
            return `                        <span class="skills-summary-chip${stageCls}"${tip}>${escapeHtml(sk ? sk.label : id)}</span>`;
        }).join('\n');

        const badgeText = group.id === 'primary-aiml'
            ? 'Core Stack'
            : (group.id === 'hands-on-genai' ? 'Applied & Hands-on' : stageMeta.shortLabel);

        const evidenceBlock = (group.evidenceNotes && group.evidenceNotes.length)
            ? [
                '                    <ul class="skills-evidence-list">',
                ...group.evidenceNotes.map(n => `                        <li>${escapeHtml(n)}</li>`),
                '                    </ul>'
            ].join('\n')
            : '';

        return [
            `                <div class="skills-overview-card overview-${escapeHtml(group.stage)}">`,
            `                    <div class="skills-overview-header">`,
            `                        <h3 class="skills-overview-title">${escapeHtml(group.title)}</h3>`,
            `                        <span class="stage-pill stage-${escapeHtml(group.stage)}">${escapeHtml(badgeText)}</span>`,
            `                    </div>`,
            `                    <p class="skills-overview-sub">${escapeHtml(group.subtitle)}</p>`,
            `                    <div class="skills-chip-list">`,
            chips,
            `                    </div>`,
            evidenceBlock,
            `                </div>`
        ].filter(Boolean).join('\n');
    }).join('\n');

    return [
        `            <div class="skills-overview-grid">`,
        cards,
        `            </div>`,
        `            <div class="skills-stage-legend" aria-label="Skill experience stage legend">`,
        `                <span class="stage-pill stage-applied">Applied in Projects (${counts.applied})</span>`,
        `                <span class="stage-pill stage-foundational">Foundational / Hands-on (${counts.foundational})</span>`,
        `                <span class="stage-pill stage-learning">Currently Learning (${counts.learning})</span>`,
        `                <span class="skills-total-badge" id="skillsTotalBadge">${total} skills · ${counts.applied} applied · ${counts.foundational} hands-on · ${counts.learning} learning</span>`,
        `            </div>`
    ].join('\n');
}

function generateIndexSkillsTreeStaticHtml() {
    const projectMap = buildProjectMap();
    const CHUNK_SIZE = 4;

    return skillsData.categories.map((cat) => {
        const totalChunks = Math.ceil(cat.skills.length / CHUNK_SIZE);
        const lines = [];
        for (let i = 0; i < totalChunks; i++) {
            const chunk = cat.skills.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
            const isLast = i === totalChunks - 1;
            const items = chunk.map((sk) => {
                const stageMeta = skillsData.stages[sk.stage];
                const evNames = (sk.evidence || []).map(id => projectMap[id] || id);
                let title = `${sk.tooltip} · [${stageMeta.label}]`;
                if (evNames.length) title += ` · Evidence: ${evNames.join(', ')}`;
                const evAttr = evNames.length ? ` data-evidence="${escapeHtml(evNames.join(', '))}"` : '';
                const learningTag = sk.stage === 'learning' ? '<span class="skill-learning-tag">LEARNING</span>' : '';
                return `                                    <span class="tech-item skill-stage-${escapeHtml(sk.stage)}" data-skill-id="${escapeHtml(sk.id)}" data-stage="${escapeHtml(sk.stage)}"${evAttr} title="${escapeHtml(title)}">${escapeHtml(sk.label)}${learningTag}</span>`;
            }).join('\n');

            lines.push([
                `                            <div class="file-line">`,
                `                                <span class="tree-branch" aria-hidden="true">${isLast ? '└──' : '├──'}</span>`,
                `                                <div class="tech-items-group">`,
                items,
                `                                </div>`,
                `                            </div>`
            ].join('\n'));
        }

        return [
            `                        <li class="dir-item" data-cat="${escapeHtml(cat.id)}">`,
            `                            <div class="dir-header" role="button" tabindex="0" aria-expanded="true">`,
            `                                <span class="dir-icon" aria-hidden="true">📁</span>`,
            `                                <span class="dir-name">drwxr-xr-x ${escapeHtml(cat.dirName)}</span>`,
            `                                <span class="dir-count">(${cat.skills.length})</span>`,
            `                            </div>`,
            `                            <div class="dir-contents">`,
            lines.join('\n'),
            `                            </div>`,
            `                        </li>`
        ].join('\n');
    }).join('\n');
}

function generateIndexEducationHtml() {
    const edu = educationData.education;
    const certCards = educationData.certifications.map((cert) => {
        const isInstitutional = cert.type === 'Institutional Certificate';
        const credLine = cert.credentialId
            ? `                        <p class="cert-credential-id">Credential ID: <code>${escapeHtml(cert.credentialId)}</code></p>`
            : '';
        const verifyLine = cert.verifyUrl
            ? [
                `                        <div class="cert-actions">`,
                `                            <a href="${escapeHtml(cert.verifyUrl)}" target="_blank" rel="noopener noreferrer" class="btn-link btn-compact cert-verify-link">Verify Credential ↗</a>`,
                `                        </div>`
            ].join('\n')
            : '';

        return [
            `                    <article class="cert-card${isInstitutional ? ' cert-card-institutional' : ''}">`,
            `                        <div class="cert-topline">`,
            `                            <span class="cert-type-badge${isInstitutional ? ' cert-type-institutional' : ''}">${escapeHtml(cert.type)}</span>`,
            `                            <span class="cert-issued">${escapeHtml(cert.issued)}</span>`,
            `                        </div>`,
            `                        <h4 class="cert-title">${escapeHtml(cert.title)}</h4>`,
            `                        <p class="cert-issuer">Issued by ${escapeHtml(cert.issuer)}</p>`,
            credLine,
            verifyLine,
            `                    </article>`
        ].filter(Boolean).join('\n');
    }).join('\n');

    return [
        `            <div class="education-layout">`,
        `                <div class="education-group">`,
        `                    <div class="education-subhead">`,
        `                        <span class="prompt-user" aria-hidden="true">$</span>`,
        `                        <h3 class="education-subhead-title">ACADEMIC EDUCATION</h3>`,
        `                    </div>`,
        `                    <article class="education-degree-card">`,
        `                        <div class="degree-topline">`,
        `                            <span class="degree-status-badge">${escapeHtml(edu.status)}</span>`,
        `                            <span class="degree-period">${escapeHtml(edu.period)}</span>`,
        `                        </div>`,
        `                        <h4 class="degree-title">${escapeHtml(edu.degree)}</h4>`,
        `                        <dl class="degree-meta-grid">`,
        `                            <div>`,
        `                                <dt>Institution</dt>`,
        `                                <dd>${escapeHtml(edu.institution)}</dd>`,
        `                            </div>`,
        `                            <div>`,
        `                                <dt>Awarding University</dt>`,
        `                                <dd>${escapeHtml(edu.awardingUniversity)}</dd>`,
        `                            </div>`,
        `                        </dl>`,
        `                        <div class="degree-achievement-banner">`,
        `                            <span class="achievement-label">ACADEMIC ACHIEVEMENT</span>`,
        `                            <span class="achievement-text">${escapeHtml(edu.achievement)}</span>`,
        `                        </div>`,
        `                    </article>`,
        `                </div>`,
        ``,
        `                <div class="education-group">`,
        `                    <div class="education-subhead">`,
        `                        <span class="prompt-user" aria-hidden="true">$</span>`,
        `                        <h3 class="education-subhead-title">CERTIFICATIONS &amp; COURSE CERTIFICATES</h3>`,
        `                        <span class="education-subhead-note">Separate from degree coursework</span>`,
        `                    </div>`,
        `                    <div class="certifications-grid">`,
        certCards,
        `                    </div>`,
        `                </div>`,
        `            </div>`
    ].join('\n');
}

function generateAboutSkillsHtml() {
    const counts = skillsData.getStageCounts();
    const total = skillsData.getTotalSkillCount();
    const byStage = { applied: [], foundational: [], learning: [] };

    for (const cat of skillsData.categories) {
        for (const sk of cat.skills) {
            if (byStage[sk.stage]) byStage[sk.stage].push(sk);
        }
    }

    const renderGroup = (title, list, badgeClass) => {
        const badges = list.map(sk => `        <span class="badge${badgeClass ? ' ' + badgeClass : ''}">${escapeHtml(sk.label)}</span>`).join('\n');
        return [
            `    <h3 class="skills-group-title">${escapeHtml(title)} (${list.length})</h3>`,
            `    <div class="badge-list">`,
            badges,
            `    </div>`
        ].join('\n');
    };

    return [
        `    <p class="skills-summary-line">${total} skills across 7 categories — ${counts.applied} applied in projects, ${counts.foundational} foundational / hands-on learning, and ${counts.learning} currently learning.</p>`,
        renderGroup('Applied in Projects', byStage.applied, ''),
        renderGroup('Foundational / Hands-on Learning', byStage.foundational, 'skill-badge-foundational'),
        renderGroup('Currently Learning (Not Yet Applied in Completed Projects)', byStage.learning, 'skill-badge-learning')
    ].join('\n');
}

function generateAboutEducationHtml() {
    const edu = educationData.education;
    const certs = educationData.certifications.map((cert) => {
        const extra = cert.credentialId
            ? ` · Credential ID: <code>${escapeHtml(cert.credentialId)}</code> · <a href="${escapeHtml(cert.verifyUrl)}">Verify Credential</a>`
            : '';
        return [
            `        <li class="cert-item">`,
            `            <strong>${escapeHtml(cert.title)}</strong> <span class="cert-type">(${escapeHtml(cert.type)})</span><br>`,
            `            <span class="cert-meta">${escapeHtml(cert.issuer)} · ${escapeHtml(cert.issued)}${extra}</span>`,
            `        </li>`
        ].join('\n');
    }).join('\n');

    return [
        `    <div class="edu-box">`,
        `        <h3>${escapeHtml(edu.degree)}</h3>`,
        `        <p>${escapeHtml(edu.institution)} · Awarded by ${escapeHtml(edu.awardingUniversity)}</p>`,
        `        <p>${escapeHtml(edu.period)} · ${escapeHtml(edu.status)}</p>`,
        `        <p class="edu-achievement"><strong>Academic Achievement:</strong> ${escapeHtml(edu.achievement)}</p>`,
        `    </div>`,
        `    <h3 class="skills-group-title">Certifications &amp; Course Certificates</h3>`,
        `    <ul class="cert-list">`,
        certs,
        `    </ul>`
    ].join('\n');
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

function main() {
    const checkOnly = process.argv.includes('--check');
    const errors = validateData();
    if (errors.length) {
        console.error('Skills/Education validation failed:');
        for (const err of errors) console.error(`  - ${err}`);
        process.exit(1);
    }

    const indexHtml = fs.readFileSync(INDEX_PATH, 'utf8');
    const aboutHtml = fs.readFileSync(ABOUT_PATH, 'utf8');

    const indexReplacements = [
        [INDEX_SKILLS_SUMMARY_START, INDEX_SKILLS_SUMMARY_END, generateIndexSkillsSummaryHtml()],
        [INDEX_SKILLS_TREE_START, INDEX_SKILLS_TREE_END, generateIndexSkillsTreeStaticHtml()],
        [INDEX_EDU_START, INDEX_EDU_END, generateIndexEducationHtml()]
    ];
    const aboutReplacements = [
        [ABOUT_SKILLS_START, ABOUT_SKILLS_END, generateAboutSkillsHtml()],
        [ABOUT_EDU_START, ABOUT_EDU_END, generateAboutEducationHtml()]
    ];

    let nextIndex = indexHtml;
    for (const [s, e, g] of indexReplacements) {
        if (nextIndex.includes(s) && nextIndex.includes(e)) {
            nextIndex = replaceBlock(nextIndex, s, e, g, INDEX_PATH);
        } else if (checkOnly) {
            console.error(`Missing markers (${s} / ${e}) in ${path.relative(ROOT, INDEX_PATH)}`);
            process.exit(1);
        }
    }

    let nextAbout = aboutHtml;
    for (const [s, e, g] of aboutReplacements) {
        if (nextAbout.includes(s) && nextAbout.includes(e)) {
            nextAbout = replaceBlock(nextAbout, s, e, g, ABOUT_PATH);
        } else if (checkOnly) {
            console.error(`Missing markers (${s} / ${e}) in ${path.relative(ROOT, ABOUT_PATH)}`);
            process.exit(1);
        }
    }

    if (checkOnly) {
        let outOfSync = false;
        if (nextIndex !== indexHtml) {
            console.error(`Out of sync: ${path.relative(ROOT, INDEX_PATH)}`);
            outOfSync = true;
        }
        if (nextAbout !== aboutHtml) {
            console.error(`Out of sync: ${path.relative(ROOT, ABOUT_PATH)}`);
            outOfSync = true;
        }
        if (outOfSync) process.exit(1);
        const counts = skillsData.getStageCounts();
        console.log(`OK: Skills (${skillsData.getTotalSkillCount()} total: ${counts.applied} applied, ${counts.foundational} hands-on, ${counts.learning} learning; ${skillsData.conceptualLinks.length} valid links), Education, and 4 Certifications are in sync.`);
        return;
    }

    if (nextIndex !== indexHtml) {
        fs.writeFileSync(INDEX_PATH, nextIndex, 'utf8');
        console.log(`Updated: ${path.relative(ROOT, INDEX_PATH)}`);
    } else {
        console.log(`Unchanged: ${path.relative(ROOT, INDEX_PATH)}`);
    }

    if (nextAbout !== aboutHtml) {
        fs.writeFileSync(ABOUT_PATH, nextAbout, 'utf8');
        console.log(`Updated: ${path.relative(ROOT, ABOUT_PATH)}`);
    } else {
        console.log(`Unchanged: ${path.relative(ROOT, ABOUT_PATH)}`);
    }
}

main();
