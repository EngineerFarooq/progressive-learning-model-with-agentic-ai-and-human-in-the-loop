// Intent classifier: TF-IDF vectors (words, word pairs and 3-letter pieces) compared by cosine similarity.
// It is trained in the browser on the example questions. 3-letter pieces make it tolerant of spelling mistakes.
const STOP = new Set('a an the is are do does did i my me to of in on for and it this that you your can how what'.split(' '));
const stem = (w) => w.replace(/(ing|ed|es|s)$/, (m, _g, i) => (i > 2 ? '' : m));

export const features = (text) => {
    const clean = text.toLowerCase().replace(/meta mask/g, 'metamask').replace(/study chain/g, 'studychain').replace(/block chain/g, 'blockchain').replace(/[^a-z0-9 ]/g, ' ').trim();
    const all = clean.split(/\s+/).filter(Boolean);
    const key = all.filter((w) => !STOP.has(w)).map(stem);
    const out = {};
    const add = (f, w) => { out[f] = (out[f] || 0) + w; };
    key.forEach((w) => add(`w:${w}`, 2));
    all.forEach((w, i) => i && add(`p:${all[i - 1]} ${w}`, 0.5));
    key.forEach((w) => { const p = ` ${w} `; for (let i = 0; i + 3 <= p.length; i++) add(`c:${p.slice(i, i + 3)}`, 0.6); });
    return out;
};

const unit = (v) => {
    const n = Math.sqrt(Object.values(v).reduce((s, x) => s + x * x, 0)) || 1;
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x / n]));
};

export const train = (intents) => {
    const rows = intents.flatMap((t) => t.examples.map((e) => ({ id: t.id, f: features(e) })));
    const df = {};
    rows.forEach((r) => Object.keys(r.f).forEach((k) => { df[k] = (df[k] || 0) + 1; }));
    const idf = (k) => Math.log((1 + rows.length) / (1 + (df[k] || 0))) + 1;
    const vector = (f) => unit(Object.fromEntries(Object.entries(f).map(([k, x]) => [k, x * idf(k)])));
    const model = rows.map((r) => ({ id: r.id, v: vector(r.f) }));

    // Returns intents ordered by similarity (0 to 1)
    return (text) => {
        const v = vector(features(text));
        const best = {};
        model.forEach((m) => {
            const s = Object.entries(v).reduce((sum, [k, x]) => sum + x * (m.v[k] || 0), 0);
            best[m.id] = Math.max(best[m.id] || 0, s);
        });
        return Object.entries(best).map(([id, score]) => ({ id, score })).sort((a, b) => b.score - a.score);
    };
};
