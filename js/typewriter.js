// Focus Switcher Typewriter Effect (non-blocking, reduced-motion aware)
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

function prefersReducedMotion() {
    return typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function tickRoleTypewriter() {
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

    roleTimer = setTimeout(tickRoleTypewriter, typeSpeed);
}

function startRoleTypewriter() {
    const roleText = document.getElementById('roleText');
    if (!roleText) return;

    // Keep first focus phrase immediately visible
    roleText.textContent = roles[0];

    if (prefersReducedMotion()) {
        return;
    }

    if (roleStarted) return;
    roleStarted = true;
    roleTimer = setTimeout(tickRoleTypewriter, 2600);
}

window.startRoleTypewriter = startRoleTypewriter;
