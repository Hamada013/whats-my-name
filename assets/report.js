/* The child's report (therapist only): the graphs on the screen and the same graphs in the PDF. */
(() => {
    'use strict';
    const P = window.NamingProgress, G = window.InterventionGoals, C = window.Charts, BLUE = '#2f5fb3', GREEN = '#1a7f4b', PINK = '#c2478a', esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const dmy = iso => { const d = new Date(iso); return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`; }, short = iso => dmy(iso).replace(/\/\d+$/, ''), pct = (list, right) => Math.round(list.filter(right).length / list.length * 100), few = (list, right, least = 3) => list.length >= least ? pct(list, right) : null;
    const count = (n, one, two, some, many) => n === 1 ? one : n === 2 ? two : n > 2 && n < 11 ? `${n} ${some}` : `${n} ${many}`, wordsOf = n => count(n, 'كلمة واحدة', 'كلمتان', 'كلمات', 'كلمة');
    let W = null, made = null; // the words and names of the app, and the last report

    function build(child) {
        const she = W.girl, v = (he, her) => she ? her : he, sessions = [...(child.sessions || [])].filter(s => s.records?.length).sort((a, b) => a.date.localeCompare(b.date)), out = [];
        // One point for each day: its sessions together.
        const days = new Map(); for (const s of sessions) { const k = new Date(s.date).toDateString(), d = days.get(k) || { date: s.date, sessions: [] }; d.sessions.push(s); days.set(k, d); }
        const list = [...days.values()].slice(-12), recs = d => d.sessions.flatMap(s => s.records), rated = d => recs(d).filter(r => r.how), named = d => recs(d).filter(r => r.how || r.result), alone = r => r.how === 'alone' || r.result === 1, answers = d => recs(d).flatMap(r => r.clues || []);
        const table = (caption, head, rows) => `<div class="sr"><table><caption>${caption}</caption><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`;
        const every = sessions.flatMap(s => s.records.map(r => ({ ...r, date: s.date, by: s.by, n: s.n || 3 }))), last = new Map(); for (const r of every) if (r.how || r.result) last.set(r.key, r);
        const known = [...last.values()].filter(alone).length, home = sessions.filter(s => s.by === 'parents');
        const tiles = [[String(days.size), 'أيام التدريب'], [String(new Set(every.map(r => r.key)).size), v('كلمات تدرّب عليها', 'كلمات تدرّبت عليها')], [String(known), v('يسمّيها وحده الآن', 'تسمّيها وحدها الآن')]];
        if (!sessions.length) return { tiles: [], out, sessions };

        const series = [{ name: v('يسمّي وحده', 'تسمّي وحدها'), color: BLUE, values: list.map(d => few(named(d), alone)) }, { name: 'الاسم مع التلميحات', color: GREEN, values: list.map(d => few(rated(d), r => r.how !== 'together')) }, { name: 'جواب التلميح من أول مرة', color: PINK, values: list.map(d => few(answers(d), a => !a[1])) }].filter(s => s.values.some(x => x != null)), dates = list.map(d => short(d.date));
        if (series.length) out.push({ title: 'التقدّم يوماً بيوم', note: 'التسمية من تقييم المعالج ومن الاختبار. جواب التلميح يحسبه التطبيق.', scene: w => C.lines(w, { series, dates, goal: 80 }), table: table('التقدّم حسب التاريخ', ['التاريخ', ...series.map(s => s.name)], list.map((d, i) => [dmy(d.date), ...series.map(s => s.values[i] == null ? 'لا قياس' : s.values[i] + '%')])) });
        const needed = list.map(d => rated(d).length >= 3 ? Math.round(rated(d).reduce((n, r) => n + (r.needed || 0), 0) / rated(d).length * 10) / 10 : null);
        if (needed.some(x => x != null)) out.push({ title: 'كم تلميحاً قبل الاسم؟', note: 'متوسط التلميحات لكل كلمة. كلما نزل الخط صار إيجاد الكلمة أسهل.', scene: w => C.lines(w, { series: [{ name: 'التلميحات قبل الاسم', color: BLUE, values: needed }], dates, max: 6, step: 2, unit: '' }), table: table('التلميحات قبل الاسم', ['التاريخ', 'التلميحات'], list.map((d, i) => [dmy(d.date), needed[i] ?? 'لا قياس'])) });
        // The last ten answers of each group beside the ten before them.
        const pair = (all, right) => { const now = all.slice(-10), was = all.slice(-20, -10); return { value: pct(now, right), prev: was.length >= 3 ? pct(was, right) : null, note: `${now.filter(right).length} / ${now.length}` }; };
        const byGroup = W.groups.map(([id, , name]) => { const all = every.filter(r => r.group === id && (r.how || r.result)); return all.length >= 3 ? { name, ...pair(all, alone) } : null; }).filter(Boolean);
        if (byGroup.length) out.push({ title: v('الكلمات التي يسمّيها وحده', 'الكلمات التي تسمّيها وحدها'), note: 'آخر 10 كلمات من كل مجموعة، وتحتها العشر التي قبلها.', scene: w => C.bars(w, { rows: byGroup, goal: 80 }), table: table('التسمية وحده حسب المجموعة', ['المجموعة', 'الآن', 'قبل'], byGroup.map(r => [r.name, r.value + '%', r.prev == null ? 'لا قياس' : r.prev + '%'])) });
        // The newest test, beside the last one of the same group.
        const tests = sessions.filter(s => s.mode === 'test'), t = tests.at(-1), before = t && tests.slice(0, -1).filter(s => s.group === t.group).at(-1), parts = [[v('يسمّيها', 'تسمّيها'), GREEN], [v('يعرفها ولا يجد اسمها', 'تعرفها ولا تجد اسمها'), BLUE], [v('لا يعرفها بعد', 'لا تعرفها بعد'), '#a93560']], cut = s => [1, 2, 3].map(n => s.records.filter(r => r.result === n).length);
        if (t) out.push({ title: `الاختبار: ${W.groups.find(g => g[0] === t.group)?.[2] || 'كل المجموعات'}`, note: '', scene: w => C.stacks(w, { rows: [{ name: dmy(t.date), values: cut(t) }, ...(before ? [{ name: dmy(before.date), values: cut(before) }] : [])], parts }), table: table('الاختبار', ['التاريخ', ...parts.map(p => p[0])], [t, before].filter(Boolean).map(s => [dmy(s.date), ...cut(s)])) });
        if (home.length && home.length < sessions.length) { const side = who => every.filter(r => (r.by === 'parents') === who).flatMap(r => r.clues || []), rows = [['مع المعالج', side(false), sessions.length - home.length], ['مع الأهل', side(true), home.length]].map(([name, all, n]) => ({ name, value: all.length ? pct(all, a => !a[1]) : 0, note: count(n, 'مرة', 'مرتان', 'مرات', 'مرة') })); out.push({ title: 'مع المعالج ومع الأهل', note: 'جواب التلميح من أول مرة، وعدد مرات التدريب.', scene: w => C.bars(w, { rows, goal: 80, color: PINK }), table: table('مع المعالج ومع الأهل', ['مع', 'من أول مرة', 'المرات'], rows.map(r => [r.name, r.value + '%', r.note])) }); }
        const kinds = [...new Set(every.flatMap(r => (r.clues || []).map(c => c[0])))].map(c => { const all = every.flatMap(r => (r.clues || []).filter(k => k[0] === c).map(k => ({ miss: k[1], n: k[2] || r.n }))); return all.length >= 3 ? { name: W.clue(c), ...pair(all, a => !a.miss), chance: Math.round(all.slice(-10).reduce((s, a) => s + 100 / a.n, 0) / Math.min(10, all.length)) } : null; }).filter(Boolean).sort((a, b) => a.value - b.value);
        if (kinds.length) out.push({ title: 'التلميحات', note: 'الجواب الصحيح من أول مرة. الأصعب في الأعلى.', scene: w => C.bars(w, { rows: kinds, goal: 80, color: GREEN, before: '#a9cbb9' }), table: table('التلميحات', ['التلميح', 'الآن', 'قبل', 'التخمين'], kinds.map(r => [r.name, r.value + '%', r.prev == null ? 'لا قياس' : r.prev + '%', r.chance + '%'])) });
        // Words to go on with: not named yet, or hard clues, newest first.
        const lastOf = new Map(); for (const r of every) lastOf.set(r.key, r); const hard = [...lastOf.values()].filter(r => r.how === 'together' || r.result > 1 || !r.how && !r.result && (r.clues || []).filter(c => c[1]).length > 1).reverse().slice(0, 12).map(r => ({ id: r.key, name: r.name || W.label(r.key) })).filter(w => w.name);
        const MODE = { road: 'الطريق', practice: 'تدريب', test: 'اختبار' }, log = [...sessions].reverse().slice(0, 30).map(s => { const r = s.records, said = r.filter(x => x.how || x.result); return [dmy(s.date), MODE[s.mode] || 'تدريب', wordsOf(r.length), said.length ? `${v('وحده', 'وحدها')} \u2066${said.filter(alone).length} / ${said.length}\u2069` : '', s.by === 'parents' ? 'الأهل' : 'المعالج', s.lang === 'en' ? 'إنجليزي' : '']; });
        return { tiles, out, hard, log, sessions };
    }

    const FONT = '"Baloo Bhaijaan 2"', fonts = () => Promise.all([600, 700, 800].flatMap(w => ['ا', 'a1'].map(t => document.fonts.load(`${w} 30px ${FONT}`, t)))); // the graphs measure their words, so the letters come first
    async function render(host, app) {
        await fonts().catch(() => {}); if (!host.isConnected) return;
        W = app; const child = P.active(); if (!child) { host.innerHTML = '<div class="empty"><p>افتح حساب طفل أولاً.</p></div>'; return; } const R = made = { child, ...build(child) };
        const wide = Math.max(270, Math.min(host.clientWidth - 40, 960));
        host.innerHTML = `<p class="lead"><bdi>${esc(child.name)}</bdi></p>` + (R.sessions.length ? `<div class="facts">${R.tiles.map(([n, name]) => `<div><b>${n}</b><span>${name}</span></div>`).join('')}</div>` : '<section class="card"><p>لا تدريب بعد. ابدأ من تدريب اليوم، ثم عد إلى هنا.</p></section>')
            + R.out.map(s => `<section class="card"><h2>${s.title}</h2>${s.note ? `<p>${s.note}</p>` : ''}${C.svg(s.scene(wide))}${s.table}</section>`).join('')
            + (R.hard?.length ? `<section class="card"><h2>كلمات نتابع عليها</h2><div class="shelf small">${R.hard.map(w => { const src = W.picture(w.id); return `<span class="toy">${src ? `<img src="${src}" alt="">` : ''}<b>${esc(w.name)}</b></span>`; }).join('')}</div>${R.hard.some(w => W.words.some(x => x.id === w.id)) ? `<button class="quiet" data-train="${R.hard.filter(w => W.words.some(x => x.id === w.id)).map(w => w.id).join()}">تدريب على هذه الكلمات</button>` : ''}</section>` : '')
            + (R.log?.length ? `<section class="card"><h2>سجل الأيام</h2><ol class="log">${R.log.map(r => `<li><time dir="ltr">${r[0]}</time>${r.slice(1).filter(Boolean).map(x => `<span>${x}</span>`).join('')}</li>`).join('')}</ol></section>` : '');
        const goals = window.InterventionPlan?.reportSection?.(); if (goals) host.append(goals); const button = document.querySelector('[data-pdf]'); if (button) button.disabled = !R.sessions.length;
    }

    // ---- PDF: the same graphs, A4 pages ----
    let library; const load = () => library ||= new Promise((ok, no) => { if (window.jspdf) { ok(window.jspdf.jsPDF); return; } const s = document.createElement('script'); s.src = 'assets/vendor/jspdf.umd.min.js'; s.onload = () => ok(window.jspdf.jsPDF); s.onerror = () => { library = null; no(Error('pdf')); }; document.head.append(s); });
    async function pages(report = made) {
        const width = 1240, height = 1754, M = 80, K = 1.75, pages = []; await fonts(); let c, y;
        const text = (s, x, yy, size = 26, color = '#21304f', align = 'right', weight = 700) => { s = String(s); c.font = `${weight} ${size}px ${FONT}`; c.fillStyle = color; c.textAlign = align; c.direction = /[\u0600-\u06FF]/.test(s) ? 'rtl' : 'ltr'; c.textBaseline = 'middle'; c.fillText(s, x, yy); }, box = (x, yy, w, h, fill) => { c.beginPath(); c.roundRect(x, yy, w, h, 24); c.fillStyle = fill; c.fill(); };
        const page = () => { const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height; c = canvas.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, width, height); pages.push(canvas); box(M, 56, width - M * 2, 130, '#edf1fb'); text(report.child.name, width - M - 30, 104, 38, '#21304f', 'right', 800); text('ما اسمي؟ · تقرير التدريب', width - M - 30, 154, 23, '#52617f', 'right', 600); text(dmy(new Date()), M + 30, 104, 25, '#52617f', 'left', 600); text('اختصاصي الكلام واللغة أحمد غانم', M + 30, 154, 22, '#52617f', 'left', 600); y = 226; };
        const room = need => { if (y + need > height - 90) page(); }; page();
        report.tiles.forEach(([n, name], i) => { const w = (width - M * 2 - 40) / 3, x = width - M - w - i * (w + 20); box(x, y, w, 124, '#f3f6fd'); text(n, x + w / 2, y + 46, 46, '#2f5fb3', 'center', 800); text(name, x + w / 2, y + 96, 23, '#52617f', 'center', 600); }); y += 164;
        for (const s of report.out) { const scene = s.scene((width - M * 2) / K); room(scene.h * K + (s.note ? 104 : 66)); text(s.title, width - M, y + 14, 31, '#21304f', 'right', 800); y += 44; if (s.note) { text(s.note, width - M, y + 8, 21, '#52617f', 'right', 600); y += 36; } C.paint(c, scene, M, y + 6, K); y += scene.h * K + 44; }
        if (report.hard?.length) { room(120); text('كلمات نتابع عليها', width - M, y + 14, 31, '#21304f', 'right', 800); y += 50; let row = ''; const rows = []; for (const w of report.hard) { const next = row ? `${row}، ${w.name}` : w.name; if (next.length > 78) { rows.push(row); row = w.name; } else row = next; } rows.push(row); for (const r of rows) { room(44); text(r, width - M, y + 10, 26, '#21304f', 'right', 600); y += 44; } y += 26; }
        if (report.log?.length) { room(160); text('سجل الأيام', width - M, y + 14, 31, '#21304f', 'right', 800); y += 54; for (const r of report.log) { room(44); [width - M, width - M - 210, width - M - 380, width - M - 560, width - M - 800, width - M - 930].forEach((x, i) => r[i] && text(r[i], x, y + 10, 23, i ? '#52617f' : '#21304f', 'right', 600)); y += 42; } }
        pages.forEach((p, i) => { c = p.getContext('2d'); text(`${i + 1} / ${pages.length}`, width / 2, height - 46, 20, '#52617f', 'center', 600); }); return pages;
    }
    async function pdf(button) {
        if (!made?.sessions.length) return; if (button) button.disabled = true;
        try { const [Doc, list] = await Promise.all([load(), pages()]), doc = new Doc({ unit: 'mm', format: 'a4', compress: true }); doc.setProperties({ title: `ما اسمي؟ - ${made.child.name}`, creator: 'ما اسمي؟' }); list.forEach((p, i) => { if (i) doc.addPage(); doc.addImage(p.toDataURL('image/jpeg', .93), 'JPEG', 0, 0, 210, 297); }); doc.save(`ما-اسمي-${made.child.name.replace(/[^\p{L}\p{N}_-]/gu, '_')}-${dmy(new Date()).replaceAll('/', '-')}.pdf`); }
        catch { const live = document.getElementById('live'); live.textContent = 'تعذّر إنشاء الملف. أعد المحاولة.'; } finally { if (button?.isConnected) button.disabled = false; }
    }
    window.NamingReport = { render, pdf, pages };
})();
