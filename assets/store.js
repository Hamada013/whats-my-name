/* Children, their level, settings and sessions, saved in this browser under naming-children-v1 (the shape assets/accounts.js
 * and assets/speech-sync.js read). A session is saved after every word, and only when a child's account is open.
 * The family's own words (picture + recorded name) are kept apart, in this device's own database: they are photos of people
 * at home, so they are never sent anywhere; a session only keeps the word itself. */
((root) => {
    'use strict';
    const KEY = 'naming-children-v1', DEVICE = 'naming-device-v1', LEVELS = ['easy', 'moderate', 'advanced'];
    // What the level sets: words in today's training, pictures to choose from, clues around a picture (never the child's age).
    const PLAN = { easy: { words: 4, choices: 2, clues: 4 }, moderate: { words: 6, choices: 3, clues: 5 }, advanced: { words: 8, choices: 3, clues: 6 } };
    const normalize = name => String(name || '').normalize('NFKC').replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim().toLocaleLowerCase();
    function read() { try { const data = JSON.parse(localStorage.getItem(KEY)); if (data?.schema === 1 && Array.isArray(data.children)) return data; } catch {} return { schema: 1, children: [], active: null, deletedChildren: {} }; }
    function write(data) { try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; } }
    const active = () => { const data = read(); return data.children.find(child => child.id === data.active) || null; };
    function change(fn, id) { const data = read(), child = data.children.find(entry => entry.id === (id || data.active)); if (!child) return false; fn(child); return write(data); }
    function select(id) { const data = read(); if (!data.children.some(child => child.id === id)) return false; data.active = id; return write(data); }
    function signIn(name) {
        name = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 60); if (!name) return null;
        const data = read(); let child = data.children.find(entry => normalize(entry.name) === normalize(name));
        if (!child) { child = { id: crypto.randomUUID?.() || `c${Date.now()}${Math.random().toString(36).slice(2, 8)}`, name, created: new Date().toISOString(), level: 'easy', settings: {}, sessions: [], intervention: null }; data.children.push(child); }
        data.active = child.id; return write(data) ? child : null;
    }
    const saveSession = session => change(child => { const list = child.sessions ||= [], at = list.findIndex(entry => entry.id === session.id); if (at < 0) list.push(session); else list[at] = session; while (list.length > 400 || JSON.stringify(list).length > 5e5) list.shift(); }); // the clinic takes up to a million letters a child

    // ---- Device and child settings ----
    const device = () => { try { return JSON.parse(localStorage.getItem(DEVICE)) || {}; } catch { return {}; } };
    const saveDevice = patch => { try { localStorage.setItem(DEVICE, JSON.stringify({ ...device(), ...patch })); } catch {} };
    const level = () => { const own = active()?.level; return LEVELS.includes(own) ? own : 'easy'; };
    const setLevel = (id, value) => LEVELS.includes(value) && change(child => { child.level = value; }, id);
    const settings = () => (active() ? active().settings : device().settings) || {};
    const saveSettings = patch => { if (!change(child => { child.settings = { ...child.settings, ...patch }; })) saveDevice({ settings: { ...device().settings, ...patch } }); };

    // ---- The family's own words ----
    let base = null; const own = { list: [], of: '' };
    const open = () => base ||= new Promise((ok, no) => { const r = indexedDB.open('naming-own-words', 1); r.onupgradeneeded = () => r.result.createObjectStore('words', { keyPath: 'id' }).createIndex('child', 'child'); r.onsuccess = () => ok(r.result); r.onerror = () => { base = null; no(r.error); }; });
    const ask = (mode, fn) => open().then(db => new Promise((ok, no) => { const t = db.transaction('words', mode), r = fn(t.objectStore('words')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }));
    const owner = () => active()?.id || 'device';
    async function loadWords() { const child = owner(); let list = []; try { list = await ask('readonly', store => store.index('child').getAll(child)); } catch { /* private window: no own words */ } own.list = list.sort((a, b) => a.id.localeCompare(b.id)); own.of = child; return own.list; }
    async function addWord(word) { const entry = { ...word, child: owner() }; await ask('readwrite', store => store.put(entry)); return loadWords(); }
    async function removeWord(id) { await ask('readwrite', store => store.delete(id)); return loadWords(); }

    root.NamingProgress = { KEY, PLAN, children: () => read().children, active, select, signIn, saveSession, level, setLevel, plan: () => PLAN[level()], settings, saveSettings, device, saveDevice,
        words: () => own.of === owner() ? own.list : [], loadWords, addWord, removeWord, intervention: () => active()?.intervention || null, saveIntervention: plan => change(child => { child.intervention = plan; }) };
})(globalThis);
