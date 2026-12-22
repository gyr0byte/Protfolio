// Global helper functions for Contact Form UI
function copyEmailToClipboard() {
    const emailVal = 'gqurav69@gmail.com';
    navigator.clipboard.writeText(emailVal).then(() => {
        const btn = document.getElementById('btnCopyEmail');
        if (btn) {
            btn.textContent = '[COPIED! ✓]';
            btn.style.color = 'var(--amber-yellow)';
            btn.style.borderColor = 'var(--amber-yellow)';
            setTimeout(() => {
                btn.textContent = '[Copy 📋]';
                btn.style.color = 'var(--terminal-green)';
                btn.style.borderColor = 'var(--border)';
            }, 2000);
        }
        if (typeof showToast === 'function') {
            showToast('[COPIED] gqurav69@gmail.com copied to clipboard!');
        }
    }).catch(() => {
        alert('Email: gqurav69@gmail.com');
    });
}

function selectSubjectChip(btn, text) {
    const subjectInput = document.getElementById('formSubject');
    if (subjectInput) {
        subjectInput.value = text;
        subjectInput.focus();
    }
    document.querySelectorAll('#contact .subject-chips .chip-btn').forEach(c => {
        c.classList.remove('active');
        c.setAttribute('aria-pressed', 'false');
    });
    if (btn) {
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
    }
    if (typeof playClickSound === 'function') playClickSound(700, 0.02);
}

// Main Application Initialization
// ─── Dynamic Metadata Calculation ──────────────────────────────────
function initDynamicElements() {
    const copyrightEl = document.getElementById('dynamicCopyright');
    if (copyrightEl) {
        const curYear = new Date().getFullYear();
        copyrightEl.textContent = curYear <= 2025 ? '© 2025' : `© 2025–${curYear}`;
    }
}

// ─── Light/Dark Theme Mode Toggle ─────────────────────────────────
function toggleThemeMode() {
    const isLight = !document.body.classList.contains('theme-light');
    if (isLight) {
        document.body.classList.remove('theme-amber', 'theme-cyan', 'theme-matrix');
    }
    document.body.classList.toggle('theme-light', isLight);
    document.documentElement.classList.toggle('theme-light', isLight);
    const mode = isLight ? 'light' : 'dark';
    try {
        localStorage.setItem('portfolio_theme_mode', mode);
    } catch (e) {}

    updateThemeButtonLabels(isLight);
    if (typeof playClickSound === 'function') playClickSound(800, 0.02);
    if (typeof showToast === 'function') {
        showToast(`[THEME] Switched to ${isLight ? 'LIGHT' : 'DARK'} terminal mode`);
    }
}

function updateThemeButtonLabels(isLight) {
    const desktopBtn = document.getElementById('themeToggleBtn');
    const mobileBtn = document.getElementById('themeToggleBtnMobile');

    if (desktopBtn) {
        desktopBtn.textContent = isLight ? '☀️' : '🌙';
        desktopBtn.title = isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode';
        desktopBtn.setAttribute('aria-label', isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode');
    }
    if (mobileBtn) {
        mobileBtn.textContent = isLight ? '☀️ Light' : '🌙 Dark';
    }
}

function applyStoredTheme() {
    try {
        const saved = localStorage.getItem('portfolio_theme_mode');
        const isLight = saved === 'light';
        if (isLight) {
            document.body.classList.add('theme-light');
            document.documentElement.classList.add('theme-light');
        } else {
            document.body.classList.remove('theme-light');
            document.documentElement.classList.remove('theme-light');
        }
        updateThemeButtonLabels(isLight);
    } catch (e) {}
}

document.addEventListener('DOMContentLoaded', () => {
    // 1. Mouse Follower Crosshair (desktop fine-pointer only, rAF-throttled, reduced-motion aware)
    const follower = document.getElementById('cursorFollower');
    const finePointer = typeof window.matchMedia === 'function' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (follower && finePointer && !reducedMotion) {
        let mouseX = -100;
        let mouseY = -100;
        let cursorRaf = null;
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            if (!cursorRaf) {
                cursorRaf = requestAnimationFrame(() => {
                    follower.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
                    cursorRaf = null;
                });
            }
        }, { passive: true });
    }

    // 2. Mobile Navigation Toggle
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');
    const closeNavDrawer = () => {
        if (!navLinks || !navToggle) return;
        navLinks.classList.remove('show');
        navToggle.setAttribute('aria-expanded', 'false');
    };

    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('show');
            navToggle.setAttribute('aria-expanded', String(isOpen));
            playClickSound(650, 0.02);
        });

        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                closeNavDrawer();
                playClickSound(600, 0.015);
            });
        });

        navLinks.querySelectorAll('.mobile-nav-controls button').forEach(btn => {
            btn.addEventListener('click', () => {
                if (btn.textContent.includes('CLI')) {
                    closeNavDrawer();
                }
            });
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navLinks.classList.contains('show')) {
                closeNavDrawer();
                navToggle.focus();
            }
        });

        // Close mobile drawer automatically when resizing to desktop width
        if (typeof window.matchMedia === 'function') {
            const desktopMq = window.matchMedia('(min-width: 961px)');
            const onDesktopChange = (e) => {
                if (e.matches && navLinks.classList.contains('show')) {
                    closeNavDrawer();
                }
            };
            if (desktopMq.addEventListener) desktopMq.addEventListener('change', onDesktopChange);
            else if (desktopMq.addListener) desktopMq.addListener(onDesktopChange);
        }
    }

    // Hide floating CLI bar while typing inside contact form inputs (prevents virtual keyboard overlap)
    const formFields = document.querySelectorAll('#contactForm input, #contactForm textarea');
    formFields.forEach(field => {
        field.addEventListener('focus', () => document.body.classList.add('form-input-focused'));
        field.addEventListener('blur', () => {
            setTimeout(() => {
                const active = document.activeElement;
                if (!active || !active.closest || !active.closest('#contactForm')) {
                    document.body.classList.remove('form-input-focused');
                }
            }, 60);
        });
    });

    // 3. Scroll Section Active Navigation Tracker (rAF-throttled)
    const sections = document.querySelectorAll('section[id]');
    const navItems = document.querySelectorAll('.nav-links a[href^="#"]');
    let scrollTicking = false;

    const updateActiveNav = () => {
        let current = '';
        const scrollPos = window.scrollY;
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            if (scrollPos >= sectionTop) {
                current = section.getAttribute('id');
            }
        });

        navItems.forEach(item => {
            const matches = current && current !== 'hero' && item.getAttribute('href') === `#${current}`;
            item.classList.toggle('active', Boolean(matches));
        });
        scrollTicking = false;
    };

    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            scrollTicking = true;
            requestAnimationFrame(updateActiveNav);
        }
    }, { passive: true });

    // 4. Contact Form — Native HTML POST to Web3Forms with Interactive Telemetry
    const contactForm = document.getElementById('contactForm');
    const formMessage = document.getElementById('formMessage');
    const msgTelemetry = document.getElementById('messageTelemetry');

    if (formMessage && msgTelemetry) {
        formMessage.addEventListener('input', () => {
            const txt = formMessage.value;
            const charCount = txt.length;
            const wordCount = txt.trim() === '' ? 0 : txt.trim().split(/\s+/).length;
            const readTimeSec = Math.ceil(wordCount / 3.3);
            msgTelemetry.textContent = `[CHARS: ${charCount} | WORDS: ${wordCount} | EST. READ: ${readTimeSec}s]`;
        });
    }

    if (contactForm) {
        contactForm.addEventListener('submit', () => {
            const submitBtn = document.getElementById('formSubmitBtn');
            const statusDiv = document.getElementById('formStatus');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = '[ENCRYPTING PAYLOAD... 35%]';
            }
            if (statusDiv) {
                statusDiv.style.display = 'block';
                statusDiv.style.color = 'var(--amber-yellow)';
                statusDiv.textContent = '> Encrypting payload... Transmitting via Web3Forms SMTP relay...';
            }
            if (typeof playClickSound === 'function') playClickSound(900, 0.04);
        });

        // Show success toast if redirected back after submission
        if (window.location.search.includes('sent=true')) {
            setTimeout(() => {
                if (typeof showToast === 'function') showToast('[SUCCESS] Message delivered to gqurav69@gmail.com!');
                const statusDiv = document.getElementById('formStatus');
                if (statusDiv) {
                    statusDiv.style.display = 'block';
                    statusDiv.style.color = 'var(--terminal-green)';
                    statusDiv.innerHTML = '&gt; <span style="color: var(--terminal-green);">[SUCCESS] Message delivered successfully. Response expected shortly.</span>';
                }
                window.history.replaceState({}, '', window.location.pathname);
            }, 500);
        }
    }

    // 5. Initialize Modules
    applyStoredTheme();
    initDynamicElements();
    runBootSequence();
    updateUptimeBadge();

    // 6. Single-flight validated GitHub & LeetCode activity fetch (reuses data for counters & heatmap)
    if (typeof loadActivityData === 'function') {
        loadActivityData();
    }
});
