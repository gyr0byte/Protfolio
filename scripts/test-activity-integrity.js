'use strict';

const assert = require('assert');

// Lightweight in-memory localStorage mock
function createStorageMock() {
    const store = new Map();
    return {
        getItem(k) { return store.has(k) ? store.get(k) : null; },
        setItem(k, v) { store.set(k, String(v)); },
        removeItem(k) { store.delete(k); },
        clear() { store.clear(); }
    };
}

function makeDay(date, count, level) {
    return { date, count, level: level !== undefined ? level : (count > 0 ? 2 : 0) };
}

async function runTests() {
    global.localStorage = createStorageMock();
    global.window = global;
    const stats = require('../js/stats.js');
    const {
        computeContributionStats,
        validateContributionsPayload,
        validateGitHubProfile,
        validateLeetCodePayload,
        buildHeatmapCells,
        renderCounterValue,
        loadActivityData,
        CACHE_KEY
    } = stats;

    // 1. Unsorted + duplicate dates + missing-day gap + zero-today / active-yesterday
    const sample = [
        makeDay('2026-12-21', 5, 2),
        makeDay('2026-12-22', 0, 0), // today is 0 -> streak continues from yesterday
        makeDay('2026-12-20', 3, 1),
        makeDay('2026-12-20', 4, 2), // duplicate date -> deduped
        makeDay('2026-12-18', 2, 1), // gap on 2026-12-19 breaks streak
        makeDay('2026-12-17', 6, 3),
        makeDay('2026-12-16', 1, 1)
    ];
    const computed = computeContributionStats(sample, '2026-12-22');
    assert.strictEqual(computed.currentStreak, 2, 'Current streak should stop at missing 2026-12-19');
    assert.strictEqual(computed.longestStreak, 3, 'Longest streak should be 3 (Dec 16-18)');
    assert.strictEqual(computed.totalContributions, 18, 'Duplicate Dec 20 should not double-count (5+0+4+2+6+1)');
    assert.strictEqual(computed.rangeStart, '2026-12-16');
    assert.strictEqual(computed.rangeEnd, '2026-12-22');

    // 2. Stale API window (last day older than yesterday) -> currentStreak must be 0
    const stale = computeContributionStats([makeDay('2026-12-10', 8, 4), makeDay('2026-12-11', 3, 2)], '2026-12-22');
    assert.strictEqual(stale.currentStreak, 0, 'Stale window must produce currentStreak 0');
    assert.strictEqual(stale.longestStreak, 2);

    // 3. Validators reject malformed payloads
    assert.throws(() => validateGitHubProfile({ public_repos: '32' }));
    assert.throws(() => validateGitHubProfile(null));
    assert.throws(() => validateContributionsPayload({ contributions: [] }));
    assert.throws(() => validateContributionsPayload({ contributions: [{ date: '2026-02-30', count: 1, level: 1 }] }));
    assert.throws(() => validateContributionsPayload({ contributions: [{ date: '2026-12-22', count: -1, level: 0 }] }));
    assert.throws(() => validateContributionsPayload({ contributions: [{ date: '2026-12-22', count: 1, level: 9 }] }));
    assert.throws(() => validateLeetCodePayload({ solvedProblem: 50, easySolved: 30, mediumSolved: '15', hardSolved: 5 }));

    // 4. Full live success — verify each endpoint requested EXACTLY ONCE
    global.localStorage.clear();
    let callCounts = { profile: 0, contributions: 0, leetcode: 0 };
    const liveContribPayload = {
        contributions: [
            makeDay('2026-12-20', 2, 1),
            makeDay('2026-12-21', 4, 2),
            makeDay('2026-12-22', 1, 1)
        ]
    };
    global.fetch = async (url) => {
        if (url.includes('api.github.com')) {
            callCounts.profile++;
            return { ok: true, json: async () => ({ public_repos: 27 }) };
        }
        if (url.includes('github-contributions-api')) {
            callCounts.contributions++;
            return { ok: true, json: async () => liveContribPayload };
        }
        if (url.includes('leetcode')) {
            callCounts.leetcode++;
            return { ok: true, json: async () => ({ solvedProblem: 80, easySolved: 50, mediumSolved: 25, hardSolved: 5 }) };
        }
        throw new Error('Unexpected URL: ' + url);
    };

    const stLive = await loadActivityData({ force: true });
    assert.strictEqual(callCounts.profile, 1, 'Profile endpoint fetched once');
    assert.strictEqual(callCounts.contributions, 1, 'Contributions endpoint fetched once');
    assert.strictEqual(callCounts.leetcode, 1, 'LeetCode endpoint fetched once');
    assert.strictEqual(stLive.overallStatus, 'live');
    assert.strictEqual(stLive.profile.data.public_repos, 27);
    assert.strictEqual(stLive.contributions.stats.totalContributions, 7);
    assert.strictEqual(stLive.leetcode.data.solvedProblem, 80);
    assert.ok(global.localStorage.getItem(CACHE_KEY), 'Valid live data saved to cache');

    // 5. Complete failure WITH valid cache -> returns 'cached' with timestamps (never fabricated)
    global.fetch = async () => { throw new Error('Network offline'); };
    const stCached = await loadActivityData({ force: true });
    assert.strictEqual(stCached.overallStatus, 'cached');
    assert.strictEqual(stCached.profile.status, 'cached');
    assert.strictEqual(stCached.profile.data.public_repos, 27);
    assert.ok(stCached.profile.fetchedAt, 'Cached entry preserves fetchedAt timestamp');
    assert.strictEqual(stCached.contributions.status, 'cached');
    assert.strictEqual(stCached.leetcode.status, 'cached');

    // 6. Complete failure with NO cache -> strictly 'unavailable' and null data
    global.localStorage.clear();
    global.fetch = async () => { throw new Error('Network offline'); };
    const stUnavail = await loadActivityData({ force: true });
    assert.strictEqual(stUnavail.overallStatus, 'unavailable');
    assert.strictEqual(stUnavail.profile.data, null);
    assert.strictEqual(stUnavail.contributions.data, null);
    assert.strictEqual(stUnavail.contributions.stats, null);
    assert.strictEqual(stUnavail.leetcode.data, null);

    // 7. Partial failure + malformed JSON payload
    global.localStorage.clear();
    global.fetch = async (url) => {
        if (url.includes('api.github.com')) return { ok: true, json: async () => ({ public_repos: 28 }) };
        if (url.includes('github-contributions-api')) return { ok: true, json: async () => ({ contributions: 'corrupt' }) };
        const abortErr = new Error('The operation was aborted.');
        abortErr.name = 'AbortError';
        throw abortErr;
    };
    const stPartial = await loadActivityData({ force: true });
    assert.strictEqual(stPartial.overallStatus, 'partial');
    assert.strictEqual(stPartial.profile.status, 'live');
    assert.strictEqual(stPartial.profile.data.public_repos, 28);
    assert.strictEqual(stPartial.contributions.status, 'unavailable');
    assert.strictEqual(stPartial.contributions.data, null);
    assert.strictEqual(stPartial.leetcode.status, 'unavailable');
    assert.strictEqual(stPartial.leetcode.data, null);

    // 8. Synchronous counter rendering (never negative, no animation race)
    function makeElMock() {
        const attrs = new Map();
        return {
            textContent: '',
            setAttribute(k, v) { attrs.set(k, String(v)); },
            removeAttribute(k) { attrs.delete(k); },
            getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; }
        };
    }
    const counterEl = makeElMock();
    renderCounterValue(counterEl, 0, '');
    assert.strictEqual(counterEl.textContent, '0');
    assert.strictEqual(counterEl.getAttribute('data-target'), '0');
    renderCounterValue(counterEl, 298, '');
    assert.strictEqual(counterEl.textContent, '298');
    assert.strictEqual(counterEl.getAttribute('data-target'), '298');
    renderCounterValue(counterEl, 4352, '');
    assert.strictEqual(counterEl.textContent, (4352).toLocaleString());
    assert.strictEqual(counterEl.getAttribute('data-target'), '4352');
    for (const bad of [null, undefined, -5, Number.NaN, Number.POSITIVE_INFINITY]) {
        renderCounterValue(counterEl, bad, '');
        assert.strictEqual(counterEl.textContent, '—', `Expected dash for invalid value ${bad}`);
        assert.strictEqual(counterEl.getAttribute('data-target'), null);
    }

    // 9. Heatmap calendar alignment when API omits intermediate date(s)
    const gapped = [
        makeDay('2026-12-20', 4, 2), // Sunday (UTC 0)
        makeDay('2026-12-18', 2, 1)  // Friday (UTC 5) — 2026-12-19 (Saturday) omitted
    ];
    const cal = buildHeatmapCells(gapped);
    assert.strictEqual(cal.startDayOfWeek, 5, '2026-12-18 is Friday (UTC day 5)');
    assert.strictEqual(cal.missingDaysCount, 1, '2026-12-19 should be tracked as missing');
    assert.strictEqual(cal.cells.length, 3, 'Calendar must keep contiguous 3-day sequence');
    assert.deepStrictEqual(cal.cells[0], { date: '2026-12-18', count: 2, level: 1, missing: false });
    assert.deepStrictEqual(cal.cells[1], { date: '2026-12-19', count: null, level: null, missing: true });
    assert.deepStrictEqual(cal.cells[2], { date: '2026-12-20', count: 4, level: 2, missing: false });
    assert.strictEqual((cal.startDayOfWeek + 2) % 7, 0, '2026-12-20 lands on Sunday column (0)');

    // 10. Concurrent retries coalesce into a single in-flight request; sequential retries re-fetch cleanly
    global.localStorage.clear();
    let retryCounts = { profile: 0, contributions: 0, leetcode: 0 };
    global.fetch = async (url) => {
        await new Promise((r) => setTimeout(r, 15));
        if (url.includes('api.github.com')) {
            retryCounts.profile++;
            return { ok: true, json: async () => ({ public_repos: 30 }) };
        }
        if (url.includes('github-contributions-api')) {
            retryCounts.contributions++;
            return { ok: true, json: async () => liveContribPayload };
        }
        if (url.includes('leetcode')) {
            retryCounts.leetcode++;
            return { ok: true, json: async () => ({ solvedProblem: 81, easySolved: 51, mediumSolved: 25, hardSolved: 5 }) };
        }
        throw new Error('Unexpected URL: ' + url);
    };
    await Promise.all([loadActivityData({ force: true }), loadActivityData({ force: true })]);
    assert.deepStrictEqual(retryCounts, { profile: 1, contributions: 1, leetcode: 1 }, 'Concurrent retries must coalesce');
    await loadActivityData({ force: true });
    assert.deepStrictEqual(retryCounts, { profile: 2, contributions: 2, leetcode: 2 }, 'Sequential retry must fetch fresh data');

    console.log('OK: All 10 activity data integrity test groups passed.');
}

runTests().catch((err) => {
    console.error('FAILED:', err);
    process.exit(1);
});
