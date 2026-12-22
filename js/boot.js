// Hero Status Hydration & Uptime Badge
// Non-blocking: all primary hero content is rendered immediately in static HTML.
function runBootSequence() {
    if (typeof window.startRoleTypewriter === 'function') {
        window.startRoleTypewriter();
    }
}

function updateUptimeBadge() {
    const uptimeBadge = document.getElementById('uptimeBadge');
    if (uptimeBadge) {
        const startDate = new Date('2026-03-09T00:00:00Z');
        const now = new Date();
        const diffDays = Math.max(0, Math.floor((now.getTime() - startDate.getTime()) / 86400000));
        uptimeBadge.textContent = `[Site online: ${diffDays} days]`;
    }
}
