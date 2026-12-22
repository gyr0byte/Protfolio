// Hero Status Hydration & Uptime Badge
// Non-blocking: all primary hero content is rendered immediately in static HTML.
function runBootSequence() {
    const heroStreak = document.getElementById('heroStreakVal');
    if (heroStreak) {
        const currentStreak = window.liveCurrentStreak || (typeof localStorage !== 'undefined' && localStorage.getItem('cached_gh_streak')) || '233+';
        heroStreak.textContent = `${currentStreak} days`;
    }

    if (typeof window.startRoleTypewriter === 'function') {
        window.startRoleTypewriter();
    }
}

function updateUptimeBadge() {
    const uptimeBadge = document.getElementById('uptimeBadge');
    if (uptimeBadge) {
        const startDate = new Date('2026-03-09T00:00:00');
        const now = new Date();
        const diffTime = Math.abs(now - startDate);
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        uptimeBadge.textContent = `[System uptime: ${diffDays} days]`;
    }
}
