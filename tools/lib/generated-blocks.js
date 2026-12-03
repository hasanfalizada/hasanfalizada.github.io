// +++===+++ 2026-12-03 Asia/Baku — Hasan Alizada — Shared filler for <!-- GENERATED:<name> BEGIN ... --> ... <!-- GENERATED:<name> END -->
// blocks in hand-written HTML (index.html, article.html). Used by tools/build-static.js and tools/build-articles.js.
// Pure fillBlocks(html, blocks) → new html, so tools/check-site.js can compare without writing.

'use strict';

// blocks: {name: () => [line, ...]}; each line may hold several lines, only its first line gets the block's indent
const fillBlocks = (html, blocks, file = 'html') => {
    let out = html;
    for (const [name, lines] of Object.entries(blocks)) {
        const re = new RegExp(`([ \\t]*)(<!-- GENERATED:${name} BEGIN[^\\n]*-->\\n)[\\s\\S]*?([ \\t]*<!-- GENERATED:${name} END -->)`);
        const m = out.match(re);
        if (!m) throw new Error(`${file}: GENERATED:${name} block not found`);
        const indent = m[1];
        const body = lines().map(l => l.split('\n').map((x, i) => (i ? x : indent + x)).join('\n')).join('\n');
        out = out.replace(re, (all, ind, begin, end) => `${ind}${begin}${body ? body + '\n' : ''}${end}`);
    }
    return out;
};

module.exports = {fillBlocks};
