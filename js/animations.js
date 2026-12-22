// Scroll-triggered section reveal animations (fail-open, reduced-motion aware)
document.addEventListener('DOMContentLoaded', () => {
    const sections = Array.from(document.querySelectorAll('section:not(#hero)'));
    const dividers = Array.from(document.querySelectorAll('.section-divider'));
    const reducedMotion = typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function revealElement(el) {
        el.classList.add('revealed');
    }

    function revealHashTarget() {
        if (!window.location.hash) return;
        const target = document.getElementById(window.location.hash.slice(1));
        if (target && target.tagName === 'SECTION') {
            revealElement(target);
        }
    }

    // Never hide content when reduced motion is preferred or IntersectionObserver is unavailable
    if (reducedMotion || !('IntersectionObserver' in window)) {
        sections.forEach(revealElement);
        dividers.forEach(d => d.classList.add('typed'));
        return;
    }

    sections.forEach(el => {
        el.classList.add('reveal');
    });

    // Ensure hash-linked targets are immediately visible
    revealHashTarget();
    window.addEventListener('hashchange', revealHashTarget);

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                revealElement(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.01, rootMargin: '0px 0px 80px 0px' });

    sections.forEach(el => {
        if (!el.classList.contains('revealed')) {
            revealObserver.observe(el);
        }
    });

    // Safety fallback: never leave any section stuck invisible if scrolled quickly or observer misses
    setTimeout(() => {
        sections.forEach(el => {
            if (!el.classList.contains('revealed')) {
                revealElement(el);
                revealObserver.unobserve(el);
            }
        });
    }, 1800);

    const dividerObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('typed');
                observer.unobserve(entry.target);
                if (typeof playClickSound === 'function') playClickSound(500, 0.012);
            }
        });
    }, { threshold: 0.25 });

    dividers.forEach(d => dividerObserver.observe(d));
});
