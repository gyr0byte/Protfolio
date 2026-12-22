// Single Source of Truth for Academic Education & Certifications
// Shared by scripts/sync-skills-education.js (static HTML in index.html & about.html) and js/cli.js.
(function(global) {
    'use strict';

    const education = {
        degree: 'BSc (Hons) Computing',
        institution: 'Itahari International College',
        awardingUniversity: 'London Metropolitan University',
        period: 'September 2025 – May 2028 (Expected)',
        status: 'Year 2, Semester 1',
        achievement: 'A grades in all five first-year modules'
    };

    const certifications = [
        {
            id: 'iic-data-analysis-ai',
            title: 'Data Analysis and AI',
            issuer: 'Itahari International College',
            issued: 'August 2026',
            type: 'Institutional Certificate',
            credentialId: 'ICC26LAMU7z85QPU7',
            verifyUrl: 'https://certify-api.ingtech.io/validate-certificate/?code=ICC26LAMU7z85QPU7'
        },
        {
            id: 'linkedin-matplotlib-seaborn',
            title: 'Data Visualization with Matplotlib and Seaborn',
            issuer: 'LinkedIn Learning',
            issued: 'June 2026',
            type: 'Course Certificate'
        },
        {
            id: 'linkedin-pandas',
            title: 'pandas Essential Training',
            issuer: 'LinkedIn Learning',
            issued: 'June 2026',
            type: 'Course Certificate'
        },
        {
            id: 'linkedin-numpy',
            title: 'NumPy Essential Training: 1 Foundations of NumPy',
            issuer: 'LinkedIn Learning',
            issued: 'June 2026',
            type: 'Course Certificate'
        }
    ];

    const data = { education, certifications };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = data;
    }
    global.PORTFOLIO_EDUCATION = data;
})(typeof window !== 'undefined' ? window : globalThis);
