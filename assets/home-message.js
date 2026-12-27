/* «رسالة الأهل»: after today's practice. It says the goal, the words of the day, and what to do at home without the app.
 * The therapist can edit it and send it by WhatsApp, the share sheet or copy; what is sent also shows on the parents' board
 * (SuiteChild.sentHome). On a family's device the same window is only read. No percentages and no test results. */
(() => {
    'use strict';
    const P = window.NamingProgress, G = window.InterventionGoals, pics = window.WMN.pics, family = () => !!window.SuiteChild?.family, allowed = () => family() || !!window.InterventionPlan?.isActive(), girl = () => window.SuiteChild?.active?.().gender === 'female';
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), day = v => new Date(v).toDateString(), nameOf = r => r.name || pics[r.key]?.[0] || '';

    // At home: real things, in the moments of the day. [for a boy, for a girl where it differs]
    const HOME = {
        clues: [['أمسكوا شيئاً من البيت واسألوا: ما هو؟ طعام، ثياب، أم لعبة؟'], ['ثم اسألوا: ماذا نفعل به؟ وأين نجده؟'], ['إذا لم يعرف، قولوا جوابين ودعوه يختار: «نأكله أم نلبسه؟»', 'إذا لم تعرف، قولوا جوابين ودعوها تختار: «نأكله أم نلبسه؟»']],
        find: [['خبّئوا شيئاً في كيس وصِفوه بثلاثة تلميحات: «نشربه، أبيض، من البقرة».'], ['انتظروا خمس ثوانٍ قبل أن تقولوا الاسم.'], ['بدّلوا الأدوار: هو يصف وأنتم تحزرون.', 'بدّلوا الأدوار: هي تصف وأنتم تحزرون.']],
        groups: [['سمّوا معاً خمسة أشياء من المجموعة نفسها، في الطريق أو في المطبخ.'], ['إذا توقّف، أعطوه تلميحاً: لونه أو ماذا نفعل به.', 'إذا توقّفت، أعطوها تلميحاً: لونه أو ماذا نفعل به.'], ['استعملوا الكلمة في جملة قصيرة: «الكلب نائم».']],
        sound: [['صفّقوا مع الكلمة: «بن - دو - رة»، صفقة لكل مقطع.'], ['قولوا كلمة واسألوا: كم صفقة؟'], ['ابحثوا في الغرفة عن شيئين يبدآن بالصوت نفسه.']]
    };
    const TIPS = [['أعطوه وقتاً: عدّوا إلى خمسة في سرّكم قبل أن تساعدوه.', 'أعطوها وقتاً: عدّوا إلى خمسة في سرّكم قبل أن تساعدوها.'], ['إذا نسي الكلمة، لا تقولوها فوراً. اسألوا: ماذا نفعل به؟', 'إذا نسيت الكلمة، لا تقولوها فوراً. اسألوا: ماذا نفعل به؟'], ['خمس دقائق كل يوم أفضل من نصف ساعة مرة واحدة.'], ['إذا قال كلمة قريبة، قولوا: «نعم، وهو يشبه…»، ثم الاسم الصحيح.', 'إذا قالت كلمة قريبة، قولوا: «نعم، وهو يشبه…»، ثم الاسم الصحيح.']];

    const today = child => (child?.sessions || []).filter(s => s.records?.length && s.mode !== 'test' && day(s.date) === day(Date.now()));
    function compose(child) {
        const list = today(child); if (!list.length) return ''; const she = girl(), fit = pair => she && pair[1] || pair[0], records = list.flatMap(s => s.records), names = [...new Set(records.map(nameOf).filter(Boolean))];
        const goals = [...new Set(list.map(s => s.goal).filter(Boolean))].map(id => G.short(id)).filter(Boolean), kind = goals.at(-1)?.long.id, steps = HOME[HOME[kind] ? kind : 'find'], count = {}; for (const r of records) count[r.group] = (count[r.group] || 0) + 1;
        const again = [...new Set(records.filter(r => r.how === 'together' || (r.clues || []).some(c => c[1])).map(nameOf).filter(Boolean))].slice(0, 5);
        return ['مرحباً،', `تدرّبنا اليوم (${(d => `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`)(new Date())}) على إيجاد أسماء الأشياء مع ${child.name}.`, ...(goals.length ? ['', goals.length > 1 ? 'الأهداف:' : 'الهدف:', ...goals.map(g => `• ${she ? g.text.replace(/^يختار/, 'تختار').replace(/^يسمّي وحده/, 'تسمّي وحدها').replace(/^يسمّي الصورة وحده/, 'تسمّي الصورة وحدها').replace(/^يسمّي/, 'تسمّي').replace(/^يعدّ/, 'تعدّ') : g.text}`)] : []),
            '', `كلمات اليوم: ${names.slice(0, 14).join('، ')}${names.length > 14 ? '…' : ''}.`, ...(again.length ? [`نكرّر هذا الأسبوع: ${again.join('، ')}.`] : []), '', 'في البيت، من دون التطبيق (خمس دقائق):', ...steps.map((s, i) => `${i + 1}. ${fit(s)}`), '', `نصيحة: ${fit(TIPS[new Date().getDate() % TIPS.length])}`].join('\n');
    }
    let box;
    function open() {
        const child = P.active(), words = child && compose(child); if (!words || !allowed() || box?.open) return; const read = family();
        if (!box) { box = document.createElement('dialog'); box.id = 'home-message'; box.dir = 'rtl'; box.lang = 'ar'; box.setAttribute('aria-labelledby', 'hm-title'); document.body.append(box); box.addEventListener('click', e => { if (e.target === box || e.target.closest('[data-x]')) box.close(); }); }
        box.innerHTML = `<div class="hm-head"><h2 id="hm-title">${read ? 'تدريبنا اليوم' : 'رسالة الأهل'}</h2><button type="button" data-x aria-label="إغلاق">${window.ICON('close')}</button></div>` + (read ? `<div class="hm-read">${esc(words)}</div>` : `<textarea aria-label="رسالة الأهل، يمكنك تعديلها قبل الإرسال">${esc(words)}</textarea>
            <div class="hm-actions"><button type="button" class="hm-main" data-wa>واتساب</button>${navigator.share ? '<button type="button" data-share>مشاركة</button>' : ''}<button type="button" data-copy>نسخ</button></div><p class="hm-note" role="status">ما ترسله يظهر أيضاً في لوحة الأهل.</p>`);
        if (!read) {
            const area = box.querySelector('textarea'), note = box.querySelector('.hm-note'), sent = () => window.SuiteChild?.sentHome?.('naming', child.id, area.value), share = box.querySelector('[data-share]');
            box.querySelector('[data-wa]').onclick = () => { sent(); window.open(`https://wa.me/?text=${encodeURIComponent(area.value)}`, '_blank', 'noopener'); };
            if (share) share.onclick = async () => { try { await navigator.share({ text: area.value }); sent(); } catch (error) { if (error.name !== 'AbortError') note.textContent = 'تعذّرت المشاركة. انسخ الرسالة.'; } };
            box.querySelector('[data-copy]').onclick = async () => { try { await navigator.clipboard.writeText(area.value); sent(); note.textContent = 'تم نسخ الرسالة.'; } catch { area.focus(); area.select(); note.textContent = 'حُدّد النص، يمكنك نسخه الآن.'; } };
        }
        box.showModal();
    }
    /** The button on the home page, only on a day with practice. */
    function mount(host) { if (!host || !P.active() || !allowed() || !today(P.active()).length) return; const b = document.createElement('button'); b.type = 'button'; b.id = 'home-message-open'; b.className = 'quiet'; b.lang = 'ar'; b.textContent = family() ? 'تدريبنا اليوم' : 'رسالة الأهل'; b.onclick = open; host.append(b); }
    window.HomeMessage = { compose, open, mount };
})();
