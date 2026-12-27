/* The road: the goals of the child's plan as stations, and the words of the day for a station.
 * One station is one short-term goal the app can practise (goals of daily life stay outside the road). A station gets its
 * star at 80% in a session. Today's training is the first station without a star; at home, where nobody marks the naming,
 * it moves on after three days and comes back later, so a child is never stuck. Age is never used, only the level. */
((root) => {
    'use strict';
    const P = root.NamingProgress, G = root.InterventionGoals, dayOf = iso => { const d = new Date(iso); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; }, STAY = 3;
    const NAMES = { kind: ['المجموعة', 'Groups'], use: ['ماذا نفعل به', 'What we do'], place: ['أين ومتى', 'Where and when'], look: ['كيف شكله', 'How it looks'], parts: ['ماذا معه', 'What goes with it'], opposite: ['العكس', 'Opposites'], after: ['الاسم بالتلميحات', 'The name with clues'], two: ['الاسم بتلميحين', 'Two clues'], self: ['الاسم وحدي', 'The name alone'], beats: ['المقاطع', 'Beats'], first: ['أول صوت', 'First sound'] };
    const goals = () => { const plan = P.intervention()?.goals; return (plan?.length ? plan.map(g => g.id) : G.PLANS[{ easy: 0, moderate: 1, advanced: 2 }[P.level()]].goals).filter(id => NAMES[id] || id.startsWith('g-')); };
    function stations() {
        const child = P.active(), sessions = child?.sessions || [], marks = Object.fromEntries((P.intervention()?.goals || []).map(g => [g.id, g]));
        const list = goals().map(id => {
            const days = new Set(sessions.filter(s => s.goal === id && s.records?.length).map(s => dayOf(s.date))), star = !!marks[id]?.achieved || marks[id]?.rating >= G.ACHIEVED || sessions.some(s => s.mode !== 'test' && G.MEASURES[id]?.(s) >= G.ACHIEVED && (s.goal === id || !s.goal));
            return { id, star, days: days.size, today: days.has(dayOf(Date.now())), group: id.startsWith('g-') ? id.slice(2) : '' };
        });
        const open = list.filter(s => !s.star), turn = s => Math.floor((s.days - (s.today ? 1 : 0)) / STAY), least = Math.min(...open.map(turn)), now = open.find(s => turn(s) === least) || list[0];
        return list.map((s, i) => ({ ...s, now: s === now, open: s.star || s === now || s.days > 0 || list.slice(0, i).every(x => x.star || x.days > 0) }));
    }
    const kindsOf = id => G.KINDS[id] || null;
    /** The words of one station for today: missed last time first, then words not met yet, then the oldest ones. */
    function words(id, all, n, random = Math.random) {
        const kinds = kindsOf(id), list = all.filter(w => id.startsWith('g-') ? w.group === id.slice(2) : !kinds || w.clues.some(([c]) => kinds.includes(c)) || id === 'beats' && !['verbs', 'concepts'].includes(w.group) || id === 'first' && w.first !== false);
        const last = {}; for (const s of P.active()?.sessions || []) for (const r of s.records || []) last[r.key] = { at: Date.parse(s.date), missed: r.how === 'together' || r.result > 1 || (r.clues || []).some(([, m]) => m > 0) };
        const rank = w => { const l = last[w.id]; return !l ? 1 + random() * .5 : l.missed ? random() * .5 : 2 + l.at / 1e14; };
        const sorted = list.map(w => [rank(w), w]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
        // At most half of the day is repeated from before, when there are enough new words.
        const missed = sorted.filter(w => last[w.id]?.missed), old = missed.slice(0, Math.ceil(n / 2)), rest = [...sorted.filter(w => !missed.includes(w)), ...missed.slice(old.length)];
        return [...old, ...rest].slice(0, n).sort(() => random() - .5);
    }
    root.NamingRoad = { NAMES, stations, words, kindsOf, now: () => stations().find(s => s.now) || null };
})(globalThis);
