// Full Interactive CLI Command Line Terminal Emulator Engine & Virtual File System

let commandHistory = [];
let historyIndex = -1;

// ─── Canonical Project Data Helpers (from js/projects-data.js) ──────────
function getPortfolioProjectsData() {
    if (typeof window !== 'undefined' && window.PORTFOLIO_PROJECTS && Array.isArray(window.PORTFOLIO_PROJECTS.projects)) {
        return window.PORTFOLIO_PROJECTS;
    }
    return { tiers: [], projects: [] };
}

function buildProjectVfsEntries() {
    const { tiers, projects } = getPortfolioProjectsData();
    const tierTitleMap = {};
    tiers.forEach(t => {
        tierTitleMap[t.id] = t.title;
    });

    const entries = {};
    projects.forEach(p => {
        const tierLabel = tierTitleMap[p.tier] || p.tier.toUpperCase();
        const lines = [
            `# ${p.order}. ${p.name} [${tierLabel}]`,
            `Status: ${p.status}`,
            `Ownership: ${p.ownership}`
        ];
        if (p.metric) lines.push(`Documented Metric: ${p.metric}`);
        lines.push(`Summary: ${p.summary}`);
        lines.push(`Stack: ${(p.tech || []).join(', ')}`);
        if (Array.isArray(p.highlights) && p.highlights.length) {
            lines.push('Highlights:');
            p.highlights.forEach(h => lines.push(`- ${h}`));
        }
        if (p.relatedRepo) {
            lines.push(`Related: ${p.relatedRepo.name} (${p.relatedRepo.url}) — ${p.relatedRepo.note}`);
        }
        if (p.footnote) lines.push(`Note: ${p.footnote}`);
        if (p.caseStudyUrl) lines.push(`Case Study: https://www.sirjan-dulal.com.np/${p.caseStudyUrl.replace(/\.html$/, '')}`);
        lines.push(`Repo: ${p.repoUrl}`);
        if (p.sourceUrl) lines.push(`Source: ${p.sourceUrl}`);
        if (p.demoUrl) lines.push(`Demo: ${p.demoUrl}`);

        const fileName = p.vfsFile || `${p.id}.md`;
        entries[fileName] = {
            type: 'file',
            content: lines.join('\n')
        };
    });
    return entries;
}

function formatCliProjectsList() {
    const { tiers, projects } = getPortfolioProjectsData();
    if (!projects.length) {
        return 'No project entries loaded. Scroll to #projects to view the showcase.';
    }

    const lines = [];
    tiers.forEach((tier, idx) => {
        const tierProjects = projects.filter(p => p.tier === tier.id);
        if (!tierProjects.length) return;
        if (idx > 0) lines.push('');
        lines.push(`[${tier.title}]`);
        tierProjects.forEach(p => {
            const num = parseInt(p.order, 10) || p.order;
            const meta = [p.status, p.ownership];
            if (p.metric) meta.push(p.metric);
            lines.push(`${num}. ${p.name} — ${meta.join(' | ')}`);
            lines.push(`   ${p.repoUrl}`);
            if (p.caseStudyUrl) lines.push(`   Case Study: https://www.sirjan-dulal.com.np/${p.caseStudyUrl.replace(/\.html$/, '')}`);
            if (p.demoUrl) lines.push(`   Demo: ${p.demoUrl}`);
            if (p.relatedRepo) lines.push(`   Related: ${p.relatedRepo.name} — ${p.relatedRepo.url}`);
        });
    });

    lines.push('');
    lines.push("Tip: run 'ls repositories' and 'cat repositories/<file>.md' for full details.");
    return lines.join('\n');
}

// ─── Canonical Skills & Education Helpers ────────────────────────────────
function getSkillsDataRef() {
    if (typeof window !== 'undefined' && window.SKILLS_DATA && Array.isArray(window.SKILLS_DATA.categories)) {
        return window.SKILLS_DATA;
    }
    return { stages: {}, categories: [], conceptualLinks: [] };
}

function getEducationDataRef() {
    if (typeof window !== 'undefined' && window.PORTFOLIO_EDUCATION) {
        return window.PORTFOLIO_EDUCATION;
    }
    return { education: null, certifications: [] };
}

function buildSkillsVfsEntries() {
    const data = getSkillsDataRef();
    const { projects } = getPortfolioProjectsData();
    const projectMap = {};
    projects.forEach(p => { projectMap[p.id] = p.name; });

    const entries = {};
    data.categories.forEach(cat => {
        const lines = [
            `# ${cat.name} (${cat.skills.length} skills)`,
            ''
        ];
        cat.skills.forEach(sk => {
            const stageMeta = (data.stages && data.stages[sk.stage]) ? data.stages[sk.stage] : { shortLabel: 'Hands-on' };
            const ev = Array.isArray(sk.evidence) && sk.evidence.length
                ? ` | Evidence: ${sk.evidence.map(id => projectMap[id] || id).join(', ')}`
                : '';
            lines.push(`- ${sk.label} [${stageMeta.shortLabel}]${ev}`);
            lines.push(`  ${sk.tooltip}`);
        });
        entries[`${cat.id}.txt`] = {
            type: 'file',
            content: lines.join('\n')
        };
    });
    return entries;
}

function formatCliSkillsList() {
    const data = getSkillsDataRef();
    if (!data.categories.length) {
        return 'Skills dataset not loaded. Scroll to #skills to inspect.';
    }
    const counts = typeof data.getStageCounts === 'function' ? data.getStageCounts() : null;
    const total = typeof data.getTotalSkillCount === 'function' ? data.getTotalSkillCount() : 0;
    const lines = [
        counts
            ? `Skills Summary (${total} total: ${counts.applied} applied, ${counts.foundational} hands-on, ${counts.learning} currently learning)`
            : `Skills Summary (${total} total)`,
        ''
    ];
    data.categories.forEach(cat => {
        const preview = cat.skills.slice(0, 6).map(s => s.stage === 'learning' ? `${s.label} [learning]` : s.label).join(', ');
        const more = cat.skills.length > 6 ? `, +${cat.skills.length - 6} more` : '';
        lines.push(`drwxr-xr-x ${cat.dirName} (${cat.skills.length}) — ${preview}${more}`);
    });
    const learning = [];
    data.categories.forEach(cat => {
        cat.skills.forEach(sk => {
            if (sk.stage === 'learning') learning.push(sk.label);
        });
    });
    if (learning.length) {
        lines.push('');
        lines.push(`Currently Learning: ${learning.join(', ')} (not yet applied in completed projects)`);
    }
    lines.push("Tip: run 'ls skills' and 'cat skills/<category>.txt' for full details.");
    return lines.join('\n');
}

function buildEducationVfsEntries() {
    const data = getEducationDataRef();
    const entries = {};
    if (data.education) {
        const e = data.education;
        entries['degree.txt'] = {
            type: 'file',
            content: [
                `Degree: ${e.degree}`,
                `Institution: ${e.institution}`,
                `Awarding University: ${e.awardingUniversity}`,
                `Study Period: ${e.period}`,
                `Current Status: ${e.status}`,
                `Academic Achievement: ${e.achievement}`
            ].join('\n')
        };
    }
    if (Array.isArray(data.certifications) && data.certifications.length) {
        const lines = ['# Certifications & Course Certificates', ''];
        data.certifications.forEach((c, idx) => {
            lines.push(`${idx + 1}. ${c.title} [${c.type}]`);
            lines.push(`   Issuer: ${c.issuer} | Issued: ${c.issued}`);
            if (c.credentialId) lines.push(`   Credential ID: ${c.credentialId}`);
            if (c.verifyUrl) lines.push(`   Verify: ${c.verifyUrl}`);
        });
        entries['certifications.txt'] = {
            type: 'file',
            content: lines.join('\n')
        };
    }
    return entries;
}

function formatCliEducation() {
    const data = getEducationDataRef();
    const lines = [];
    if (data.education) {
        const e = data.education;
        lines.push('[ACADEMIC EDUCATION]');
        lines.push(`${e.degree} — ${e.status}`);
        lines.push(`Institution: ${e.institution}`);
        lines.push(`Awarding University: ${e.awardingUniversity}`);
        lines.push(`Period: ${e.period}`);
        lines.push(`Achievement: ${e.achievement}`);
    }
    if (Array.isArray(data.certifications) && data.certifications.length) {
        lines.push('');
        lines.push(`[CERTIFICATIONS & COURSE CERTIFICATES (${data.certifications.length})]`);
        data.certifications.forEach((c, idx) => {
            lines.push(`${idx + 1}. ${c.title} — ${c.issuer} (${c.issued})`);
            if (c.credentialId) lines.push(`   ID: ${c.credentialId} | Verify: ${c.verifyUrl}`);
        });
    }
    lines.push('');
    lines.push("Tip: run 'ls education' and 'cat education/degree.txt' or 'cat education/certifications.txt'.");
    return lines.join('\n');
}

function formatCliCertifications() {
    const data = getEducationDataRef();
    if (!Array.isArray(data.certifications) || !data.certifications.length) {
        return 'No certifications loaded. Scroll to #education to view.';
    }
    const lines = [`Certifications & Course Certificates (${data.certifications.length}):`, ''];
    data.certifications.forEach((c, idx) => {
        lines.push(`${idx + 1}. ${c.title} [${c.type}]`);
        lines.push(`   Issuer: ${c.issuer} | Issued: ${c.issued}`);
        if (c.credentialId) lines.push(`   Credential ID: ${c.credentialId}`);
        if (c.verifyUrl) lines.push(`   Verify: ${c.verifyUrl}`);
    });
    return lines.join('\n');
}

function formatCliActivityStats() {
    const st = (typeof window !== 'undefined' && window.ACTIVITY_STATE) ? window.ACTIVITY_STATE : null;
    if (!st) {
        return 'Activity state not initialized. Scroll to #stats to inspect.';
    }
    const fmtTs = (iso) => (window.ACTIVITY_UTILS && iso) ? window.ACTIVITY_UTILS.formatTimestamp(iso) : '';
    const srcTag = (s) => {
        if (s.status === 'live') return '[live]';
        if (s.status === 'cached') return s.fetchedAt ? `[cached ${fmtTs(s.fetchedAt)}]` : '[cached]';
        if (s.status === 'loading') return '[loading]';
        return '[unavailable]';
    };

    const streakLine = st.contributions.stats
        ? `${st.contributions.stats.currentStreak} days (longest in window: ${st.contributions.stats.longestStreak}d) ${srcTag(st.contributions)}`
        : `Unavailable ${srcTag(st.contributions)}`;
    const contribsLine = st.contributions.stats
        ? `${st.contributions.stats.totalContributions.toLocaleString()} (${st.contributions.stats.rangeStart} to ${st.contributions.stats.rangeEnd}) ${srcTag(st.contributions)}`
        : `Unavailable ${srcTag(st.contributions)}`;
    const reposLine = st.profile.data
        ? `${st.profile.data.public_repos.toLocaleString()} public repositories ${srcTag(st.profile)}`
        : `Unavailable ${srcTag(st.profile)}`;
    const lcLine = st.leetcode.data
        ? `${st.leetcode.data.solvedProblem} solved (E:${st.leetcode.data.easySolved} M:${st.leetcode.data.mediumSolved} H:${st.leetcode.data.hardSolved}) ${srcTag(st.leetcode)}`
        : `Unavailable ${srcTag(st.leetcode)}`;

    return [
        `STATUS: ${st.overallStatus.toUpperCase()}`,
        `CURRENT STREAK: ${streakLine}`,
        `CONTRIBUTIONS:  ${contribsLine}`,
        `REPOSITORIES:   ${reposLine}`,
        `LEETCODE:       ${lcLine}`
    ].join('\n');
}

// ─── Virtual File System (VFS) ───────────────────────────────────────────
const virtualFileSystem = {
    "~": {
        type: "dir",
        children: {
            "whoami.txt": {
                type: "file",
                content: `Sirjan Dulal (gyr0byte) | AI/ML Developer & Computing Student\nLocation: Belbari, Morang, Nepal\nEducation: BSc (Hons) Computing @ Itahari International College (London Metropolitan University)\nStudy Period: Sep 2025 – May 2028 (expected) | Year 2, Semester 1\nAcademic: A grades in all five first-year modules\nFocus: Machine Learning, Deep Learning, NLP, Generative AI, RAG & Agentic AI\nAvailability: Open to remote AI/ML internships`
            },
            "resume.json": {
                type: "file",
                get content() {
                    const st = (typeof window !== 'undefined' && window.ACTIVITY_STATE) ? window.ACTIVITY_STATE : null;
                    const edu = getEducationDataRef();
                    const certNames = (edu.certifications || []).map(c => c.title);
                    const activitySnapshot = st ? {
                        overall_status: st.overallStatus,
                        public_repositories: st.profile.data ? st.profile.data.public_repos : null,
                        contributions_12mo: st.contributions.stats ? st.contributions.stats.totalContributions : null,
                        contributions_range: st.contributions.stats ? `${st.contributions.stats.rangeStart} to ${st.contributions.stats.rangeEnd}` : null,
                        current_streak_days: st.contributions.stats ? st.contributions.stats.currentStreak : null,
                        leetcode_solved: st.leetcode.data ? st.leetcode.data.solvedProblem : null
                    } : { overall_status: "unavailable" };

                    return JSON.stringify({
                        name: "Sirjan Dulal",
                        alias: "gyr0byte",
                        title: "AI/ML Developer & Computing Student",
                        location: "Belbari, Morang, Nepal",
                        education: edu.education || {
                            degree: "BSc (Hons) Computing",
                            institution: "Itahari International College",
                            awardingUniversity: "London Metropolitan University",
                            period: "September 2025 – May 2028 (Expected)",
                            status: "Year 2, Semester 1",
                            achievement: "A grades in all five first-year modules"
                        },
                        certifications: certNames,
                        focus: ["Machine Learning", "Deep Learning", "NLP", "Generative AI", "RAG", "Agentic AI"],
                        availability: "Open to remote AI/ML internships",
                        primary_ai_ml_stack: ["Python", "SQL", "Scikit-learn", "PyTorch", "TensorFlow", "Keras", "NumPy", "Pandas", "Matplotlib", "Seaborn", "Plotly", "LangChain", "Hugging Face Transformers", "ChromaDB", "Ollama", "Streamlit", "FastAPI", "Git", "GitHub", "Jupyter Notebook"],
                        currently_learning: ["LangGraph", "Vectorless RAG"],
                        activity: activitySnapshot,
                        linkedin: "https://www.linkedin.com/in/gaurav-dulal-gyrobyte/",
                        cv: "resume/Sirjan_Dulal_CV.pdf",
                        email: "gqurav69@gmail.com"
                    }, null, 2);
                }
            },
            ".bashrc": {
                type: "file",
                content: `# ~/.bashrc — Sirjan Dulal (gyr0byte) environment
export CUDA_VISIBLE_DEVICES=0
export TORCH_CUDA_ARCH_LIST="8.9;9.0"
export WANDB_PROJECT="sirjan-ai-ml"
export PYTHONPATH="$PYTHONPATH:~/repositories"

# ML & Engineering Aliases
alias ll='ls -la'
alias python='python3.12'
alias train='python -m torch.distributed.run train_transformer.py'
alias monitor='nvtop'
alias gitstat='curl github.com/gyr0byte/stats'`
            },
            "skills": {
                type: "dir",
                children: buildSkillsVfsEntries()
            },
            "education": {
                type: "dir",
                children: buildEducationVfsEntries()
            },
            "repositories": {
                type: "dir",
                children: buildProjectVfsEntries()
            }
        }
    }
};

let currentVfsPath = '~';
let prevVfsPath = '~';

function updatePromptDisplay() {
    const promptElem = document.getElementById('modalCliPrompt');
    if (promptElem) {
        promptElem.textContent = `sirjan@gyr0byte:${currentVfsPath}$`;
    }
}

function resolveVfsPath(pathStr) {
    if (!pathStr || pathStr === '~' || pathStr === '.') {
        return pathStr === '.' ? currentVfsPath : '~';
    }
    if (pathStr === '-') {
        return prevVfsPath;
    }
    if (pathStr.startsWith('~/')) {
        return pathStr;
    }
    if (pathStr === '/') {
        return '~';
    }
    if (pathStr.startsWith('/')) {
        return '~' + pathStr;
    }

    const baseParts = (currentVfsPath === '~' ? '' : currentVfsPath.replace('~/', '')).split('/').filter(Boolean);
    const targetParts = pathStr.split('/').filter(Boolean);

    for (const part of targetParts) {
        if (part === '.') continue;
        if (part === '..') {
            baseParts.pop();
        } else {
            baseParts.push(part);
        }
    }

    return baseParts.length === 0 ? '~' : '~/' + baseParts.join('/');
}

function getVfsNode(normalizedPath) {
    if (normalizedPath === '~') {
        return virtualFileSystem["~"];
    }
    const rel = normalizedPath.replace('~/', '');
    const segments = rel.split('/').filter(Boolean);
    let curr = virtualFileSystem["~"];
    for (const seg of segments) {
        if (!curr || curr.type !== 'dir' || !curr.children || !curr.children[seg]) {
            return null;
        }
        curr = curr.children[seg];
    }
    return curr;
}

function executeCd(targetPath) {
    if (!targetPath || targetPath === '~') {
        prevVfsPath = currentVfsPath;
        currentVfsPath = '~';
        updatePromptDisplay();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
    }
    if (targetPath === '-') {
        const temp = currentVfsPath;
        currentVfsPath = prevVfsPath;
        prevVfsPath = temp;
        updatePromptDisplay();
        appendCliOutput(currentVfsPath);
        return;
    }

    const resolved = resolveVfsPath(targetPath);
    const node = getVfsNode(resolved);

    if (!node) {
        appendCliOutput(`cd: no such file or directory: ${targetPath}`, 'error');
        return;
    }
    if (node.type !== 'dir') {
        appendCliOutput(`cd: not a directory: ${targetPath}`, 'error');
        return;
    }

    prevVfsPath = currentVfsPath;
    currentVfsPath = resolved;
    updatePromptDisplay();

    // Contextual scroll link
    if (resolved.includes('skills')) {
        document.getElementById('skills')?.scrollIntoView({ behavior: 'smooth' });
    } else if (resolved.includes('education')) {
        document.getElementById('education')?.scrollIntoView({ behavior: 'smooth' });
    } else if (resolved.includes('repositories')) {
        document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
    } else if (resolved === '~') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function executePwd() {
    const fullPath = currentVfsPath === '~' ? '/home/sirjan' : '/home/sirjan/' + currentVfsPath.replace('~/', '');
    appendCliOutput(fullPath);
}

function executeLs(args = []) {
    let showAll = false;
    let targetArg = '';

    args.forEach(arg => {
        if (arg.startsWith('-')) {
            if (arg.includes('a') || arg.includes('l')) showAll = true;
        } else {
            targetArg = arg;
        }
    });

    const targetPath = targetArg ? resolveVfsPath(targetArg) : currentVfsPath;
    const node = getVfsNode(targetPath);

    if (!node) {
        appendCliOutput(`ls: cannot access '${targetArg}': No such file or directory`, 'error');
        return;
    }
    if (node.type === 'file') {
        appendCliOutput(targetArg);
        return;
    }

    const entries = Object.keys(node.children || {});
    if (!showAll) {
        const visible = entries.filter(e => !e.startsWith('.'));
        const formatted = visible.map(e => {
            const isDir = node.children[e].type === 'dir';
            return isDir 
                ? `<span style="color: var(--terminal-green); font-weight: 600;">${e}/</span>` 
                : `<span style="color: var(--white-text);">${e}</span>`;
        }).join('   ');
        appendCliOutputHtml(formatted || '(empty directory)');
    } else {
        let lines = ['total ' + (entries.length * 4)];
        entries.forEach(e => {
            const child = node.children[e];
            const isDir = child.type === 'dir';
            const perms = isDir ? 'drwxr-xr-x' : '-rw-r--r--';
            const size = isDir ? '4096' : (child.content ? child.content.length.toString() : '1024');
            const styledName = isDir 
                ? `<span style="color: var(--terminal-green); font-weight: 600;">${e}/</span>` 
                : `<span style="color: var(--white-text);">${e}</span>`;
            lines.push(`${perms}  1 sirjan  staff  ${size.padStart(5, ' ')}  Mar 13 18:25  ${styledName}`);
        });
        appendCliOutputHtml(lines.join('\n'));
    }
}

function executeTree() {
    let lines = ['.'];
    function walk(node, prefix = '') {
        const keys = Object.keys(node.children || {}).filter(k => !k.startsWith('.'));
        keys.forEach((key, index) => {
            const isLast = index === keys.length - 1;
            const child = node.children[key];
            const marker = isLast ? '└── ' : '├── ';
            const isDir = child.type === 'dir';
            const displayName = isDir ? `${key}/` : key;
            lines.push(prefix + marker + displayName);
            if (isDir) {
                walk(child, prefix + (isLast ? '    ' : '│   '));
            }
        });
    }
    walk(virtualFileSystem["~"]);
    appendCliOutput(lines.join('\n'));
}

function executeCat(fileName) {
    if (!fileName) {
        appendCliOutput('Usage: cat <filename>', 'error');
        return;
    }

    if (fileName.toLowerCase() === 'resume.json') {
        const resumeFile = virtualFileSystem["~"].children["resume.json"];
        appendCliOutput(resumeFile.content);
        return;
    }

    const resolved = resolveVfsPath(fileName);
    const node = getVfsNode(resolved);

    if (!node) {
        appendCliOutput(`cat: ${fileName}: No such file or directory`, 'error');
        return;
    }
    if (node.type === 'dir') {
        appendCliOutput(`cat: ${fileName}: Is a directory`, 'error');
        return;
    }
    appendCliOutput(node.content);
}

// ─── Tab Autocompletion Engine ───────────────────────────────────────────
const baseCommands = [
    'help', 'neofetch', 'fastfetch', 'whoami', 'skills', 'projects', 'repositories',
    'education', 'edu', 'certifications', 'certs',
    'stats', 'curl', 'contact', 'send', 'theme', 'audio', 'sound',
    'matrix', 'cowsay', 'sudo', 'play', 'clear', 'exit', 'close', 'top', 'home',
    'pwd', 'cd', 'ls', 'tree', 'cat', 'nvtop', 'btop', 'gpu'
];

function handleTabCompletion(inputElem) {
    if (!inputElem) return;

    const val = inputElem.value;
    const tokens = val.trimStart().split(/\s+/);
    const isCommandToken = tokens.length <= 1 && !val.endsWith(' ');

    if (isCommandToken) {
        const prefix = (tokens[0] || '').toLowerCase();
        const matches = baseCommands.filter(cmd => cmd.startsWith(prefix));

        if (matches.length === 1) {
            inputElem.value = matches[0] + ' ';
            if (typeof playClickSound === 'function') playClickSound(800, 0.02);
        } else if (matches.length > 1) {
            const lcp = getLongestCommonPrefix(matches);
            if (lcp.length > prefix.length) {
                inputElem.value = lcp;
            }
            displayCompletionOptions(matches);
            if (typeof playClickSound === 'function') playClickSound(600, 0.02);
        }
    } else {
        const cmd = tokens[0].toLowerCase();
        const currentToken = val.endsWith(' ') ? '' : tokens[tokens.length - 1];

        if (cmd === 'cd' || cmd === 'ls' || cmd === 'cat') {
            const currNode = getVfsNode(currentVfsPath);
            if (currNode && currNode.type === 'dir') {
                let candidates = Object.keys(currNode.children || {});
                if (cmd === 'cd') {
                    candidates = candidates.filter(k => currNode.children[k].type === 'dir');
                }
                const matches = candidates.filter(c => c.toLowerCase().startsWith(currentToken.toLowerCase()));

                if (matches.length === 1) {
                    const matchedName = matches[0];
                    const isDir = currNode.children[matchedName].type === 'dir';
                    tokens[tokens.length - 1] = matchedName + (isDir ? '/' : ' ');
                    inputElem.value = tokens.join(' ');
                    if (typeof playClickSound === 'function') playClickSound(800, 0.02);
                } else if (matches.length > 1) {
                    const lcp = getLongestCommonPrefix(matches);
                    if (lcp.length > currentToken.length) {
                        tokens[tokens.length - 1] = lcp;
                        inputElem.value = tokens.join(' ');
                    }
                    displayCompletionOptions(matches.map(m => {
                        return currNode.children[m].type === 'dir' ? m + '/' : m;
                    }));
                    if (typeof playClickSound === 'function') playClickSound(600, 0.02);
                }
            }
        } else if (cmd === 'theme') {
            const themes = ['green', 'amber', 'cyan', 'matrix'];
            const matches = themes.filter(t => t.startsWith(currentToken.toLowerCase()));
            if (matches.length === 1) {
                tokens[tokens.length - 1] = matches[0];
                inputElem.value = tokens.join(' ');
            } else if (matches.length > 1) {
                displayCompletionOptions(matches);
            }
        } else if (cmd === 'play') {
            const games = ['snake'];
            const matches = games.filter(g => g.startsWith(currentToken.toLowerCase()));
            if (matches.length === 1) {
                tokens[tokens.length - 1] = matches[0];
                inputElem.value = tokens.join(' ');
            }
        } else if (cmd === 'sudo') {
            const sudoArgs = ['hire'];
            const matches = sudoArgs.filter(s => s.startsWith(currentToken.toLowerCase()));
            if (matches.length === 1) {
                tokens[tokens.length - 1] = matches[0];
                inputElem.value = tokens.join(' ');
            }
        }
    }
}

function getLongestCommonPrefix(arr) {
    if (!arr.length) return '';
    let prefix = arr[0];
    for (let i = 1; i < arr.length; i++) {
        while (!arr[i].toLowerCase().startsWith(prefix.toLowerCase())) {
            prefix = prefix.slice(0, -1);
            if (!prefix) return '';
        }
    }
    return prefix;
}

function displayCompletionOptions(options) {
    const body = document.getElementById('modalCliBody');
    if (!body) return;

    const grid = document.createElement('div');
    grid.className = 'cli-completion-grid';

    options.forEach(opt => {
        const item = document.createElement('span');
        item.className = 'cli-completion-item' + (opt.endsWith('/') ? ' is-dir' : (opt.includes('.') ? ' is-file' : ''));
        item.textContent = opt;
        grid.appendChild(item);
    });

    body.appendChild(grid);
    body.scrollTop = body.scrollHeight;
}

// ─── Autosuggestion Ghost Text Engine ─────────────────────────────────────
function getAutoSuggestion(val) {
    if (!val || !val.trim()) return null;

    const trimmedLeading = val.trimStart();
    const tokens = trimmedLeading.split(/\s+/);

    // Typing base command (first token)
    if (tokens.length === 1 && !val.endsWith(' ')) {
        const prefix = tokens[0].toLowerCase();
        const match = baseCommands.find(cmd => cmd.startsWith(prefix) && cmd !== prefix);
        if (match) {
            return {
                full: match,
                suffix: match.slice(prefix.length)
            };
        }
        return null;
    }

    const cmd = tokens[0].toLowerCase();
    const currentToken = val.endsWith(' ') ? '' : tokens[tokens.length - 1];

    if (cmd === 'cd' || cmd === 'ls' || cmd === 'cat') {
        const currNode = getVfsNode(currentVfsPath);
        if (currNode && currNode.type === 'dir') {
            let candidates = Object.keys(currNode.children || {});
            if (cmd === 'cd') {
                candidates = candidates.filter(k => currNode.children[k].type === 'dir');
            }
            const match = candidates.find(c => c.toLowerCase().startsWith(currentToken.toLowerCase()) && c.toLowerCase() !== currentToken.toLowerCase());
            if (match) {
                const isDir = currNode.children[match].type === 'dir';
                const appendSlash = isDir ? '/' : '';
                const remainder = (match + appendSlash).slice(currentToken.length);
                return {
                    full: val + remainder,
                    suffix: remainder
                };
            }
        }
    } else if (cmd === 'theme') {
        const themes = ['green', 'amber', 'cyan', 'matrix'];
        const match = themes.find(t => t.startsWith(currentToken.toLowerCase()) && t !== currentToken.toLowerCase());
        if (match) {
            const remainder = match.slice(currentToken.length);
            return {
                full: val + remainder,
                suffix: remainder
            };
        }
    } else if (cmd === 'play') {
        if ('snake'.startsWith(currentToken.toLowerCase()) && currentToken.toLowerCase() !== 'snake') {
            const remainder = 'snake'.slice(currentToken.length);
            return {
                full: val + remainder,
                suffix: remainder
            };
        }
    } else if (cmd === 'sudo') {
        if ('hire'.startsWith(currentToken.toLowerCase()) && currentToken.toLowerCase() !== 'hire') {
            const remainder = 'hire'.slice(currentToken.length);
            return {
                full: val + remainder,
                suffix: remainder
            };
        }
    }

    return null;
}

function updateGhostText(inputElem, ghostElem) {
    if (!inputElem || !ghostElem) return;
    const val = inputElem.value;
    const suggestion = getAutoSuggestion(val);

    if (suggestion && suggestion.suffix) {
        ghostElem.innerHTML = `<span style="visibility: hidden;">${escapeHtml(val)}</span><span class="ghost-faded">${escapeHtml(suggestion.suffix)}</span>`;
        ghostElem.dataset.suggestion = suggestion.full;
    } else {
        ghostElem.innerHTML = '';
        ghostElem.dataset.suggestion = '';
    }
}

function acceptGhostSuggestion(inputElem, ghostElem) {
    if (ghostElem && ghostElem.dataset.suggestion) {
        const full = ghostElem.dataset.suggestion;
        inputElem.value = full + (full.endsWith('/') ? '' : ' ');
        updateGhostText(inputElem, ghostElem);
        if (typeof playClickSound === 'function') playClickSound(800, 0.02);
        return true;
    }
    return false;
}

// ─── NVTOP / PyTorch GPU Monitor ─────────────────────────────────────────
let nvtopActive = false;
let nvtopInterval = null;

function launchNvtopMonitor() {
    if (nvtopActive) {
        appendCliOutput('[NVTOP] Monitor is already running. Press Q to exit.', 'error');
        return;
    }

    const body = document.getElementById('modalCliBody');
    if (!body) return;

    nvtopActive = true;
    let step = 4820;
    const totalSteps = 10000;
    let loss = 0.1428;
    let valLoss = 0.1691;
    let temp = 58;
    let power = 285;
    let vramUsed = 16.4;
    const totalVram = 24.0;
    let gpuUtil = 89;

    const container = document.createElement('div');
    container.className = 'nvtop-container';
    container.id = 'nvtopMonitorBox';
    body.appendChild(container);

    function buildAsciiBar(pct, len = 20) {
        const filled = Math.min(len, Math.max(0, Math.round((pct / 100) * len)));
        return '[' + '█'.repeat(filled) + '░'.repeat(len - filled) + ']';
    }

    function renderNvtop() {
        const epochPct = Math.min(100, Math.round((step / totalSteps) * 100));
        const vramPct = Math.round((vramUsed / totalVram) * 100);
        const vramBar = buildAsciiBar(vramPct, 18);
        const utilBar = buildAsciiBar(gpuUtil, 18);
        const epochBar = buildAsciiBar(epochPct, 22);

        container.innerHTML = `
<div class="nvtop-header-row">
    <span>⚡ NVTOP v2.8 — SIMULATED GPU &amp; PYTORCH TRAINING DEMO (DEMONSTRATION DATA)</span>
    <span style="color: var(--amber-yellow);"><span class="pulse-dot"></span> DEMO SIMULATION [800ms]</span>
</div>

<div class="nvtop-stats-grid">
    <div class="nvtop-stat-card">
        <div class="nvtop-stat-label">Device &amp; Arch (Simulated Demo)</div>
        <div class="nvtop-stat-val" style="color: var(--terminal-green);">NVIDIA RTX 4090 (Demo Profile)</div>
        <div style="font-size: 0.72rem; color: var(--secondary-text);">Demonstration hardware telemetry — not live local GPU</div>
    </div>

    <div class="nvtop-stat-card">
        <div class="nvtop-stat-label">Thermal &amp; Power (Demo)</div>
        <div class="nvtop-stat-val">${temp}°C <span style="color: var(--secondary-text); font-weight: 400; font-size: 0.75rem;">(Fan: 62%)</span></div>
        <div style="font-size: 0.72rem; color: var(--amber-yellow);">${power}W / 450W TDP</div>
    </div>

    <div class="nvtop-stat-card">
        <div class="nvtop-stat-label">VRAM Allocation (Demo)</div>
        <div class="nvtop-stat-val">${vramUsed.toFixed(1)} / ${totalVram.toFixed(1)} GB (${vramPct}%)</div>
        <div class="nvtop-bar-track">${vramBar}</div>
    </div>

    <div class="nvtop-stat-card">
        <div class="nvtop-stat-label">Compute Core Load (Demo)</div>
        <div class="nvtop-stat-val">${gpuUtil}% Core Activity</div>
        <div class="nvtop-bar-track">${utilBar}</div>
    </div>
</div>

<div class="nvtop-training-box">
    <div style="color: var(--terminal-green); font-weight: 600; margin-bottom: 4px;">
        ● DEMO PID 4192 (Simulated Run): python -m torch.distributed.run train_transformer.py
    </div>
    <div style="color: var(--secondary-text); font-size: 0.76rem; margin-bottom: 6px;">
        Demo Model: RoBERTa-Custom-NLP (Simulated Telemetry) | Batch: 64 | FP16 | Loss: CrossEntropy
    </div>
    <div style="margin-bottom: 4px;">
        Demo Epoch [48/100]: <span style="color: var(--terminal-green);">${epochBar}</span> ${epochPct}% (Step ${step.toLocaleString()} / ${totalSteps.toLocaleString()})
    </div>
    <div class="nvtop-loss-ticker">
        Demo Loss: ${loss.toFixed(4)} ↓ | Demo Val Loss: ${valLoss.toFixed(4)} ↓ | PPL: 1.15 | LR: 3.2e-5
    </div>
</div>

<div class="nvtop-controls">
    <span>Simulated demonstration data · Press <strong style="color: var(--accent-orange);">Q</strong> or <strong style="color: var(--accent-orange);">ESC</strong> to exit monitor</span>
    <button class="nvtop-quit-btn" onclick="stopNvtopMonitor()">[✕ Close Monitor]</button>
</div>
        `;
        body.scrollTop = body.scrollHeight;
    }

    renderNvtop();

    const reducedMotion = typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nvtopRefreshMs = reducedMotion ? 2400 : 800;

    nvtopInterval = setInterval(() => {
        if (!nvtopActive) return;
        step += 8;
        if (step > totalSteps) step = totalSteps;
        loss = Math.max(0.042, loss - (Math.random() * 0.0012 - 0.0003));
        valLoss = Math.max(0.051, valLoss - (Math.random() * 0.0009 - 0.0002));
        temp = Math.round(58 + Math.random() * 3);
        power = Math.round(280 + Math.random() * 25);
        gpuUtil = Math.round(87 + Math.random() * 7);
        vramUsed = Math.min(23.5, 16.2 + Math.random() * 0.4);
        renderNvtop();
    }, nvtopRefreshMs);

    function nvtopKeyHandler(e) {
        if (!nvtopActive) return;
        if (e.key.toLowerCase() === 'q' || e.key === 'Escape') {
            stopNvtopMonitor();
        }
    }

    document.addEventListener('keydown', nvtopKeyHandler);
    window._nvtopKeyHandler = nvtopKeyHandler;
}

function stopNvtopMonitor() {
    if (!nvtopActive) return;
    nvtopActive = false;
    if (nvtopInterval) {
        clearInterval(nvtopInterval);
        nvtopInterval = null;
    }
    if (window._nvtopKeyHandler) {
        document.removeEventListener('keydown', window._nvtopKeyHandler);
        window._nvtopKeyHandler = null;
    }
    appendCliOutput('[NVTOP] Monitor session stopped.');
    if (typeof playClickSound === 'function') playClickSound(450, 0.02);
}

window.stopNvtopMonitor = stopNvtopMonitor;

// ─── Terminal Window & Modal Management ──────────────────────────────────
let lastModalTrigger = null;
let toastTimer = null;

function applyFloatingCliState(minimized) {
    const bar = document.getElementById('cliFloatingBar');
    const toggleBtn = document.getElementById('cliFloatToggle');
    if (!bar) return;
    bar.classList.toggle('is-minimized', minimized);
    if (toggleBtn) {
        toggleBtn.setAttribute('aria-expanded', String(!minimized));
    }
}

function toggleFloatingCliBar() {
    const bar = document.getElementById('cliFloatingBar');
    if (!bar) return;
    const nextMinimized = !bar.classList.contains('is-minimized');
    applyFloatingCliState(nextMinimized);
    try {
        sessionStorage.setItem('cli_float_minimized', nextMinimized ? '1' : '0');
    } catch (e) {}
    if (!nextMinimized) {
        const input = document.getElementById('cliCommandInput');
        if (input) input.focus();
    }
}

function toggleTerminalModal() {
    const modal = document.getElementById('terminalModal');
    if (!modal) return;

    const isOpening = !modal.classList.contains('active');
    if (isOpening) {
        lastModalTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
        updatePromptDisplay();
        const input = document.getElementById('modalCliInput');
        if (input) setTimeout(() => input.focus(), 20);
        showToast('CLI Terminal session opened. Type "help" for commands.');
    } else {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
        if (nvtopActive) stopNvtopMonitor();
        if (typeof window.stopSnakeGame === 'function') window.stopSnakeGame();
        if (lastModalTrigger && typeof lastModalTrigger.focus === 'function') {
            lastModalTrigger.focus();
            lastModalTrigger = null;
        }
    }
}

function showToast(msg) {
    let toast = document.getElementById('terminalToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'terminalToast';
        toast.className = 'terminal-toast';
        toast.setAttribute('role', 'status');
        toast.setAttribute('aria-live', 'polite');
        document.body.appendChild(toast);
    }

    toast.textContent = `> ${msg}`;
    toast.classList.add('show');

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove('show');
        toastTimer = null;
    }, 2800);
}

window.toggleFloatingCliBar = toggleFloatingCliBar;

// ─── Command Processor ───────────────────────────────────────────────────
function processCommand(rawCmd) {
    const cmd = rawCmd.trim();
    if (!cmd) return;

    commandHistory.push(cmd);
    historyIndex = commandHistory.length;

    appendCliOutput(`sirjan@gyr0byte:${currentVfsPath}$ ${rawCmd}`, 'prompt');

    const normalizedCmd = cmd.toLowerCase().replace(/\s+/g, ' ').trim();
    if (typeof btoa === 'function' && btoa(normalizedCmd) === 'aSBsb3ZlIGlzaGFh') {
        const secretPayload = 'ICAgICAgIC9cXy9cICAKICAgICAgKCBvLm8gKSAgIPCfkpYgIkkgbG92ZSB5b3UgU2FudSEg4p2k77iPIgogICAgICAoID7wn4y5PCApICB+IGZyb20gR2F1cmF2IHdpdGggYSBmbG93ZXIgZm9yIHlvdSEKICAgICAgIC8gICBcICAKICAgICAgKCAiICIgKQoK4pSM4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSQCuKUgiAg4pyoIFNQRUNJQUwgU0VDUkVUIEVOQ1JZUFRFRCBUUkFOU01JU1NJT04gVU5MT0NLRUQg4pyoICDilIIK4pSU4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSYCgpEZWFyIElzaGFhLApZb3UgYXJlIG15IGZhdm9yaXRlIGFsZ29yaXRobSBpbiB0aGlzIGNoYW90aWMgd29ybGQuCk91dCBvZiA4IGJpbGxpb24gcHJvY2Vzc2VzIHJ1bm5pbmcgb24gRWFydGgsCnlvdSBhcmUgdGhlIG9ubHkgdGhyZWFkIHRoYXQgbWF0dGVycyB0byBtZS4KCk5vIG1hdHRlciBob3cgbWFueSBsaW5lcyBvZiBjb2RlIEkgd3JpdGUsIApteSBoZWFydCB3aWxsIGFsd2F5cyBjb21waWxlIGZvciB5b3UuIPCfjLkKCiJJIGxvdmUgeW91IFNhbnUhIOKdpO+4jyIgCiBGb3JldmVyICYgQWx3YXlzLCAKIH4gR2F1cmF2IChneXIwYnl0ZSkg8J+Slg==';
        const decodedMsg = new TextDecoder().decode(Uint8Array.from(atob(secretPayload), c => c.charCodeAt(0)));
        appendCliOutput(decodedMsg);
        if (typeof playClickSound === 'function') {
            playClickSound(1050, 0.05);
            setTimeout(() => playClickSound(1250, 0.05), 150);
        }
        return;
    }

    const args = cmd.split(' ');
    const mainCmd = args[0].toLowerCase();

    switch (mainCmd) {
        case 'help':
            appendCliOutput(
`Gyr0shell v2.6.0 Available Commands:
  pwd             Print working directory
  cd <dir>        Change directory (cd ~, cd .., cd skills, cd -)
  ls [-la]        List directory contents & permissions
  tree            Display directory tree hierarchy
  cat <file>      Display file content (e.g. cat .bashrc, cat whoami.txt)
  nvtop / btop    Launch simulated GPU & PyTorch training demo (demo data)
  neofetch        Display system & developer architecture info
  whoami          Display profile information
  skills          List engineering skills & tools (synced with SKILLS_DATA)
  projects / repo List featured projects & repositories
  education / edu Display academic degree & certifications
  certifications  Display verified certifications & course certificates
  stats           View GitHub stats & contribution metrics
  contact         Open contact channel
  theme [name]    Switch color theme [green | amber | cyan | matrix]
  audio           Toggle mechanical keyboard sound FX
  matrix          Toggle Matrix digital rain canvas
  cowsay <msg>    Render ASCII cow with custom message
  sudo hire       Initiate recruitment sequence
  play snake      Launch ASCII Snake mini-game
  clear           Clear terminal output buffer
  exit / close    Close terminal modal window
  top / home      Scroll to top of page

[Tip: Press Tab to autocomplete commands, files & directories]`
            );
            break;

        case 'pwd':
            executePwd();
            break;

        case 'cd':
            executeCd(args[1]);
            break;

        case 'ls':
            executeLs(args.slice(1));
            break;

        case 'tree':
            executeTree();
            break;

        case 'cat':
            executeCat(args[1]);
            break;

        case 'nvtop':
        case 'btop':
        case 'gpu':
            launchNvtopMonitor();
            break;

        case 'neofetch':
        case 'fastfetch':
            const actState = (typeof window !== 'undefined' && window.ACTIVITY_STATE) ? window.ACTIVITY_STATE : null;
            const currentStreakDisplay = (actState && actState.contributions.stats)
                ? `${actState.contributions.stats.currentStreak}d active streak (${actState.contributions.status})`
                : 'streak unavailable';
            const publicRepoDisplay = (actState && actState.profile.data)
                ? `${actState.profile.data.public_repos} Public Repos (${actState.profile.status})`
                : 'Repos unavailable';
            const contribsSummary = (actState && actState.contributions.stats)
                ? `${actState.contributions.stats.totalContributions.toLocaleString()} contributions (12 mo)`
                : 'contributions unavailable';
            if (window.innerWidth <= 600) {
                appendCliOutput(
`sirjan@gyr0byte
---------------
OS: Nepal-OS Linux x86_64 / WebKernel
Host: Itahari International College (London Met)
Activity: ${currentStreakDisplay}
Status: Open to Remote AI/ML Internships
Shell: Gyr0shell v2.6.0
Primary: Python, PyTorch, SQL
Focus: ML, DL, NLP, GenAI, RAG, Agentic AI`
                );
            } else {
                appendCliOutput(
`       /\\          sirjan@gyr0byte
      /  \\         ---------------
     / /\\ \\        OS: Nepal-OS Linux x86_64 (WebKernel v2.6)
    / /  \\ \\       Host: Itahari International College (London Met)
   / /____\\ \\      Activity: ${currentStreakDisplay}
  /_/        \\_\\   Status: Open to Remote AI/ML Internships
                   Shell: Gyr0shell v2.6.0
                   Primary: Python, PyTorch, Scikit-learn
                   Focus: ML, DL, NLP, GenAI, RAG, Agentic AI
                   GitHub: ${publicRepoDisplay} | ${contribsSummary}`
                );
            }
            break;

        case 'whoami':
            appendCliOutput(`Sirjan Dulal (gyr0byte) | AI/ML Developer & Computing Student\nBelbari, Morang, Nepal | BSc (Hons) Computing @ IIC (London Metropolitan University)\nSep 2025 – May 2028 (expected) · Year 2, Sem 1 · A grades in all five first-year modules\nFocus: ML, DL, NLP, Generative AI, RAG & Agentic AI | Open to remote AI/ML internships`);
            document.getElementById('whoami')?.scrollIntoView({ behavior: 'smooth' });
            break;

        case 'skills':
            appendCliOutput(formatCliSkillsList());
            document.getElementById('skills')?.scrollIntoView({ behavior: 'smooth' });
            break;

        case 'education':
        case 'edu':
            appendCliOutput(formatCliEducation());
            document.getElementById('education')?.scrollIntoView({ behavior: 'smooth' });
            break;

        case 'certifications':
        case 'certs':
            appendCliOutput(formatCliCertifications());
            document.getElementById('education')?.scrollIntoView({ behavior: 'smooth' });
            break;

        case 'projects':
        case 'repositories':
        case 'repo':
        case 'git':
            appendCliOutput(formatCliProjectsList());
            document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
            break;

        case 'stats':
        case 'curl':
            appendCliOutput(formatCliActivityStats());
            document.getElementById('stats')?.scrollIntoView({ behavior: 'smooth' });
            break;

        case 'contact':
        case 'send':
            appendCliOutput(`Contact endpoint: gqurav69@gmail.com\nGitHub: github.com/gyr0byte\nLinkedIn: linkedin.com/in/gaurav-dulal-gyrobyte\nCV: sirjan-dulal.com.np/resume/Sirjan_Dulal_CV.pdf`);
            document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
            break;

        case 'matrix':
            toggleMatrix();
            appendCliOutput(`[SYSTEM] Matrix digital rain toggled.`);
            break;

        case 'theme':
            const themeName = args[1]?.toLowerCase();
            if (['green', 'amber', 'cyan', 'matrix', 'light', 'dark'].includes(themeName)) {
                if (themeName === 'light') {
                    setTheme('light');
                } else if (themeName === 'dark') {
                    setTheme('green');
                } else {
                    setTheme(themeName);
                }
                appendCliOutput(`[SYSTEM] Theme switched to: ${themeName}`);
            } else {
                appendCliOutput(`Usage: theme [green | amber | cyan | matrix | light | dark]`);
            }
            break;

        case 'audio':
        case 'sound':
            toggleAudio();
            appendCliOutput(`[SYSTEM] Audio toggled.`);
            break;

        case 'cowsay':
            const msg = args.slice(1).join(' ') || 'Open to remote AI/ML internships!';
            const border = '-'.repeat(msg.length + 2);
            appendCliOutput(
` ${border}
< ${msg} >
 ${border}
        \\   ^__^
         \\  (oo)\\_______
            (__)\\       )/\\
                ||----w |
                ||     ||`
            );
            break;

        case 'sudo':
            if (args[1]?.toLowerCase() === 'hire') {
                appendCliOutput(
`[ACCESS GRANTED] Initiating recruitment sequence...
> Candidate: Sirjan Dulal (gyr0byte)
> Alignment: Remote AI/ML, NLP, Generative AI & Agentic AI Internships
> Email: gqurav69@gmail.com
> Redirecting to contact form...`
                );
                document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
            } else {
                appendCliOutput(`sudo: ${args.slice(1).join(' ')}: command not found. Try 'sudo hire'.`);
            }
            break;

        case 'clear':
            const body = document.getElementById('modalCliBody');
            if (body) body.innerHTML = '';
            break;

        case 'exit':
        case 'close':
            toggleTerminalModal();
            break;

        case 'top':
        case 'home':
            window.scrollTo({ top: 0, behavior: 'smooth' });
            appendCliOutput(`Scrolled to top.`);
            break;

        case 'play':
            if (args[1]?.toLowerCase() === 'snake') {
                launchSnakeGame();
            } else {
                appendCliOutput(`play: unknown game '${args[1] || ''}'. Available: snake`, 'error');
            }
            break;

        default:
            appendCliOutput(`Command not found: '${rawCmd}'. Type 'help' for available commands.`, 'error');
            break;
    }
}

function appendCliOutput(text, type = 'normal') {
    const body = document.getElementById('modalCliBody');
    if (!body) return;

    const line = document.createElement('div');
    line.className = 'cli-output-line';

    if (type === 'prompt') {
        const promptPrefix = `sirjan@gyr0byte:${currentVfsPath}$`;
        const cmdPart = text.startsWith(promptPrefix) ? text.slice(promptPrefix.length).trim() : text;
        line.innerHTML = `<span class="cmd-prompt">${promptPrefix}</span> <span class="cmd-text">${escapeHtml(cmdPart)}</span>`;
    } else if (type === 'error') {
        line.style.color = 'var(--accent-orange)';
        line.textContent = text;
    } else {
        line.textContent = text;
    }

    body.appendChild(line);
    body.scrollTop = body.scrollHeight;
}

function appendCliOutputHtml(htmlContent) {
    const body = document.getElementById('modalCliBody');
    if (!body) return;

    const line = document.createElement('div');
    line.className = 'cli-output-line';
    line.innerHTML = htmlContent;
    body.appendChild(line);
    body.scrollTop = body.scrollHeight;
}

function escapeHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function setTheme(theme) {
    const themeClasses = ['theme-light', 'theme-amber', 'theme-cyan', 'theme-matrix'];
    document.body.classList.remove(...themeClasses);
    document.documentElement.classList.remove(...themeClasses);
    if (theme === 'light') {
        document.body.classList.add('theme-light');
        document.documentElement.classList.add('theme-light');
        try { localStorage.setItem('portfolio_theme_mode', 'light'); } catch(e){}
        if (typeof updateThemeButtonLabels === 'function') updateThemeButtonLabels(true);
    } else {
        if (theme !== 'green') {
            document.body.classList.add(`theme-${theme}`);
        }
        try { localStorage.setItem('portfolio_theme_mode', 'dark'); } catch(e){}
        if (typeof updateThemeButtonLabels === 'function') updateThemeButtonLabels(false);
    }
    showToast(`Theme updated to ${theme.toUpperCase()}`);
}

// ─── Input & Event Handlers ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    updatePromptDisplay();

    const modalInput = document.getElementById('modalCliInput');
    const modalGhost = document.getElementById('modalCliGhost');

    if (modalInput) {
        modalInput.addEventListener('input', () => {
            updateGhostText(modalInput, modalGhost);
        });

        modalInput.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                e.preventDefault();
                if (!acceptGhostSuggestion(modalInput, modalGhost)) {
                    handleTabCompletion(modalInput);
                }
                updateGhostText(modalInput, modalGhost);
            } else if (e.key === 'ArrowRight') {
                if (modalInput.selectionStart === modalInput.value.length && modalGhost && modalGhost.dataset.suggestion) {
                    e.preventDefault();
                    acceptGhostSuggestion(modalInput, modalGhost);
                }
            } else if (e.key === 'Enter') {
                const value = modalInput.value;
                modalInput.value = '';
                updateGhostText(modalInput, modalGhost);
                processCommand(value);
            } else if (e.key === 'ArrowUp') {
                if (historyIndex > 0) {
                    historyIndex--;
                    modalInput.value = commandHistory[historyIndex] || '';
                    updateGhostText(modalInput, modalGhost);
                }
            } else if (e.key === 'ArrowDown') {
                if (historyIndex < commandHistory.length - 1) {
                    historyIndex++;
                    modalInput.value = commandHistory[historyIndex] || '';
                    updateGhostText(modalInput, modalGhost);
                } else {
                    historyIndex = commandHistory.length;
                    modalInput.value = '';
                    updateGhostText(modalInput, modalGhost);
                }
            }
        });
    }

    // Floating bar CLI input
    const floatingInput = document.getElementById('cliCommandInput');
    const floatingGhost = document.getElementById('floatingCliGhost');

    if (floatingInput) {
        floatingInput.addEventListener('input', () => {
            updateGhostText(floatingInput, floatingGhost);
        });

        floatingInput.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                e.preventDefault();
                if (!acceptGhostSuggestion(floatingInput, floatingGhost)) {
                    handleTabCompletion(floatingInput);
                }
                updateGhostText(floatingInput, floatingGhost);
            } else if (e.key === 'ArrowRight') {
                if (floatingInput.selectionStart === floatingInput.value.length && floatingGhost && floatingGhost.dataset.suggestion) {
                    e.preventDefault();
                    acceptGhostSuggestion(floatingInput, floatingGhost);
                }
            } else if (e.key === 'Enter') {
                const val = floatingInput.value;
                floatingInput.value = '';
                updateGhostText(floatingInput, floatingGhost);
                if (val.trim()) {
                    const modal = document.getElementById('terminalModal');
                    if (modal && !modal.classList.contains('active')) {
                        toggleTerminalModal();
                    }
                    processCommand(val);
                }
            }
        });
    }

    // Restore minimized floating CLI preference
    try {
        if (sessionStorage.getItem('cli_float_minimized') === '1') {
            applyFloatingCliState(true);
        }
    } catch (e) {}

    // Close modal when clicking backdrop & trap focus inside active dialog
    const modalOverlay = document.getElementById('terminalModal');
    if (modalOverlay) {
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay && modalOverlay.classList.contains('active')) {
                toggleTerminalModal();
            }
        });
        modalOverlay.addEventListener('keydown', (e) => {
            if (e.key !== 'Tab' || !modalOverlay.classList.contains('active')) return;
            const focusable = Array.from(modalOverlay.querySelectorAll('button, input, a[href], [tabindex]:not([tabindex="-1"])'))
                .filter(el => !el.disabled && el.offsetParent !== null);
            if (!focusable.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        });
    }

    // Global keyboard shortcuts `Ctrl + ~` to open Terminal Modal and `Escape` to close
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === '`') {
            e.preventDefault();
            toggleTerminalModal();
        } else if (e.key === 'Escape') {
            if (nvtopActive) {
                stopNvtopMonitor();
            } else {
                const modal = document.getElementById('terminalModal');
                if (modal && modal.classList.contains('active')) {
                    toggleTerminalModal();
                }
            }
        }
    });
});

function runQuickCmd(cmd) {
    const modal = document.getElementById('terminalModal');
    if (modal && !modal.classList.contains('active')) {
        toggleTerminalModal();
    }
    processCommand(cmd);
}

window.toggleTerminalModal = toggleTerminalModal;
window.setTheme = setTheme;
window.showToast = showToast;
window.runQuickCmd = runQuickCmd;

// ─── ASCII Snake Mini-Game ──────────────────────────────────────────────
let snakeGameActive = false;
let snakeInterval = null;

function launchSnakeGame() {
    if (snakeGameActive) {
        appendCliOutput('[SNAKE] Game already running! Press Q to quit.', 'error');
        return;
    }

    const body = document.getElementById('modalCliBody');
    if (!body) return;

    snakeGameActive = true;
    const W = 20, H = 12;
    let snake = [{ x: 10, y: 6 }];
    let dir = { x: 1, y: 0 };
    let nextDir = { x: 1, y: 0 };
    let food = spawnFood();
    let score = 0;
    let gameOver = false;

    function spawnFood() {
        let fx, fy;
        do {
            fx = Math.floor(Math.random() * W);
            fy = Math.floor(Math.random() * H);
        } while (snake.some(s => s.x === fx && s.y === fy));
        return { x: fx, y: fy };
    }

    const gameDiv = document.createElement('div');
    gameDiv.id = 'snakeGameDisplay';
    gameDiv.style.cssText = 'font-family: var(--font-mono); font-size: 0.82rem; line-height: 1.15; white-space: pre; color: var(--terminal-green); margin-top: 0.5rem;';
    body.appendChild(gameDiv);

    function render() {
        let screen = '┌' + '──'.repeat(W) + '┐\n';
        for (let y = 0; y < H; y++) {
            let row = '│';
            for (let x = 0; x < W; x++) {
                if (snake[0].x === x && snake[0].y === y) {
                    row += '██';
                } else if (snake.some(s => s.x === x && s.y === y)) {
                    row += '░░';
                } else if (food.x === x && food.y === y) {
                    row += '◆◆';
                } else {
                    row += '  ';
                }
            }
            row += '│';
            screen += row + '\n';
        }
        screen += '└' + '──'.repeat(W) + '┘\n';
        screen += ` SCORE: ${score}  |  WASD/Arrows to move  |  Q to quit`;
        gameDiv.textContent = screen;
        body.scrollTop = body.scrollHeight;
    }

    function tick() {
        if (gameOver) return;
        dir = { ...nextDir };
        const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

        if (head.x < 0 || head.x >= W || head.y < 0 || head.y >= H || snake.some(s => s.x === head.x && s.y === head.y)) {
            gameOver = true;
            clearInterval(snakeInterval);
            snakeInterval = null;
            snakeGameActive = false;
            document.removeEventListener('keydown', snakeKeyHandler);
            gameDiv.textContent += `\n\n  ██ GAME OVER ██  Final Score: ${score}\n  Type 'play snake' to play again.`;
            body.scrollTop = body.scrollHeight;
            if (typeof playClickSound === 'function') playClickSound(200, 0.05);
            return;
        }

        snake.unshift(head);
        if (head.x === food.x && head.y === food.y) {
            score++;
            food = spawnFood();
            if (typeof playClickSound === 'function') playClickSound(900, 0.02);
        } else {
            snake.pop();
        }
        render();
    }

    function snakeKeyHandler(e) {
        if (!snakeGameActive) return;
        const key = e.key.toLowerCase();
        switch (key) {
            case 'w': case 'arrowup':
                if (dir.y !== 1) nextDir = { x: 0, y: -1 };
                e.preventDefault();
                break;
            case 's': case 'arrowdown':
                if (dir.y !== -1) nextDir = { x: 0, y: 1 };
                e.preventDefault();
                break;
            case 'a': case 'arrowleft':
                if (dir.x !== 1) nextDir = { x: -1, y: 0 };
                e.preventDefault();
                break;
            case 'd': case 'arrowright':
                if (dir.x !== -1) nextDir = { x: 1, y: 0 };
                e.preventDefault();
                break;
            case 'q': case 'escape':
                gameOver = true;
                clearInterval(snakeInterval);
                snakeInterval = null;
                snakeGameActive = false;
                document.removeEventListener('keydown', snakeKeyHandler);
                gameDiv.textContent += `\n\n  Game quit. Final Score: ${score}`;
                body.scrollTop = body.scrollHeight;
                break;
        }
    }

    function stopSnakeCleanup() {
        if (!snakeGameActive) return;
        gameOver = true;
        if (snakeInterval) {
            clearInterval(snakeInterval);
            snakeInterval = null;
        }
        snakeGameActive = false;
        document.removeEventListener('keydown', snakeKeyHandler);
        gameDiv.textContent += `\n\n  Game stopped. Final Score: ${score}`;
        body.scrollTop = body.scrollHeight;
    }

    window.stopSnakeGame = stopSnakeCleanup;
    document.addEventListener('keydown', snakeKeyHandler);
    appendCliOutput('[SNAKE] Game launched! Use WASD or Arrow keys. Press Q to quit.');
    render();
    snakeInterval = setInterval(tick, 180);
}
