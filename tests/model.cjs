/* The words, their clues, the plan, the road and the saved sessions, without a browser. node tests/model.cjs */
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict'), root = path.resolve(__dirname, '..');
const store = new Map(), box = { console, crypto, setTimeout, localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) } }; box.window = box.globalThis = box; vm.createContext(box);
for (const file of ['data', 'store', 'intervention-goals', 'plan-auto', 'road']) vm.runInContext(fs.readFileSync(path.join(root, 'assets', file + '.js'), 'utf8'), box, { filename: file });
const { WMN, NamingProgress: P, InterventionGoals: G, NamingRoad: R, PlanAuto } = box, has = file => fs.existsSync(path.join(root, 'assets', file));

// Every word has a picture, a recorded name in both languages, and clues whose pictures and questions exist.
const clues = new Set(), groups = WMN.groups.map(g => g[0]); assert.equal(groups.length, 10);
for (const w of WMN.words) {
    const [ar, en, ext] = WMN.pics[w.id]; assert.ok(ar && en && groups.includes(w.group), w.id); assert.ok(has(`img/${w.id}.webp`), 'picture ' + w.id); assert.ok(has(`snd/ar/w-${w.id}.${ext}`) && has(`snd/en/w-${w.id}.mp3`), 'voice ' + w.id); assert.ok(w.clues.length >= 2, w.id + ' has few clues'); // first sound and beats are added by the app
    assert.ok(w.beats.every(n => n >= 1 && n <= 7), w.id); assert.equal(new Set(w.clues.map(c => c[0])).size, w.clues.length, w.id + ': one clue of each kind');
    for (const [c, ...answers] of w.clues) { clues.add(c); assert.ok(answers.length >= 2, `${w.id} ${c}`); assert.equal(new Set(answers).size, answers.length, `${w.id} ${c}: every choice once`); assert.ok(c === 'sound' || !answers.includes(w.id), `${w.id} ${c}: the word itself is not an answer`); for (const id of answers) { assert.ok(WMN.pics[id], `${w.id} ${c} ${id}`); assert.ok(has(`img/${id}.webp`), 'picture ' + id); assert.ok(has(`snd/ar/w-${id}.${WMN.pics[id][2]}`) && has(`snd/en/w-${id}.mp3`), 'voice ' + id); } }
}
for (const c of clues) assert.ok(WMN.line['ask-' + c], 'question ' + c);
for (const [key, [ar, en]] of Object.entries(WMN.line)) { assert.ok(ar && en, key); assert.ok(has(`snd/ar/${key}.mp3`) && has(`snd/en/${key}.mp3`), 'line ' + key); }

// The bank: every ready plan uses goals that exist, and every goal the app measures can be practised.
for (const plan of G.PLANS) for (const id of plan.goals) assert.ok(G.short(id), 'plan goal ' + id);
for (const id of Object.keys(G.MEASURES)) assert.ok(G.short(id), 'measured goal ' + id);
// A new child: the plan of the level by itself, today's station, and words that fit it.
assert.equal(P.active(), null); assert.equal(P.saveSession({ id: 'x', records: [] }), false, 'nothing is saved without a child');
const kid = P.signIn('  ليان '); assert.equal(P.signIn('ليان').id, kid.id, 'one account for one name'); PlanAuto.run(); assert.deepEqual([...P.intervention().goals.map(g => g.id)].slice(0, G.PLANS[0].goals.length), [...G.PLANS[0].goals]);
assert.equal(P.plan().words, 4); assert.equal(P.plan().choices, 2);
const all = WMN.words.map(w => ({ ...w, first: true })); for (const s of R.stations()) { const list = R.words(s.id, all, 8); assert.ok(list.length >= 4, `${s.id}: ${list.length} words`); if (s.group) assert.ok(list.every(w => w.group === s.group)); }
// 80% in three sessions: the station has its star, the goal is achieved, and the road goes on to another station.
const first = R.now(), date = d => new Date(Date.now() - d * 864e5).toISOString(), save = (d, goal, right) => P.saveSession({ id: `s${d}${goal}`, date: date(d), mode: 'road', goal, n: 2, level: 'easy', by: 'therapist', records: R.words(goal, all, 4).map((w, i) => ({ key: w.id, group: w.group, needed: 1, clues: (R.kindsOf(goal) ? w.clues.filter(c => R.kindsOf(goal).includes(c[0])) : w.clues).map(c => [c[0], right ? 0 : 1]), how: right ? 'alone' : 'together' })) });
save(5, first.id, false); assert.equal(R.now().id, first.id, 'a hard day stays at the station'); save(4, first.id, false); save(3, first.id, false); assert.notEqual(R.now().id, first.id, 'after three days without a star the road moves on');
for (const d of [2, 1, 0]) save(d, first.id, true); assert.ok(R.stations().find(s => s.id === first.id).star); PlanAuto.run(); assert.ok(P.intervention().goals.find(g => g.id === first.id).achieved, 'achieved by the rule of the app'); assert.notEqual(R.now().id, first.id);
// The words missed last time come first, and never fill more than half of the day.
P.saveSession({ id: 'miss', date: date(0), mode: 'road', goal: 'g-animals', n: 2, records: WMN.words.filter(w => w.group === 'animals').slice(0, 6).map(w => ({ key: w.id, group: 'animals', needed: 2, clues: [['kind', 1, 2]], how: 'together' })) });
const missed = new Set(WMN.words.filter(w => w.group === 'animals').slice(0, 6).map(w => w.id)), next = R.words('g-animals', all, 6); assert.equal(next.filter(w => missed.has(w.id)).length, 3);
// The saved list never grows past what the clinic takes.
for (let i = 0; i < 420; i++) P.saveSession({ id: 'n' + i, date: date(0), mode: 'practice', n: 3, records: [] }); assert.ok(P.active().sessions.length <= 400);
P.setLevel(kid.id, 'advanced'); assert.equal(P.plan().words, 8); assert.equal(P.setLevel(kid.id, 'x'), false);
console.log('ok model:', WMN.words.length, 'words,', clues.size, 'kinds of clue');
