/* Goal bank for «ما اسمي؟», in the same shape as the other apps. The clinic board loads this file on its own, so it needs
 * no other script. The app practises finding a word through what we know about it: its group, what we do with it, where it
 * is, how it looks (semantic features), then with fewer clues, then alone.
 * What the research says: school children of 6–8 with word-finding difficulties learned the words they practised with word
 * webs, and changed little on other words (Best et al., 2018); meaning clues helped more than sound clues, though children
 * differ (Best et al., 2021). No study of preschool children was found, so for them this is a shared picture game. */
((root) => {
    'use strict';
    const APP = { id: 'naming', name: 'ما اسمي؟', therapistKey: 'naming-therapist-v1', suggested: ['#f3f7ff', '#c3d4f6', '#2f5fb3'], progress: () => root.NamingProgress, font: '"Baloo Bhaijaan 2"', pdfLibrary: 'assets/vendor/jspdf.umd.min.js' };
    const SOURCES = {
        'best-2018': { label: 'Best et al. (2018). Intervention for children with word-finding difficulties: a parallel group randomised control trial. Int J Speech Lang Pathol, 20(7), 708-719.', url: 'https://doi.org/10.1080/17549507.2017.1348541', note: 'Children aged 6 to 8: the practised words improved; little change on other words.' },
        'best-2021': { label: 'Best et al. (2021). Understanding differing outcomes from semantic and phonological interventions with children with word-finding difficulties. Cortex, 134, 145-161.', url: 'https://doi.org/10.1016/j.cortex.2020.09.030', note: 'Semantic webs gave more gain than phonological ones; children differ.' },
        'asha-sld': { label: 'ASHA Practice Portal: Spoken Language Disorders', url: 'https://www.asha.org/practice-portal/clinical-topics/spoken-language-disorders/', note: 'Vocabulary and word finding are targets of language intervention; use in daily life is part of it.' }
    };
    // The groups of words in the app: [id, the goal, how many pictures].
    const GROUPS = [['animals', 'الحيوانات', 12], ['body', 'أعضاء الجسم', 12], ['clothes', 'الثياب', 12], ['food', 'الأكل', 12], ['home', 'أثاث البيت', 12], ['objects', 'الأشياء', 12], ['people', 'الأشخاص', 12], ['places', 'الأماكن', 12], ['verbs', 'الأفعال', 12], ['concepts', 'الصفات', 12]];
    const GOALS = [
        { id: 'clues', area: 'language', title: 'معرفة الكلمة', text: 'يعرف الطفل معلومات عن الكلمة: مجموعتها واستعمالها ومكانها وصفاتها.', sources: ['best-2018', 'best-2021'], short: [
            { id: 'kind', text: 'يختار مجموعة الشيء: حيوان، طعام، ثياب.', where: 'تلميح المجموعة' },
            { id: 'use', text: 'يختار ماذا نفعل بالشيء، أو ماذا يفعل.', where: 'تلميح الاستعمال' },
            { id: 'place', text: 'يختار أين نجد الشيء ومتى نحتاجه.', where: 'تلميح المكان والوقت' },
            { id: 'look', text: 'يختار كيف يبدو الشيء: لونه وحجمه وشكله وملمسه.', where: 'تلميحات الحواس' },
            { id: 'parts', text: 'يختار ما عند الشيء، وما في داخله، وما يأتي معه.', where: 'تلميحات الأجزاء والرفيق' },
            { id: 'opposite', text: 'يختار عكس الكلمة أو ما يشبهها.', where: 'تلميح العكس والمشابه' }] },
        { id: 'find', area: 'language', title: 'إيجاد الاسم', text: 'يجد الطفل اسم الصورة بالتلميحات، ثم بتلميحات أقل.', sources: ['best-2018', 'best-2021'], short: [
            { id: 'after', text: 'يسمّي الصورة بعد التلميحات.', where: 'تدريب · تقييم المعالج' },
            { id: 'two', text: 'يسمّي الصورة بعد تلميحين على الأكثر.', where: 'تدريب · تقييم المعالج' },
            { id: 'self', text: 'يسمّي الصورة وحده، بلا مساعدة.', where: 'تدريب · تقييم المعالج' }] },
        { id: 'groups', area: 'language', title: 'تسمية مجموعات الكلمات', text: 'يسمّي الطفل صور كل مجموعة وحده.', sources: ['best-2018', 'asha-sld'], short: GROUPS.map(([id, name, n]) => ({ id: 'g-' + id, text: `يسمّي وحده صور ${name} (${n} صورة).`, where: 'تدريب واختبار · ' + name })) },
        { id: 'sound', area: 'language', title: 'صوت الكلمة', text: 'ينتبه الطفل إلى صوت الكلمة ليصل إلى اسمها.', sources: ['best-2021'], short: [
            { id: 'beats', text: 'يعدّ مقاطع الكلمة.', where: 'تلميح المقاطع' },
            { id: 'first', text: 'يختار كلمة تبدأ بالصوت نفسه.', where: 'تلميح أول صوت' }] },
        { id: 'daily', area: 'language', title: 'الاستعمال اليومي', text: 'يستعمل الطفل الكلمة والتلميحات خارج الجلسة.', sources: ['asha-sld'], short: [
            { id: 'tell', text: 'يصف الشيء بثلاثة تلميحات: مجموعته واستعماله وشكله.', where: 'خارج التطبيق · يقيّمه المعالج' },
            { id: 'sentence', text: 'يستعمل الكلمة في جملة.', where: 'خارج التطبيق · يقيّمه المعالج' },
            { id: 'recall', text: 'عندما ينسى الكلمة، يصفها حتى يجدها.', where: 'خارج التطبيق · يقيّمه المعالج' }] }
    ];
    const PLANS = [
        { id: 'P1', title: 'بداية', text: 'المجموعة والاستعمال والمكان، ثم الاسم', goals: ['kind', 'use', 'after', 'place', 'g-animals'] },
        { id: 'P2', title: 'متوسط', text: 'صفات الشيء وأجزاؤه، وتلميحات أقل', goals: ['look', 'parts', 'two', 'g-food', 'g-home', 'beats'] },
        { id: 'P3', title: 'متقدم', text: 'العكس، وأول صوت، والتسمية وحده', goals: ['opposite', 'first', 'self', 'g-verbs', 'g-places', 'tell'] }
    ];
    const LEVELS = [20, 40, 60, 80], ACHIEVED = 80, byId = new Map(GOALS.flatMap(goal => goal.short.map(item => [item.id, { ...item, long: goal }])));

    // ---- Estimates: one session gives each goal it practised 0–100, or nothing with fewer than three answers ----
    const FEWEST = 3, KINDS = { kind: ['kind'], use: ['use', 'act', 'do', 'drive'], place: ['place', 'when', 'from'], look: ['color', 'size', 'shape', 'feel', 'taste', 'sound'], parts: ['has', 'inside', 'with', 'need', 'part', 'eat', 'who'], opposite: ['opposite', 'like'], beats: ['beats'], first: ['first'] };
    const rate = (list, right) => list.length >= FEWEST ? Math.round(list.filter(right).length / list.length * 100) : null, records = s => s.records || [];
    const clues = (s, kinds) => records(s).flatMap(r => r.clues || []).filter(([c]) => !kinds || kinds.includes(c)), rated = s => records(s).filter(r => r.how);
    // Naming counts when the therapist marked how the word came, or in the test (1 = named it).
    const named = s => records(s).filter(r => r.how || r.result).map(r => ({ ...r, alone: r.how === 'alone' || r.result === 1 }));
    const MEASURES = Object.fromEntries([
        ...Object.entries(KINDS).map(([id, kinds]) => [id, s => rate(clues(s, kinds), ([, misses]) => !misses)]),
        ['after', s => rate(rated(s), r => r.how !== 'together')], ['two', s => rate(rated(s), r => r.how !== 'together' && (r.needed || 0) <= 2)], ['self', s => rate(named(s), r => r.alone)],
        ...GROUPS.map(([id]) => ['g-' + id, s => rate(named(s).filter(r => r.group === id), r => r.alone)])
    ]);
    const byDate = child => [...(child?.sessions || [])].filter(s => s.date).sort((a, b) => String(a.date).localeCompare(String(b.date)));
    function estimate(child) {
        const out = {};
        for (const session of byDate(child)) for (const [id, measure] of Object.entries(MEASURES)) {
            const score = measure(session); if (score == null) continue;
            const goal = out[id] ||= { percent: null, sessions: 0, streak: 0, achieved: null, history: [] };
            goal.percent = goal.percent == null ? score : Math.round((goal.percent + score) / 2); goal.sessions++; goal.streak = score >= ACHIEVED ? goal.streak + 1 : 0; goal.last = session.date;
            goal.history.push({ date: session.date, score, percent: goal.percent }); if (!goal.achieved && goal.streak >= 3) goal.achieved = session.date;
        }
        return out;
    }
    /** After an achieved goal, the next one of the same long-term goal that is not in the plan yet. */
    function suggest(planIds, achievedIds, limit = 4) {
        const inPlan = new Set(planIds), done = new Set(achievedIds);
        return GOALS.flatMap(goal => { const ids = goal.short.map(item => item.id), next = ids.some(id => done.has(id)) && ids.find(id => !inPlan.has(id)); return next ? [next] : []; }).slice(0, limit);
    }
    const api = { APP, SOURCES, GOALS, PLANS, GROUPS, KINDS, FEWEST, LEVELS, ACHIEVED, MEASURES, estimate, suggest, short: id => byId.get(id) || null };
    if (typeof module !== 'undefined') module.exports = api;
    root.InterventionGoals = api;
})(globalThis);
