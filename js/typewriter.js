// Focus Switcher Typewriter Effect (non-blocking, offscreen/visibility-paused, reduced-motion aware)
(function() {
    'use strict';

    const roles = [
        "ML Pipelines & NLP",
        "RAG & Generative AI",
        "Agentic AI Workflows",
        "Python AI Systems"
    ];

    let roleIndex = 0;
    let charIndex = roles[0].length;
    let isDeleting = true;
    let roleStarted = false;
    let roleTimer = null;
    let isHeroVisible = true;
    let isPageVisible = !document.hidden;

    function prefersReducedMotion() {
        return typeof window !== 'undefined' &&
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function stopTimer() {
        if (roleTimer) {
            clearTimeout(roleTimer);
            roleTimer = null;
        }
    }

    function scheduleNext(delayMs) {
        stopTimer();
        if (!roleStarted || !isHeroVisible || !isPageVisible || prefersReducedMotion()) return;
        roleTimer = setTimeout(tickRoleTypewriter, delayMs);
    }

    function tickRoleTypewriter() {
        roleTimer = null;
        if (!isHeroVisible || !isPageVisible || prefersReducedMotion()) return;

        const roleText = document.getElementById('roleText');
        if (!roleText) return;

        const currentRole = roles[roleIndex];

        if (isDeleting) {
            charIndex = Math.max(0, charIndex - 1);
            roleText.textContent = currentRole.substring(0, charIndex);
        } else {
            charIndex = Math.min(currentRole.length, charIndex + 1);
            roleText.textContent = currentRole.substring(0, charIndex);
        }

        let typeSpeed = isDeleting ? 35 : 70;

        if (!isDeleting && charIndex === currentRole.length) {
            typeSpeed = 2600;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            roleIndex = (roleIndex + 1) % roles.length;
            typeSpeed = 320;
        }

        scheduleNext(typeSpeed);
    }

    function startRoleTypewriter() {
        const roleText = document.getElementById('roleText');
        if (!roleText) return;

        roleText.textContent = roles[0];

        if (prefersReducedMotion()) {
            stopTimer();
            return;
        }

        if (roleStarted) return;
        roleStarted = true;

        const heroSection = document.getElementById('hero');
        if (heroSection && 'IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    isHeroVisible = entry.isIntersecting;
                    if (isHeroVisible && isPageVisible) {
                        scheduleNext(600);
                    } else {
                        stopTimer();
                    }
                });
            }, { threshold: 0.05 });
            observer.observe(heroSection);
        }

        document.addEventListener('visibilitychange', () => {
            isPageVisible = !document.hidden;
            if (isHeroVisible && isPageVisible) {
                scheduleNext(600);
            } else {
                stopTimer();
            }
        });

        scheduleNext(2600);
    }

    window.startRoleTypewriter = startRoleTypewriter;
})();
