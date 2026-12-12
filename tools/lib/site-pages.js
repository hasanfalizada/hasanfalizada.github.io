// +++===+++ 2026-11-09 Asia/Baku — Hasan Alizada — Shared rendering for the static site pages (no npm, no external services).
// Single place for the menu, brand, footer and the pages built from site_pages in data/resume.json.
// Used by tools/build-static.js, tools/build-pages.js, tools/build-articles.js and tools/check-site.js.
//
// Switches:
//   Services — site_pages.services.to_render: false removes the page, its menu item and every link to it.
//   Work     — appears by itself once any group in site_pages.work.groups has an item, hidden while all are empty.
// +++===+++ 2026-11-13 21:30 Asia/Baku — Hasan Alizada — Work items are cards; Role, Decisions, What I did and Result removed by his decision
// Work item format (only name is required):
//   {"name": "...", "url": "https://... (source)", "demo": "https://... (live demo)",
//    "logo": "assets/img/projects/<name>.svg (shown instead of the name)", "context": "one or two sentences",
//    "stack": [{"name": "TypeScript", "icon": "typescript"}, ...], "team": "what the team did"}
//   icon = file name in assets/img/stack/ without .svg (Simple Icons 16.37.0, CC0, brand colour added as fill);
//   icons show without text, the name is in alt and title

'use strict';

const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const workItems = (data) => ((((data.site_pages || {}).work || {}).groups) || [])
    .reduce((n, g) => n + ((g.items || []).length), 0);

const isEnabled = (data) => ({
    services: !!(data.site_pages || {}).services,
    work: workItems(data) > 0
});

// +++===+++ 2026-12-03 Asia/Baku — Hasan Alizada — Header social icons are static HTML (were drawn by main.js after ~9 sequential requests,
// so the header showed "Loading..." on first visit). Icons and colours moved here unchanged from main.js; hover colour is CSS
// (--social-color / --social-hover on each link, see .social-link in main.css). Links: personal_info.social_links, then the email.
const SOCIAL_PLATFORMS = {
    linkedin: {
        label: 'LinkedIn',
        color: '#0077b5',
        hoverColor: '#005885',
        icon: `<path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>`
    },
    twitter: {
        label: 'Twitter',
        color: '#1da1f2',
        hoverColor: '#0d8bd9',
        icon: `<path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>`
    },
    github: {
        label: 'GitHub',
        color: '#333',
        hoverColor: '#000',
        icon: `<path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.374-12-12-12z"/>`
    },
    facebook: {
        label: 'Facebook',
        color: '#1877f2',
        hoverColor: '#166fe5',
        icon: `<path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>`
    },
    youtube: {
        label: 'YouTube',
        color: '#ff0000',
        hoverColor: '#cc0000',
        icon: `<path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>`
    },
    instagram: {
        label: 'Instagram',
        color: '#e4405f',
        hoverColor: '#c13584',
        icon: `<path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>`
    },
    xing: {
        label: 'XING',
        color: '#026466',
        hoverColor: '#014a4c',
        icon: `<rect width="24" height="24" rx="4" fill="#026466"/><g transform="translate(1,1)"><path fill="white" d="M13.741 0c-.34 0-.609.146-.768.432l-5.447 9.632a.708.708 0 0 0 0 .709l3.441 5.983c.158.286.419.437.754.437h3.264c.278 0 .479-.1.599-.295a.69.69 0 0 0-.018-.726l-3.374-5.861 5.384-9.482c.123-.211.125-.424.012-.62a.717.717 0 0 0-.625-.309H13.74zm-8.68 4.38c-.28 0-.482.101-.61.307a.64.64 0 0 0 .009.617l1.71 2.969-2.663 4.69c-.121.212-.123.426-.007.63.114.204.322.309.604.309h2.684c.337 0 .594-.15.76-.446l2.647-4.685-1.687-2.947c-.164-.287-.42-.444-.74-.444H5.06z"/></g>`
    },
    // +++===+++ 2026-10-09 Asia/Baku — Hasan Alizada — Email (envelope) icon in header, placed after social links
    email: {
        label: 'Email',
        color: '#333',
        hoverColor: '#000',
        icon: `<path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5L4 8V6l8 5 8-5v2z"/>`
    }
};

const socialUrl = (url) => {
    const clean = String(url).trim();
    return /^(https?:\/\/|mailto:)/i.test(clean) ? clean : `https://${clean}`;
};

const socials = (data) => {
    const pi = data.personal_info || {};
    const email = (pi.contact || {}).email;
    const entries = [...Object.entries(pi.social_links || {}), ...(email ? [['email', `mailto:${email}`]] : [])];
    return entries
        .filter(([platform, url]) => SOCIAL_PLATFORMS[platform] && typeof url === 'string' && url.trim() !== '')
        .map(([platform, url]) => {
            const c = SOCIAL_PLATFORMS[platform];
            const external = platform === 'email' ? '' : ' target="_blank" rel="noopener noreferrer"';
            return `<a href="${esc(socialUrl(url))}"${external} class="social-link" aria-label="${c.label}" data-platform="${platform}" style="--social-color: ${c.color}; --social-hover: ${c.hoverColor};">`
                + `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${c.icon}</svg></a>`;
        });
};

// href values are relative to the site root: every page outside the root sets <base href="../">
// active: 'blog-home' on index.html (section link handled by main.js), 'blog' on article pages, otherwise a page id
const nav = (data, active) => {
    const on = isEnabled(data);
    const blog = active === 'blog-home'
        ? '<a href="#blog" class="nav-link active" data-section="blog">Blog</a>'
        : `<a href="./" class="nav-link${active === 'blog' ? ' active' : ''}">Blog</a>`;
    const link = (id, label, enabled) => (enabled
        ? [`<a href="${id}/" class="nav-link${active === id ? ' active' : ''}"${active === id ? ' aria-current="page"' : ''}>${label}</a>`]
        : []);
    return [
        blog,
        ...link('work', 'Work', on.work),
        ...link('services', 'Services', on.services),
        '<a href="#" id="download-pdf-btn" class="nav-link" title="Download resume (PDF)">Resume</a>'
    ];
};

// tag: h1 on the home page, p elsewhere (those pages have their own h1)
const brand = (data, tag = 'p') => {
    const pi = data.personal_info || {};
    return [
        '<a href="./" class="brand-link">',
        `    <${tag} class="brand-name">${esc(pi.name)}</${tag}>`,
        `    <p class="brand-title">${esc(pi.headline)}</p>`,
        '</a>'
    ];
};

// main.js replaces the first <p> with the same text plus the current year
const footer = (data) => {
    const pi = data.personal_info || {};
    const email = (pi.contact || {}).email;
    return [
        `<p>&copy; ${esc(pi.name)}. All rights reserved.</p>`,
        `<p class="footer-links">${email ? `<a href="mailto:${esc(email)}">${esc(email)}</a> · ` : ''}<a href="privacy/">Privacy</a> · <a href="#" class="cookie-settings-link" onclick="window.openCookieSettings(); return false;">Cookie settings</a></p>`
    ];
};

const listOf = (items) => `<ul class="page-list">${(items || []).map(i => `<li>${esc(i)}</li>`).join('')}</ul>`;

// +++===+++ 2026-12-12 Asia/Baku — Hasan Alizada — "Certified" strip on Services, like the standards wall of a data centre:
// badges grey until hover, each links to its verification page. Item: {name, issuer, verify, badge (image path) | label (text tile)}.
// Badge images are copies of the Credly images, stored in assets/img/badges/ (no external requests). No items, no strip.
const renderCredentials = (s) => {
    const items = s.credentials || [];
    if (!items.length) return '';
    const tile = (c) => (c.badge
        ? `<img src="${esc(c.badge)}" alt="${esc(c.name)}" width="120" height="120" loading="lazy">`
        : `<span class="credential__label" aria-hidden="true">${esc(c.label || c.name)}</span>`);
    const item = (c) => `<li class="credential">
                        <a href="${esc(c.verify)}" target="_blank" rel="noopener" title="${esc(c.name)} — ${esc(c.issuer)}">
                            ${tile(c)}
                            <span class="credential__name">${esc(c.name)}</span>
                            <span class="credential__verify">Verify ↗</span>
                        </a>
                    </li>`;
    return `<section class="page-block page-credentials">
                <h2>${esc(s.credentials_title || 'Certified')}</h2>
                <ul class="credentials">
                    ${items.map(item).join('\n                    ')}
                </ul>
                ${s.credentials_note ? `<p class="page-credentials__note">${esc(s.credentials_note)}</p>` : ''}
            </section>`;
};

const renderServices = (data) => {
    const s = data.site_pages.services;
    const email = ((data.personal_info || {}).contact || {}).email;
    // +++===+++ 2026-12-12 Asia/Baku — Hasan Alizada — each offer is a card like on Work: number, name, summary, "fit" in grey, ticks
    const offers = (s.offers || []).map((o, i) => `<section class="page-block service-card">
                <p class="service-card__number" aria-hidden="true">${String(i + 1).padStart(2, '0')}</p>
                <h2>${esc(o.name)}</h2>
                <p class="page-block__summary service-card__summary">${esc(o.summary)}</p>
                <p class="service-card__fit">${esc(o.fit)}</p>
                <ul class="service-card__list">${(o.includes || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
            </section>`).join('\n            ');
    return `<h1>${esc(s.title)}</h1>
            <p class="page-lead">${esc(s.manifesto)}</p>
            ${offers}
            <section class="page-block">
                <h2>${esc(s.direct_title)}</h2>
                <p>${esc(s.direct)}</p>
            </section>
            <section class="page-block">
                <h2>${esc(s.not_do_title)}</h2>
                ${listOf(s.not_do)}
            </section>
            ${renderCredentials(s)}
            <section class="page-block page-cta">
                <p>${esc(s.cta_text)}</p>
                <a class="page-button" href="mailto:${esc(email)}?subject=${encodeURIComponent(s.cta_subject)}">${esc(s.cta_label)}</a>
            </section>`;
};

const renderWork = (data) => {
    const w = data.site_pages.work;
    const field = (label, value) => (value ? `<p><strong>${label}:</strong> ${esc(value)}</p>` : '');
    const stack = (list) => ((list || []).length ? `<ul class="work-stack" aria-label="Technology stack">${list.map(t => `<li><img src="assets/img/stack/${esc(t.icon)}.svg" alt="${esc(t.name)}" title="${esc(t.name)}" width="36" height="36" loading="lazy"></li>`).join('')}</ul>` : '');
    const title = (i) => (i.logo ? `<img class="work-card__logo" src="${esc(i.logo)}" alt="${esc(i.name)}" height="64">` : esc(i.name));
    const link = (url, label, cls) => (url ? `<a class="work-card__button${cls}" href="${esc(url)}" target="_blank" rel="noopener">${label}</a>` : '');
    const links = (i) => ((i.demo || i.url) ? `<p class="work-card__links">${link(i.demo, 'Live demo', ' work-card__button--primary')}${link(i.url, 'Source code', '')}</p>` : '');
    const item = (i) => `<article class="work-card">
                    <h3 class="work-card__title">${i.url ? `<a href="${esc(i.url)}" target="_blank" rel="noopener">${title(i)}</a>` : title(i)}</h3>
                    ${i.context ? `<p class="work-card__context">${esc(i.context)}</p>` : ''}
                    ${stack(i.stack)}
                    ${field('What the team did', i.team)}
                    ${links(i)}
                </article>`;
    // +++===+++ 2026-11-13 21:40 Asia/Baku — Hasan Alizada — group title is optional: an empty title shows no heading
    const groups = (w.groups || []).filter(g => (g.items || []).length).map(g => `<section class="page-block">
                ${g.title ? `<h2>${esc(g.title)}</h2>` : ''}
                ${g.items.map(item).join('\n                ')}
            </section>`).join('\n            ');
    return `<h1>${esc(w.title)}</h1>
            ${groups}`;
};

const renderPrivacy = (data) => {
    const p = data.site_pages.privacy;
    const email = ((data.personal_info || {}).contact || {}).email;
    const sections = (p.sections || []).map(s => `<section class="page-block">
                <h2>${esc(s.heading)}</h2>
                <p>${esc(s.text)}</p>
            </section>`).join('\n            ');
    return `<h1>${esc(p.title)}</h1>
            ${sections}
            <p class="page-note"><a href="mailto:${esc(email)}">${esc(email)}</a> · Last updated ${esc(data.site_pages.updated)}</p>`;
};

// sitemap: null keeps a page out of sitemap.xml and marks it noindex
const pageDefs = (data) => {
    const on = isEnabled(data);
    return [
        ...(on.work ? [{id: 'work', sitemap: '0.8', render: renderWork}] : []),
        ...(on.services ? [{id: 'services', sitemap: '0.8', render: renderServices}] : []),
        {id: 'privacy', sitemap: null, render: renderPrivacy}
    ];
};

const ALL_PAGE_IDS = ['work', 'services', 'privacy'];

const sitemapPages = (data) => pageDefs(data).filter(p => p.sitemap)
    .map(p => ({path: `${p.id}/`, priority: p.sitemap}));

const shell = (data, def, version) => {
    const pi = data.personal_info || {};
    const conf = data.site_pages[def.id];
    const site = String((data.site_config || {}).url || '').replace(/\/+$/, '');
    const v = version ? `?v=${encodeURIComponent(version)}` : '';
    const url = `${site}/${def.id}/`;
    const title = `${conf.title} - ${pi.name}`;
    const indent = (lines, n) => lines.map(l => ' '.repeat(n) + l).join('\n');
    return `<!DOCTYPE html>
<html lang="en">
<!-- GENERATED by tools/build-pages.js from site_pages in data/resume.json — do not edit by hand -->
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <base href="../">
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(conf.description)}">
    <meta name="author" content="${esc(pi.name)}">
${def.sitemap ? '' : '    <meta name="robots" content="noindex">\n'}    <link rel="canonical" href="${esc(url)}">
    <meta property="og:title" content="${esc(title)}">
    <meta property="og:description" content="${esc(conf.description)}">
    <meta property="og:type" content="website">
    <meta property="og:url" content="${esc(url)}">
    <meta property="og:site_name" content="${esc(pi.name)}">
    <meta property="og:image" content="${esc(site)}/assets/og-image.jpg">
    <meta name="twitter:card" content="summary">
    <meta name="twitter:title" content="${esc(title)}">
    <meta name="twitter:description" content="${esc(conf.description)}">
    <meta name="twitter:image" content="${esc(site)}/assets/og-image.jpg">
    <link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
    <link rel="stylesheet" href="assets/css/main.css${v}">
    <script src="assets/js/consent.js${v}"></script>
</head>

<body data-page="static">

<header id="header" class="header" role="banner">
    <div class="container">
        <nav class="navigation" role="navigation" aria-label="Main navigation">
            <div class="nav-brand">
${indent(brand(data), 16)}
            </div>
            <div class="nav-center">
                <div class="social-links">
${indent(socials(data), 20)}
                </div>
            </div>
            <div class="nav-links">
${indent(nav(data, def.id), 16)}
            </div>
        </nav>
    </div>
</header>

<main id="main-content" role="main">
    <section id="${def.id}" class="section active">
        <div class="container">
            <div class="page-content">
            ${def.render(data)}
            </div>
        </div>
    </section>
</main>

<footer id="footer" class="footer" role="contentinfo">
    <div class="container">
        <div class="footer-content">
            <div class="footer-text">
${indent(footer(data), 16)}
            </div>
        </div>
    </div>
</footer>

<script src="assets/js/main.js${v}" defer></script>
<script>
    document.addEventListener('DOMContentLoaded', function () {
        const init = () => (window.App ? window.App.initialize() : setTimeout(init, 100));
        init();
    });
</script>
</body>
</html>
`;
};

// Pure: returns [{path, html}], so tools/check-site.js can test switches without touching the disk
const renderPages = (data, version) => pageDefs(data)
    .map(def => ({path: `${def.id}/index.html`, html: shell(data, def, version)}));

module.exports = {esc, isEnabled, nav, brand, footer, socials, renderPages, sitemapPages, ALL_PAGE_IDS};
