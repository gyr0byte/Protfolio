// Validated GitHub & LeetCode Activity Engine (Single-Flight, Zero Fabricated Fallbacks)
// Sources (each requested at most once per page load unless explicitly retried):
//   - https://api.github.com/users/gyr0byte
//   - https://github-contributions-api.jogruber.de/v4/gyr0byte?y=last
//   - https://alfa-leetcode-api.onrender.com/gyr0byte/solved
(function(global) {
    'use strict';

    const GH_USERNAME = 'gyr0byte';
    const LC_USERNAME = 'gyr0byte';
    const CACHE_KEY = 'portfolio_activity_cache_v2';
    const REQUEST_TIMEOUT_MS = 8000;
    const DEFAULT_ENDPOINTS = {
        profile: `https://api.github.com/users/${GH_USERNAME}`,
        contributions: `https://github-contributions-api.jogruber.de/v4/${GH_USERNAME}?y=last`,
        leetcode: `https://alfa-leetcode-api.onrender.com/${LC_USERNAME}/solved`
    };

    const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
    const DAY_MS = 86400000;

    let inFlightPromise = null;

    const state = {
        overallStatus: 'loading', // 'loading' | 'live' | 'partial' | 'cached' | 'unavailable'
        profile: { status: 'loading', data: null, fetchedAt: null, error: null },
        contributions: { status: 'loading', data: null, stats: null, fetchedAt: null, error: null },
        leetcode: { status: 'loading', data: null, fetchedAt: null, error: null }
    };

    function getEndpoints() {
        if (global.__ACTIVITY_ENDPOINTS__ && typeof global.__ACTIVITY_ENDPOINTS__ === 'object') {
            return Object.assign({}, DEFAULT_ENDPOINTS, global.__ACTIVITY_ENDPOINTS__);
        }
        return DEFAULT_ENDPOINTS;
    }

    function parseUtcDayMs(dateStr) {
        if (typeof dateStr !== 'string' || !ISO_DATE_RE.test(dateStr)) return NaN;
        const parts = dateStr.split('-').map(Number);
        const ms = Date.UTC(parts[0], parts[1] - 1, parts[2]);
        const d = new Date(ms);
        if (
            d.getUTCFullYear() !== parts[0] ||
            d.getUTCMonth() !== parts[1] - 1 ||
            d.getUTCDate() !== parts[2]
        ) {
            return NaN;
        }
        return ms;
    }

    function toUtcDateStr(dateOrMs) {
        const d = typeof dateOrMs === 'number' ? new Date(dateOrMs) : dateOrMs;
        const y = d.getUTCFullYear();
        const m = String(d.getUTCMonth() + 1).padStart(2, '0');
        const day = String(d.getUTCDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    function formatTimestamp(isoStr) {
        if (!isoStr) return '';
        const d = new Date(isoStr);
        if (Number.isNaN(d.getTime())) return '';
        return `${d.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
    }

    function formatDateRange(startStr, endStr) {
        if (!startStr || !endStr) return 'rolling 12-month window';
        return `${startStr} to ${endStr}`;
    }

    function isNonNegInt(val) {
        return typeof val === 'number' && Number.isInteger(val) && val >= 0;
    }

    // ─── Strict API Validators ────────────────────────────────────────────
    function validateGitHubProfile(raw) {
        if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
            throw new Error('Malformed GitHub profile payload');
        }
        if (!isNonNegInt(raw.public_repos)) {
            throw new Error('Invalid public_repos field');
        }
        return {
            public_repos: raw.public_repos
        };
    }

    function validateContributionsPayload(raw) {
        if (!raw || typeof raw !== 'object' || !Array.isArray(raw.contributions)) {
            throw new Error('Malformed contributions payload');
        }
        if (raw.contributions.length === 0) {
            throw new Error('Empty contributions array');
        }

        const byDate = new Map();
        for (const item of raw.contributions) {
            if (!item || typeof item !== 'object') {
                throw new Error('Invalid contribution entry');
            }
            const ms = parseUtcDayMs(item.date);
            if (Number.isNaN(ms)) {
                throw new Error(`Invalid contribution date: ${item.date}`);
            }
            if (!isNonNegInt(item.count)) {
                throw new Error(`Invalid contribution count on ${item.date}`);
            }
            if (!isNonNegInt(item.level) || item.level > 4) {
                throw new Error(`Invalid contribution level on ${item.date}`);
            }
            // Deduplicate by keeping the most recent valid entry for a date
            byDate.set(item.date, {
                date: item.date,
                count: item.count,
                level: item.level
            });
        }

        return Array.from(byDate.values()).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    }

    function validateLeetCodePayload(raw) {
        if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
            throw new Error('Malformed LeetCode payload');
        }
        if (
            !isNonNegInt(raw.solvedProblem) ||
            !isNonNegInt(raw.easySolved) ||
            !isNonNegInt(raw.mediumSolved) ||
            !isNonNegInt(raw.hardSolved)
        ) {
            throw new Error('Invalid LeetCode solved counts');
        }
        return {
            solvedProblem: raw.solvedProblem,
            easySolved: raw.easySolved,
            mediumSolved: raw.mediumSolved,
            hardSolved: raw.hardSolved
        };
    }

    // ─── Accurate UTC Streak & Window Computation ─────────────────────────
    function computeContributionStats(contributions, referenceDateUtc) {
        if (!Array.isArray(contributions) || contributions.length === 0) {
            return {
                totalContributions: 0,
                currentStreak: 0,
                longestStreak: 0,
                rangeStart: null,
                rangeEnd: null,
                daysCount: 0
            };
        }

        // Normalize ordering & deduplicate in case called directly in tests
        const byDate = new Map();
        for (const entry of contributions) {
            if (!entry || Number.isNaN(parseUtcDayMs(entry.date)) || !isNonNegInt(entry.count)) continue;
            byDate.set(entry.date, {
                date: entry.date,
                count: entry.count,
                level: isNonNegInt(entry.level) && entry.level <= 4 ? entry.level : 0
            });
        }
        const sorted = Array.from(byDate.values()).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
        if (sorted.length === 0) {
            return {
                totalContributions: 0,
                currentStreak: 0,
                longestStreak: 0,
                rangeStart: null,
                rangeEnd: null,
                daysCount: 0
            };
        }

        let totalContributions = 0;
        let longestStreak = 0;
        let runningStreak = 0;
        let prevMs = null;

        for (const day of sorted) {
            totalContributions += day.count;
            const curMs = parseUtcDayMs(day.date);
            if (day.count > 0) {
                if (prevMs !== null && Math.round((curMs - prevMs) / DAY_MS) === 1) {
                    runningStreak += 1;
                } else {
                    runningStreak = 1;
                }
                if (runningStreak > longestStreak) longestStreak = runningStreak;
                prevMs = curMs;
            } else {
                runningStreak = 0;
                prevMs = curMs;
            }
        }

        const refMs = typeof referenceDateUtc === 'string' && !Number.isNaN(parseUtcDayMs(referenceDateUtc))
            ? parseUtcDayMs(referenceDateUtc)
            : parseUtcDayMs(toUtcDateStr(new Date()));

        const todayStr = toUtcDateStr(refMs);
        const yesterdayStr = toUtcDateStr(refMs - DAY_MS);

        const todayCount = byDate.has(todayStr) ? byDate.get(todayStr).count : 0;
        const yesterdayCount = byDate.has(yesterdayStr) ? byDate.get(yesterdayStr).count : 0;

        let currentStreak = 0;
        let cursorMs = null;
        if (todayCount > 0) {
            cursorMs = refMs;
        } else if (yesterdayCount > 0) {
            cursorMs = refMs - DAY_MS;
        }

        if (cursorMs !== null) {
            while (true) {
                const key = toUtcDateStr(cursorMs);
                const rec = byDate.get(key);
                if (rec && rec.count > 0) {
                    currentStreak += 1;
                    cursorMs -= DAY_MS;
                } else {
                    break;
                }
            }
        }

        return {
            totalContributions,
            currentStreak,
            longestStreak,
            rangeStart: sorted[0].date,
            rangeEnd: sorted[sorted.length - 1].date,
            daysCount: sorted.length
        };
    }

    // ─── Honest Local Cache (Valid Responses Only) ────────────────────────
    function readCache() {
        try {
            if (typeof localStorage === 'undefined') return {};
            const raw = localStorage.getItem(CACHE_KEY);
            if (!raw) return {};
            const parsed = JSON.parse(raw);
            return parsed && typeof parsed === 'object' ? parsed : {};
        } catch (e) {
            return {};
        }
    }

    function writeCache(cacheObj) {
        try {
            if (typeof localStorage === 'undefined') return;
            localStorage.setItem(CACHE_KEY, JSON.stringify(cacheObj));
        } catch (e) {}
    }

    function getValidCachedEntry(cache, key, validator) {
        const entry = cache && cache[key];
        if (!entry || typeof entry !== 'object' || !entry.fetchedAt || Number.isNaN(new Date(entry.fetchedAt).getTime())) {
            return null;
        }
        try {
            const data = validator(entry.data);
            return { data, fetchedAt: entry.fetchedAt };
        } catch (e) {
            return null;
        }
    }

    async function fetchJsonWithTimeout(url, timeoutMs = REQUEST_TIMEOUT_MS) {
        const controller = typeof AbortController === 'function' ? new AbortController() : null;
        const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
        try {
            const opts = controller ? { signal: controller.signal } : {};
            const res = await fetch(url, opts);
            if (!res.ok) {
                throw new Error(`HTTP ${res.status}`);
            }
            return await res.json();
        } finally {
            if (timer) clearTimeout(timer);
        }
    }

    function computeOverallStatus() {
        const statuses = [state.profile.status, state.contributions.status, state.leetcode.status];
        const liveCount = statuses.filter(s => s === 'live').length;
        const cachedCount = statuses.filter(s => s === 'cached').length;
        if (liveCount === 3) return 'live';
        if (liveCount > 0) return 'partial';
        if (cachedCount > 0) return 'cached';
        return 'unavailable';
    }

    function setSourceState(key, status, data, fetchedAt, error) {
        state[key].status = status;
        state[key].data = data;
        state[key].fetchedAt = fetchedAt;
        state[key].error = error || null;
        if (key === 'contributions') {
            state.contributions.stats = data ? computeContributionStats(data) : null;
        }
    }

    // ─── Single-Flight Loader ─────────────────────────────────────────────
    async function loadActivityData() {
        // Coalesce concurrent requests (including rapid Retry Sync clicks) while allowing sequential retries.
        if (inFlightPromise) {
            return inFlightPromise;
        }

        const endpoints = getEndpoints();
        const existingCache = readCache();
        const nextCache = Object.assign({}, existingCache);

        state.overallStatus = 'loading';
        if (typeof document !== 'undefined') renderActivityUI();

        const task = (async () => {
            const [profileRes, contribRes, leetcodeRes] = await Promise.allSettled([
                fetchJsonWithTimeout(endpoints.profile).then(validateGitHubProfile),
                fetchJsonWithTimeout(endpoints.contributions).then(validateContributionsPayload),
                fetchJsonWithTimeout(endpoints.leetcode).then(validateLeetCodePayload)
            ]);

            const nowIso = new Date().toISOString();

            const resolveSource = (key, res, validator) => {
                if (res.status === 'fulfilled') {
                    setSourceState(key, 'live', res.value, nowIso, null);
                    nextCache[key] = {
                        data: key === 'contributions' ? { contributions: res.value } : res.value,
                        fetchedAt: nowIso
                    };
                } else {
                    const cachedValidator = key === 'contributions'
                        ? validateContributionsPayload
                        : validator;
                    const cached = getValidCachedEntry(existingCache, key, cachedValidator);
                    if (cached) {
                        setSourceState(key, 'cached', cached.data, cached.fetchedAt, res.reason ? String(res.reason.message || res.reason) : 'Request failed');
                    } else {
                        setSourceState(key, 'unavailable', null, null, res.reason ? String(res.reason.message || res.reason) : 'Request failed');
                    }
                }
            };

            resolveSource('profile', profileRes, validateGitHubProfile);
            resolveSource('contributions', contribRes, validateContributionsPayload);
            resolveSource('leetcode', leetcodeRes, validateLeetCodePayload);

            writeCache(nextCache);
            state.overallStatus = computeOverallStatus();

            if (typeof document !== 'undefined') {
                renderActivityUI();
                try {
                    global.dispatchEvent(new CustomEvent('portfolio:activity-updated', { detail: state }));
                } catch (e) {}
            }
            return state;
        })();

        inFlightPromise = task;
        try {
            return await task;
        } finally {
            if (inFlightPromise === task) {
                inFlightPromise = null;
            }
        }
    }

    // ─── Deterministic Synchronous Counter Rendering ──────────────────────
    function renderCounterValue(el, targetValue, suffix) {
        if (!el) return;
        if (
            targetValue === null ||
            targetValue === undefined ||
            typeof targetValue !== 'number' ||
            !Number.isFinite(targetValue) ||
            targetValue < 0
        ) {
            el.textContent = '—';
            el.removeAttribute('data-target');
            return;
        }

        el.setAttribute('data-target', String(targetValue));
        el.textContent = `${targetValue.toLocaleString()}${suffix || ''}`;
    }

    function formatSourceSuffix(status, fetchedAt) {
        if (status === 'live') return '';
        if (status === 'cached') {
            const ts = formatTimestamp(fetchedAt);
            return ts ? ` (cached ${ts})` : ' (cached)';
        }
        return '';
    }

    // Build a contiguous UTC calendar sequence so missing API dates never shift weekday alignment.
    function buildHeatmapCells(days) {
        if (!Array.isArray(days) || days.length === 0) {
            return { startDayOfWeek: 0, cells: [], missingDaysCount: 0 };
        }

        const byDate = new Map();
        for (const entry of days) {
            if (!entry || Number.isNaN(parseUtcDayMs(entry.date)) || !isNonNegInt(entry.count)) continue;
            byDate.set(entry.date, {
                date: entry.date,
                count: entry.count,
                level: isNonNegInt(entry.level) && entry.level <= 4 ? entry.level : 0
            });
        }

        const sortedDates = Array.from(byDate.keys()).sort();
        if (sortedDates.length === 0) {
            return { startDayOfWeek: 0, cells: [], missingDaysCount: 0 };
        }

        const firstMs = parseUtcDayMs(sortedDates[0]);
        const lastMs = parseUtcDayMs(sortedDates[sortedDates.length - 1]);
        const startDayOfWeek = new Date(firstMs).getUTCDay();
        const cells = [];
        let missingDaysCount = 0;

        for (let ms = firstMs; ms <= lastMs; ms += DAY_MS) {
            const date = toUtcDateStr(ms);
            const rec = byDate.get(date);
            if (rec) {
                cells.push({
                    date,
                    count: rec.count,
                    level: rec.level,
                    missing: false
                });
            } else {
                missingDaysCount += 1;
                cells.push({
                    date,
                    count: null,
                    level: null,
                    missing: true
                });
            }
        }

        return { startDayOfWeek, cells, missingDaysCount };
    }

    function renderHeatmapFromState() {
        const heatmapGrid = document.getElementById('heatmapGrid');
        if (!heatmapGrid) return;

        heatmapGrid.innerHTML = '';
        const contrib = state.contributions;

        if (!contrib.data || !contrib.stats) {
            const msg = document.createElement('div');
            msg.className = 'heatmap-empty-state';
            msg.textContent = contrib.status === 'loading'
                ? 'Loading GitHub contribution activity...'
                : 'Contribution graph unavailable — GitHub contributions API could not be reached and no valid cached data is stored.';
            heatmapGrid.appendChild(msg);
            return;
        }

        const { startDayOfWeek, cells, missingDaysCount } = buildHeatmapCells(contrib.data);
        const fragment = document.createDocumentFragment();

        for (let i = 0; i < startDayOfWeek; i++) {
            const pad = document.createElement('span');
            pad.className = 'cell cell-pad';
            pad.setAttribute('aria-hidden', 'true');
            fragment.appendChild(pad);
        }

        for (const day of cells) {
            const cell = document.createElement('span');
            if (day.missing) {
                cell.className = 'cell cell-missing';
                cell.title = `${day.date}: Data unavailable (date omitted by API)`;
                cell.setAttribute('aria-label', `${day.date}: data unavailable`);
            } else {
                cell.className = `cell lvl-${day.level}`;
                cell.title = `${day.date}: ${day.count} contribution${day.count === 1 ? '' : 's'}`;
            }
            fragment.appendChild(cell);
        }

        heatmapGrid.appendChild(fragment);
        const missingNote = missingDaysCount > 0
            ? ` (${missingDaysCount} date${missingDaysCount === 1 ? '' : 's'} omitted by API and marked unavailable)`
            : '';
        heatmapGrid.setAttribute(
            'aria-label',
            `GitHub contribution heatmap from ${contrib.stats.rangeStart} to ${contrib.stats.rangeEnd}: ${contrib.stats.totalContributions.toLocaleString()} contributions across ${contrib.stats.daysCount} reported days${missingNote}.`
        );
    }

    function renderActivityUI() {
        if (typeof document === 'undefined') return;

        // 1. Hero streak summary
        const heroStreak = document.getElementById('heroStreakVal');
        if (heroStreak) {
            if (state.contributions.stats) {
                const s = state.contributions.stats;
                const tag = state.contributions.status === 'cached' ? ' (cached)' : '';
                heroStreak.textContent = `${s.currentStreak} day${s.currentStreak === 1 ? '' : 's'}${tag}`;
            } else if (state.contributions.status === 'loading') {
                heroStreak.textContent = 'loading...';
            } else {
                heroStreak.textContent = 'unavailable';
            }
        }

        // 2. Whoami honest telemetry values (no arbitrary progress bars)
        const whoamiStreakVal = document.getElementById('whoamiStreakVal');
        const whoamiContribsVal = document.getElementById('whoamiContribsVal');
        const whoamiLeetcodeVal = document.getElementById('whoamiLeetcodeVal');

        if (whoamiStreakVal) {
            if (state.contributions.stats) {
                const s = state.contributions.stats;
                whoamiStreakVal.textContent = `${s.currentStreak} day${s.currentStreak === 1 ? '' : 's'} (longest in window: ${s.longestStreak}d)${formatSourceSuffix(state.contributions.status, state.contributions.fetchedAt)}`;
            } else {
                whoamiStreakVal.textContent = state.contributions.status === 'loading' ? 'loading...' : 'Unavailable';
            }
        }

        if (whoamiContribsVal) {
            if (state.contributions.stats) {
                const s = state.contributions.stats;
                whoamiContribsVal.textContent = `${s.totalContributions.toLocaleString()} (${formatDateRange(s.rangeStart, s.rangeEnd)})${formatSourceSuffix(state.contributions.status, state.contributions.fetchedAt)}`;
            } else {
                whoamiContribsVal.textContent = state.contributions.status === 'loading' ? 'loading...' : 'Unavailable';
            }
        }

        if (whoamiLeetcodeVal) {
            if (state.leetcode.data) {
                const lc = state.leetcode.data;
                whoamiLeetcodeVal.textContent = `${lc.solvedProblem} solved (E:${lc.easySolved} M:${lc.mediumSolved} H:${lc.hardSolved})${formatSourceSuffix(state.leetcode.status, state.leetcode.fetchedAt)}`;
            } else {
                whoamiLeetcodeVal.textContent = state.leetcode.status === 'loading' ? 'loading...' : 'Unavailable';
            }
        }

        // 3. Stats section metric cards (exact values, no fabricated fallback, no arbitrary bars)
        const statStreakEl = document.getElementById('statStreakVal');
        const statContribsEl = document.getElementById('statContribsVal');
        const statReposEl = document.getElementById('statReposVal');
        const statStreakMeta = document.getElementById('statStreakMeta');
        const statContribsRange = document.getElementById('statContribsRange');
        const statReposMeta = document.getElementById('statReposMeta');

        if (state.contributions.stats) {
            renderCounterValue(statStreakEl, state.contributions.stats.currentStreak, '');
            renderCounterValue(statContribsEl, state.contributions.stats.totalContributions, '');
            if (statStreakMeta) {
                statStreakMeta.textContent = state.contributions.status === 'cached'
                    ? 'days active (cached)'
                    : 'consecutive active days';
            }
            if (statContribsRange) {
                const range = formatDateRange(state.contributions.stats.rangeStart, state.contributions.stats.rangeEnd);
                statContribsRange.textContent = state.contributions.status === 'cached'
                    ? `${range} (cached)`
                    : range;
            }
        } else {
            renderCounterValue(statStreakEl, null, '');
            renderCounterValue(statContribsEl, null, '');
            const label = state.contributions.status === 'loading' ? 'loading...' : 'unavailable';
            if (statStreakMeta) statStreakMeta.textContent = label;
            if (statContribsRange) statContribsRange.textContent = label;
        }

        if (state.profile.data) {
            renderCounterValue(statReposEl, state.profile.data.public_repos, '');
            if (statReposMeta) {
                statReposMeta.textContent = state.profile.status === 'cached'
                    ? 'public on GitHub (cached)'
                    : 'public on GitHub';
            }
        } else {
            renderCounterValue(statReposEl, null, '');
            if (statReposMeta) {
                statReposMeta.textContent = state.profile.status === 'loading' ? 'loading...' : 'unavailable';
            }
        }

        // 4. Honest overall sync status badge & timestamp
        const badge = document.getElementById('apiStatusBadge');
        const syncMeta = document.getElementById('activitySyncMeta');
        const retryBtn = document.getElementById('btnRetryStats');

        if (badge) {
            badge.className = `api-status-badge status-${state.overallStatus}`;
            if (state.overallStatus === 'loading') badge.textContent = '[Syncing APIs...]';
            else if (state.overallStatus === 'live') badge.textContent = '[LIVE · ALL 3 SOURCES SYNCED]';
            else if (state.overallStatus === 'partial') badge.textContent = '[PARTIAL · SOME SOURCES UNAVAILABLE OR CACHED]';
            else if (state.overallStatus === 'cached') badge.textContent = '[OFFLINE · VALID CACHED DATA]';
            else badge.textContent = '[UNAVAILABLE · NO CACHED DATA]';
        }

        if (syncMeta) {
            const parts = [
                `Profile: ${state.profile.status}`,
                `Contributions: ${state.contributions.status}`,
                `LeetCode: ${state.leetcode.status}`
            ];
            const timestamps = [state.profile.fetchedAt, state.contributions.fetchedAt, state.leetcode.fetchedAt].filter(Boolean).sort();
            if (timestamps.length > 0) {
                parts.push(`Last successful fetch: ${formatTimestamp(timestamps[timestamps.length - 1])}`);
            }
            syncMeta.textContent = parts.join(' · ');
        }

        if (retryBtn) {
            retryBtn.hidden = state.overallStatus === 'live' || state.overallStatus === 'loading';
            retryBtn.disabled = state.overallStatus === 'loading';
        }

        // 5. Heatmap (reuses the single fetched contributions array)
        renderHeatmapFromState();
    }

    const utils = {
        parseUtcDayMs,
        toUtcDateStr,
        formatTimestamp,
        validateGitHubProfile,
        validateContributionsPayload,
        validateLeetCodePayload,
        computeContributionStats,
        buildHeatmapCells,
        renderCounterValue,
        CACHE_KEY
    };

    global.ACTIVITY_STATE = state;
    global.ACTIVITY_UTILS = utils;
    global.loadActivityData = loadActivityData;
    global.fetchAllGitHubData = loadActivityData;
    global.renderActivityUI = renderActivityUI;

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = {
            state,
            utils,
            loadActivityData,
            computeContributionStats,
            buildHeatmapCells,
            renderCounterValue,
            validateGitHubProfile,
            validateContributionsPayload,
            validateLeetCodePayload,
            CACHE_KEY
        };
    }
})(typeof window !== 'undefined' ? window : globalThis);
