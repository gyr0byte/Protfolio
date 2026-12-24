'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const ORIGIN = 'https://www.sirjan-dulal.com.np';
const EXPECTED_LINKEDIN = 'https://www.linkedin.com/in/gaurav-dulal-gyrobyte/';
const EXPECTED_PERSON_ID = `${ORIGIN}/#person`;
const EXPECTED_WEBSITE_ID = `${ORIGIN}/#website`;

const PAGES = [
    { file: 'index.html', canonical: `${ORIGIN}/`, ogType: 'website', ogImage: 'assets/og/sirjan-dulal-og-v2.png', isCaseStudy: false },
    { file: 'about.html', canonical: `${ORIGIN}/about`, ogType: 'profile', ogImage: 'assets/og/sirjan-dulal-og-v2.png', isCaseStudy: false },
    { file: 'projects/coderoast.html', canonical: `${ORIGIN}/projects/coderoast`, ogType: 'article', ogImage: 'assets/og/case-study-coderoast-v1.png', isCaseStudy: true },
    { file: 'projects/kundali.html', canonical: `${ORIGIN}/projects/kundali`, ogType: 'article', ogImage: 'assets/og/case-study-kundali-v1.png', isCaseStudy: true },
    { file: 'projects/flybot-iot.html', canonical: `${ORIGIN}/projects/flybot-iot`, ogType: 'article', ogImage: 'assets/og/case-study-flybot-iot-v1.png', isCaseStudy: true },
    { file: 'projects/emotion-classification-engine.html', canonical: `${ORIGIN}/projects/emotion-classification-engine`, ogType: 'article', ogImage: 'assets/og/case-study-emotion-classification-engine-v1.png', isCaseStudy: true },
    { file: 'projects/pdf-question-answering.html', canonical: `${ORIGIN}/projects/pdf-question-answering`, ogType: 'article', ogImage: 'assets/og/case-study-pdf-question-answering-v1.png', isCaseStudy: true },
    { file: 'projects/next-word-prediction.html', canonical: `${ORIGIN}/projects/next-word-prediction`, ogType: 'article', ogImage: 'assets/og/case-study-next-word-prediction-v1.png', isCaseStudy: true }
];

function getTagContent(html, attrName, attrVal) {
    const escaped = attrVal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re1 = new RegExp(`<meta\\b[^>]*${attrName}=["']${escaped}["'][^>]*content=["']([^"']*)["'][^>]*>`, 'i');
    const re2 = new RegExp(`<meta\\b[^>]*content=["']([^"']*)["'][^>]*${attrName}=["']${escaped}["'][^>]*>`, 'i');
    const m = html.match(re1) || html.match(re2);
    return m ? m[1] : null;
}

function getTitle(html) {
    const m = html.match(/<title>([^<]+)<\/title>/i);
    return m ? m[1].trim() : null;
}

function getCanonical(html) {
    const m = html.match(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/i);
    return m ? m[1] : null;
}

function checkPng(relPath) {
    const full = path.join(ROOT, relPath);
    assert.ok(fs.existsSync(full), `Missing PNG asset: ${relPath}`);
    const buf = fs.readFileSync(full);
    assert.strictEqual(buf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `Invalid PNG signature: ${relPath}`);
    const w = buf.readUInt32BE(16);
    const h = buf.readUInt32BE(20);
    assert.strictEqual(w, 1200, `Expected width 1200 for ${relPath}, got ${w}`);
    assert.strictEqual(h, 630, `Expected height 630 for ${relPath}, got ${h}`);
    return { w, h, bytes: buf.length };
}

function main() {
    assert.ok(!fs.existsSync(path.join(ROOT, 'assets/og-preview.png')), 'Legacy assets/og-preview.png must be removed');
    const cvPath = path.join(ROOT, 'resume/Sirjan_Dulal_CV.pdf');
    assert.ok(fs.existsSync(cvPath) && fs.statSync(cvPath).size > 1000, 'resume/Sirjan_Dulal_CV.pdf must exist and be non-empty');

    const seenTitles = new Set();
    const seenDescriptions = new Set();
    const checkedImages = new Map();

    for (const p of PAGES) {
        const html = fs.readFileSync(path.join(ROOT, p.file), 'utf8');
        const title = getTitle(html);
        const desc = getTagContent(html, 'name', 'description');
        const canonical = getCanonical(html);

        assert.ok(title && title.length >= 20, `${p.file}: missing or short <title>`);
        assert.ok(!seenTitles.has(title), `${p.file}: duplicate <title> "${title}"`);
        seenTitles.add(title);

        assert.ok(desc && desc.length >= 80 && desc.length <= 185, `${p.file}: meta description length out of range (${desc ? desc.length : 0})`);
        assert.ok(!seenDescriptions.has(desc), `${p.file}: duplicate meta description`);
        seenDescriptions.add(desc);

        assert.strictEqual(canonical, p.canonical, `${p.file}: canonical mismatch`);
        assert.ok(!/noindex/i.test(html), `${p.file}: accidental noindex found`);
        assert.ok(!html.includes('og-preview.png'), `${p.file}: stale og-preview.png reference found`);

        const ogExpected = {
            'og:type': p.ogType,
            'og:site_name': 'Sirjan Dulal (gyr0byte)',
            'og:title': title,
            'og:description': desc,
            'og:url': p.canonical,
            'og:image': `${ORIGIN}/${p.ogImage}`,
            'og:image:type': 'image/png',
            'og:image:width': '1200',
            'og:image:height': '630'
        };
        for (const [k, expected] of Object.entries(ogExpected)) {
            const actual = getTagContent(html, 'property', k);
            assert.strictEqual(actual, expected, `${p.file}: ${k} mismatch (got "${actual}", expected "${expected}")`);
        }
        assert.ok(getTagContent(html, 'property', 'og:image:alt'), `${p.file}: missing og:image:alt`);

        assert.strictEqual(getTagContent(html, 'name', 'twitter:card'), 'summary_large_image', `${p.file}: missing twitter:card`);
        assert.strictEqual(getTagContent(html, 'name', 'twitter:title'), title, `${p.file}: twitter:title mismatch`);
        assert.strictEqual(getTagContent(html, 'name', 'twitter:description'), desc, `${p.file}: twitter:description mismatch`);
        assert.strictEqual(getTagContent(html, 'name', 'twitter:image'), `${ORIGIN}/${p.ogImage}`, `${p.file}: twitter:image mismatch`);
        assert.ok(getTagContent(html, 'name', 'twitter:image:alt'), `${p.file}: missing twitter:image:alt`);
        assert.strictEqual(getTagContent(html, 'name', 'twitter:site'), null, `${p.file}: must not include fabricated twitter:site`);
        assert.strictEqual(getTagContent(html, 'name', 'twitter:creator'), null, `${p.file}: must not include fabricated twitter:creator`);

        if (!checkedImages.has(p.ogImage)) {
            checkedImages.set(p.ogImage, checkPng(p.ogImage));
        }

        // JSON-LD validation
        const ldBlocks = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
        assert.strictEqual(ldBlocks.length, 1, `${p.file}: expected exactly 1 JSON-LD script block`);
        const rawJson = ldBlocks[0][1];
        assert.ok(!/worksFor|alumniOf|JobPosting|datePublished|aggregateRating/i.test(rawJson), `${p.file}: forbidden JSON-LD property present`);

        const parsed = JSON.parse(rawJson);
        assert.strictEqual(parsed['@context'], 'https://schema.org', `${p.file}: invalid @context`);
        assert.ok(Array.isArray(parsed['@graph']) && parsed['@graph'].length >= 2, `${p.file}: expected @graph array`);

        if (!p.isCaseStudy) {
            const person = parsed['@graph'].find((n) => n['@type'] === 'Person');
            assert.ok(person, `${p.file}: missing Person entity`);
            assert.strictEqual(person['@id'], EXPECTED_PERSON_ID);
            assert.strictEqual(person.name, 'Sirjan Dulal');
            assert.deepStrictEqual(person.alternateName, ['Gaurav Dulal', 'gyr0byte'], `${p.file}: Person.alternateName must list Gaurav Dulal and gyr0byte`);
            assert.strictEqual(person.image, undefined, `${p.file}: Person must not use social banner as image`);
            assert.ok(Array.isArray(person.sameAs) && person.sameAs.includes(EXPECTED_LINKEDIN), `${p.file}: missing LinkedIn URL in sameAs`);
            assert.ok(Array.isArray(person.affiliation) && person.affiliation.length === 2, `${p.file}: expected attending & awarding institutions`);
            const instNames = person.affiliation.map((a) => a.name);
            assert.ok(instNames.includes('Itahari International College'));
            assert.ok(instNames.includes('London Metropolitan University'));

            for (const identityName of ['Sirjan Dulal', 'Gaurav Dulal', 'gyr0byte']) {
                assert.ok(title.includes(identityName), `${p.file}: <title> missing identity name "${identityName}"`);
                assert.ok(desc.includes(identityName), `${p.file}: meta description missing identity name "${identityName}"`);
            }
            const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
            assert.ok(mainMatch, `${p.file}: missing <main> content`);
            const visibleMainText = mainMatch[1].replace(/<[^>]+>/g, ' ');
            for (const identityName of ['Sirjan Dulal', 'Gaurav Dulal', 'gyr0byte']) {
                assert.ok(visibleMainText.includes(identityName), `${p.file}: visible <main> missing identity name "${identityName}"`);
            }

            const profilePage = parsed['@graph'].find((n) => n['@type'] === 'ProfilePage');
            assert.ok(profilePage && profilePage.mainEntity && profilePage.mainEntity['@id'] === EXPECTED_PERSON_ID, `${p.file}: invalid ProfilePage`);
            assert.strictEqual(profilePage.name, title.replace(/&amp;/g, '&'), `${p.file}: ProfilePage.name mismatch`);
            assert.strictEqual(profilePage.description, desc.replace(/&amp;/g, '&'), `${p.file}: ProfilePage.description mismatch`);
            if (p.file === 'index.html') {
                const ws = parsed['@graph'].find((n) => n['@type'] === 'WebSite');
                assert.ok(ws && ws['@id'] === EXPECTED_WEBSITE_ID, `${p.file}: missing WebSite entity`);
            }
        } else {
            const cw = parsed['@graph'].find((n) => n['@type'] === 'CreativeWork');
            const bc = parsed['@graph'].find((n) => n['@type'] === 'BreadcrumbList');
            assert.ok(cw && cw.author && cw.author['@id'] === EXPECTED_PERSON_ID, `${p.file}: invalid CreativeWork`);
            assert.ok(cw.isPartOf && cw.isPartOf['@id'] === EXPECTED_WEBSITE_ID, `${p.file}: CreativeWork missing isPartOf`);
            assert.ok(cw.image && cw.image.width === 1200 && cw.image.height === 630, `${p.file}: CreativeWork image metadata missing`);
            assert.ok(bc && Array.isArray(bc.itemListElement) && bc.itemListElement.length === 3, `${p.file}: expected 3-item BreadcrumbList`);
            assert.strictEqual(bc.itemListElement[2].item, p.canonical, `${p.file}: BreadcrumbList leaf mismatch`);
        }
    }

    // sitemap.xml validation
    const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
    const expectedLocs = PAGES.map((p) => p.canonical);
    assert.deepStrictEqual(locs, expectedLocs, 'sitemap.xml <loc> entries must match the 8 canonical URLs');
    assert.ok(!sitemap.includes('.html'), 'sitemap.xml must use clean canonical URLs without .html');
    const urlEntries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
    for (const updatedLoc of [`${ORIGIN}/`, `${ORIGIN}/about`]) {
        const entry = urlEntries.find((u) => u.includes(`<loc>${updatedLoc}</loc>`));
        assert.ok(entry && entry.includes('<lastmod>2026-12-24</lastmod>'), `sitemap.xml ${updatedLoc} must have <lastmod>2026-12-24</lastmod>`);
    }

    // robots.txt validation
    const robots = fs.readFileSync(path.join(ROOT, 'robots.txt'), 'utf8');
    for (const agent of ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'PerplexityBot', '*']) {
        assert.ok(new RegExp(`^User-agent:\\s*${agent.replace('*', '\\*')}$`, 'm').test(robots), `robots.txt missing User-agent: ${agent}`);
    }
    assert.ok(/Allow:\s*\//i.test(robots), 'robots.txt missing Allow: /');
    assert.ok(!/^\s*Disallow:\s*\//im.test(robots), 'robots.txt must not contain Disallow: /');
    assert.ok(robots.includes(`Sitemap: ${ORIGIN}/sitemap.xml`), 'robots.txt missing Sitemap directive');

    console.log(`OK: All ${PAGES.length} public pages, ${checkedImages.size} PNG previews (1200x630), JSON-LD graphs, sitemap.xml, robots.txt, and CV PDF validated.`);
}

main();
