/* חישוב זמני התפילות האוטומטי - מקור אמת משותף לדפי התפילה בדפדפן (window.PrayerSchedule),
   לפונקציית שליחת המיילים (require מ-netlify/functions/send-schedule.js) ולתצוגה המקדימה
   בדף הניהול, כדי שכולם יציגו בדיוק אותם זמנים.

   הקלט:
   - zmanim: התוכן של assets/zmanim.json - לכל תאריך (YYYY-MM-DD) נץ, שקיעה, סוף זמן ק"ש
     וצאת השבת (רק בשבתות וחגים), בדקות שלמות, מתוך לוח עתים לבינה.
   - config: ההגדרות שנשמרות בטאב "הגדרת תפילות" בדף הניהול (ראו defaultConfig).

   סוגי מניין (minyan.type):
   - fixed        שעה קבועה (minyan.time)
   - zman         לפי זמן היום: base (ראו BASES) + offset דקות (שלילי = לפני),
                  ואז עיגול (round: down/up/nearest/none, לכפולה של step). בטבלת ימות החול
                  הזמן משתנה מדי יום, לפי הזמן של אותו היום (ראו displayDay). רק weeklyMincha
                  ו-weeklyMaariv קבועים לכל השבוע
   - weeklyMincha מנחה שבועית: 15 דק' לפני השקיעה המוקדמת בימים א'-ה', מעוגל ל-5 דק' שלפני.
                  כך התנאי "לא פחות מ-15 לפני המוקדמת" תמיד מתקיים; נבדק גם שהמניין לא יותר
                  מ-20 דק' לפני השקיעה בשאר הימים - מותר יום אחד חריג עד 25 דק', ומעבר לזה
                  השבוע מסומן לבדיקה (warn)
   - weeklyMaariv ערבית שבועית: ההפך - 20 דק' אחרי השקיעה המאוחרת, מעוגל ל-5 דק' שאחרי,
                  עד 25 דק' אחרי השקיעה בשאר הימים, ויום אחד חריג עד 30
   - text         טקסט חופשי במקום שעה (למשל "נץ החמה")
   לכל מניין אפשר לתת כותרת (minyan.title), שמוצגת מעל השעה. בלי כותרת, מניין שזמנו מחושב
   מקבל תיאור אוטומטי של הכלל שלו (describeMinyan). השורות ממוינות לפי השעה.
   כל המספרים של המנחה והערבית השבועיות ניתנים לשינוי ב-config.weekly. */

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.PrayerSchedule = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    // day: 'week' = טבלה של ימות החול (א'-ה'), 'fri'/'sat' = היום שלפיו מחושבים זמני הטבלה
    var PAGES = {
        yemothachol: {
            label: 'ימות החול',
            tables: [
                { id: 'shacharit', title: 'שחרית', day: 'week' },
                { id: 'mincha', title: 'מנחה', day: 'week' },
                { id: 'maariv', title: 'ערבית', day: 'week' }
            ]
        },
        shabbat: {
            label: 'שבתות',
            tables: [
                { id: 'minchaErev', title: 'מנחה - ערב שבת', day: 'fri' },
                { id: 'maarivLeil', title: 'ערבית - ליל שבת', day: 'fri' },
                { id: 'shacharit', title: 'שחרית - שבת', day: 'sat' },
                { id: 'mincha', title: 'מנחה - שבת', day: 'sat' },
                { id: 'maarivMotzei', title: 'ערבית - מוצאי שבת', day: 'sat' }
            ]
        }
    };

    var BASES = {
        netz: 'הנץ', shmaMga: 'סוף זמן ק"ש (מג"א)', shma: 'סוף זמן ק"ש (גר"א)',
        minchaGedola: 'מנחה גדולה', sunset: 'שקיעה', tzeit: 'צאת השבת'
    };
    var TYPES = ['fixed', 'zman', 'weeklyMincha', 'weeklyMaariv', 'text'];
    var ROUNDS = ['down', 'up', 'nearest', 'none'];

    var DEFAULT_WEEKLY = {
        minchaBefore: 15, minchaMaxBefore: 20, minchaSingleDayMax: 25,
        maarivAfter: 20, maarivMaxAfter: 25, maarivSingleDayMax: 30,
        step: 5
    };

    function defaultConfig() {
        return {
            enabled: { yemothachol: false, shabbat: false },
            weekly: Object.assign({}, DEFAULT_WEEKLY),
            pages: { yemothachol: {}, shabbat: {} },
            overrides: {}
        };
    }

    // ---------- זמן ----------

    function toMinutes(hhmm) {
        var m = /^(\d{1,2}):(\d{2})/.exec(String(hhmm || ''));
        return m ? Number(m[1]) * 60 + Number(m[2]) : null;
    }

    function formatTime(mins) {
        var t = ((mins % 1440) + 1440) % 1440;
        var h = Math.floor(t / 60), m = t % 60;
        return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
    }

    function roundTime(mins, dir, step) {
        step = Number(step) || 1;
        if (dir === 'down') return Math.floor(mins / step) * step;
        if (dir === 'up') return Math.ceil(mins / step) * step;
        if (dir === 'nearest') return Math.round(mins / step) * step;
        return mins;
    }

    // ---------- תאריכים (YYYY-MM-DD, בלי אזורי זמן - חישוב לפי UTC כדי לא לזוז ביום) ----------

    function addDays(iso, n) {
        var d = new Date(iso + 'T00:00:00Z');
        d.setUTCDate(d.getUTCDate() + n);
        return d.toISOString().slice(0, 10);
    }

    function dayOfWeek(iso) {
        return new Date(iso + 'T00:00:00Z').getUTCDay(); // 0 = ראשון
    }

    function todayInIsrael() {
        return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(new Date());
    }

    // התאריך והשעה (בדקות מחצות) כרגע לפי שעון ישראל
    function nowInIsrael() {
        var parts = {};
        new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
        }).formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
        return { date: parts.year + '-' + parts.month + '-' + parts.day, minutes: Number(parts.hour) * 60 + Number(parts.minute) };
    }

    // הרגע שבו מתחלפים הזמנים לשבוע שאחרי weekStart: צאת השבת - ואם השבת נמשכת ליום טוב
    // (למשל ראש השנה בשבת וראשון), צאת היום הטוב האחרון ברצף. בלוח צאת השבת מופיע לכל שבת
    // ויום טוב. אם הוא חסר (מחוץ לטווח הלוח) - ההחלפה בחצות של מוצאי שבת
    function switchMoment(zmanim, weekStart) {
        var day = addDays(weekStart, 6);
        while (zmanOf(zmanim, addDays(day, 1), 'tzeit') !== null) day = addDays(day, 1);
        var tzeit = zmanOf(zmanim, day, 'tzeit');
        return tzeit === null ? { date: addDays(day, 1), minutes: 0 } : { date: day, minutes: tzeit };
    }

    function isBefore(a, b) {
        return a.date < b.date || (a.date === b.date && a.minutes < b.minutes);
    }

    // יום ראשון של השבוע שהשבת שלו מוצגת כעת: מתחלף בצאת השבת (או החג שאחריה).
    // now ברירת מחדל: עכשיו לפי שעון ישראל
    function currentWeekStart(zmanim, now) {
        now = now || nowInIsrael();
        var weekStart = addDays(now.date, -dayOfWeek(now.date));
        var previous = addDays(weekStart, -7);
        if (isBefore(now, switchMoment(zmanim, previous))) return previous;
        if (!isBefore(now, switchMoment(zmanim, weekStart))) return addDays(weekStart, 7);
        return weekStart;
    }

    function weekStartOf(iso) {
        return addDays(iso, -dayOfWeek(iso));
    }

    function weekDays(weekStart) {
        return [0, 1, 2, 3, 4].map(function (i) { return addDays(weekStart, i); });
    }

    // ---------- חישוב ----------

    function zmanOf(zmanim, iso, base) {
        var day = zmanim && zmanim.days && zmanim.days[iso];
        return day ? toMinutes(day[base]) : null;
    }

    function weeklySunsets(zmanim, weekStart) {
        var list = weekDays(weekStart).map(function (d) { return zmanOf(zmanim, d, 'sunset'); });
        return list.some(function (v) { return v === null; }) ? null : list;
    }

    function weeklyMincha(sunsets, w) {
        var earliest = Math.min.apply(null, sunsets);
        var time = roundTime(earliest - w.minchaBefore, 'down', w.step);
        var gaps = sunsets.map(function (s) { return s - time; });
        var over = gaps.filter(function (g) { return g > w.minchaMaxBefore; });
        var status = over.length === 0 ? 'ok' : (over.length === 1 && over[0] <= w.minchaSingleDayMax ? 'single' : 'warn');
        return { time: time, status: status, gaps: gaps };
    }

    function weeklyMaariv(sunsets, w) {
        var latest = Math.max.apply(null, sunsets);
        var time = roundTime(latest + w.maarivAfter, 'up', w.step);
        var gaps = sunsets.map(function (s) { return time - s; });
        var over = gaps.filter(function (g) { return g > w.maarivMaxAfter; });
        var status = over.length === 0 ? 'ok' : (over.length === 1 && over[0] <= w.maarivSingleDayMax ? 'single' : 'warn');
        return { time: time, status: status, gaps: gaps };
    }

    // זמן הלכתי + דקות + עיגול, ביום מסוים
    function zmanTime(minyan, zmanim, iso) {
        var value = zmanOf(zmanim, iso, minyan.base);
        if (value === null) return null;
        var time = roundTime(value + (Number(minyan.offset) || 0), minyan.round, minyan.step), latest = toMinutes(minyan.latest);
        return latest === null ? time : Math.min(time, latest); // "לא יאוחר משעה"
    }

    // לוח ימות החול: שחרית בימים א'-ו', מנחה וערבית בימים א'-ה' (של יום שישי - בלוח השבת)
    function isTableDay(table, dow) {
        return dow <= (table.id === 'shacharit' ? 5 : 4);
    }

    // לוח ימות החול מתחלף בחצות הלילה ליום הבא. מחצות של ליל שבת הוא כבר על יום ראשון,
    // כולל המנחה והערבית של השבוע החדש
    function displayDay(now) {
        return dayOfWeek(now.date) === 6 ? addDays(now.date, 1) : now.date;
    }

    // יום ראשון של השבוע שמוצג כעת בכל דף: ימות החול - לפי displayDay (חצות), שבתות - לפי
    // currentWeekStart (צאת השבת, או צאת החג הצמוד אליה)
    function pageWeekStart(zmanim, pageId, now) {
        now = now || nowInIsrael();
        return pageId === 'yemothachol' ? weekStartOf(displayDay(now)) : currentWeekStart(zmanim, now);
    }

    // מחזיר { time: דקות או null, text, status, gaps, days } עבור מניין אחד בשבוע נתון.
    // day - היום שלפיו מחושב זמן שמשתנה מדי יום
    function computeMinyan(minyan, table, weekStart, zmanim, weekly, day) {
        if (minyan.type === 'text') return { text: minyan.text || '' };
        if (minyan.type === 'fixed') return { time: toMinutes(minyan.time) };

        if (minyan.type === 'weeklyMincha' || minyan.type === 'weeklyMaariv') {
            var sunsets = weeklySunsets(zmanim, weekStart);
            if (!sunsets) return { time: null };
            return minyan.type === 'weeklyMincha' ? weeklyMincha(sunsets, weekly) : weeklyMaariv(sunsets, weekly);
        }

        if (minyan.type === 'zman') {
            if (table.day !== 'week') return { time: zmanTime(minyan, zmanim, addDays(weekStart, table.day === 'fri' ? 5 : 6)) };
            return {
                time: zmanTime(minyan, zmanim, day),
                // כל ימי השבוע - למייל ולתצוגה המקדימה של שבועות אחרים
                days: [0, 1, 2, 3, 4, 5].filter(function (i) { return isTableDay(table, i); }).map(function (i) {
                    var t = zmanTime(minyan, zmanim, addDays(weekStart, i));
                    return { day: i, time: t === null ? '' : formatTime(t) };
                }).filter(function (d) { return d.time; })
            };
        }
        return { time: null };
    }

    // הכלל הקבוע של המניין במילים, לתצוגה מעל השעה באתר (לשעה קבועה אין כלל)
    function describeMinyan(minyan, weekly) {
        if (minyan.type === 'weeklyMincha') return 'כ-' + weekly.minchaBefore + ' דקות לפני השקיעה';
        if (minyan.type === 'weeklyMaariv') return 'כ-' + weekly.maarivAfter + ' דקות אחרי השקיעה';
        if (minyan.type !== 'zman') return '';
        var base = minyan.base === 'sunset' ? 'השקיעה' : BASES[minyan.base], offset = Number(minyan.offset) || 0;
        var text = !offset ? base
            : (minyan.round && minyan.round !== 'none' ? 'כ-' : '') + Math.abs(offset) + ' דקות ' + (offset < 0 ? 'לפני ' : 'אחרי ') + base;
        return text + (minyan.latest ? ', לא יאוחר מ-' + minyan.latest : '');
    }

    // סדר התצוגה: לפי השעה (אחרי חצות = סוף הלילה), וטקסט חופשי בסוף
    function sortKey(row) {
        var m = toMinutes(row.time);
        return m === null ? 9999 : (m < 180 ? m + 1440 : m);
    }

    // כל הטבלאות של דף בשבוע נתון. מניין שאין לו זמן (למשל צאת שבת שחסר בלוח) לא מוצג.
    // override ידני מדף הניהול (config.overrides[weekStart][minyanId]) גובר על החישוב
    // day (לא חובה): היום שלפיו יחושבו הזמנים שמשתנים מדי יום. ברירת המחדל: בשבוע הנוכחי - לפי
    // displayDay, ובשבוע אחר - יום ראשון שלו
    function computeWeek(config, zmanim, pageId, weekStart, day) {
        var page = PAGES[pageId];
        var weekly = Object.assign({}, DEFAULT_WEEKLY, config.weekly || {});
        var overrides = (config.overrides && config.overrides[weekStart]) || {};
        var pageConfig = (config.pages && config.pages[pageId]) || {};

        var now = nowInIsrael(), isCurrent = !day && weekStart === pageWeekStart(zmanim, pageId, now);
        var tables = page.tables.map(function (table) {
            var tableDay = day || (isCurrent ? displayDay(now) : weekStart);
            var rows = (pageConfig[table.id] || []).map(function (minyan) {
                var r = computeMinyan(minyan, table, weekStart, zmanim, weekly, tableDay);
                var override = overrides[minyan.id];
                var display = override ? override : (r.text !== undefined ? r.text : (r.time === null ? '' : formatTime(r.time)));
                return {
                    minyanId: minyan.id,
                    type: minyan.type,
                    time: display,
                    place: minyan.place || '',
                    note: minyan.title || (override ? '' : describeMinyan(minyan, weekly)),
                    status: r.status || null,
                    gaps: r.gaps || null,
                    days: override ? null : (r.days || null),
                    overridden: !!override
                };
            }).filter(function (r) { return r.time !== ''; })
                .sort(function (a, b) { return sortKey(a) - sortKey(b); });
            return { id: table.id, title: table.title, rows: rows };
        });

        var friday = zmanim.days[addDays(weekStart, 5)] || {};
        var saturday = zmanim.days[addDays(weekStart, 6)] || {};
        return {
            weekStart: weekStart,
            parasha: saturday.parasha || '',
            hebrewRange: [(zmanim.days[weekStart] || {}).heb || '', saturday.heb || friday.heb || ''],
            tables: tables
        };
    }

    // כל השבועות שיש להם נתונים בלוח - לתצוגה המקדימה בדף הניהול
    function computeYear(config, zmanim, pageId) {
        var dates = Object.keys(zmanim.days).sort();
        if (!dates.length) return [];
        var weeks = [];
        for (var ws = weekStartOf(dates[0]); ws <= dates[dates.length - 1]; ws = addDays(ws, 7)) {
            if (!zmanim.days[ws] || !zmanim.days[addDays(ws, 6)]) continue; // שבוע חלקי בקצוות הלוח
            weeks.push(computeWeek(config, zmanim, pageId, ws));
        }
        return weeks;
    }

    // ---------- אימות הגדרות (בשרת לפני שמירה) ----------

    function cleanStr(s, max) {
        return String(s === undefined || s === null ? '' : s).trim().slice(0, max || 200);
    }

    function cleanInt(v, min, max, fallback) {
        var n = Math.round(Number(v));
        return isFinite(n) && n >= min && n <= max ? n : fallback;
    }

    function normalizeMinyan(m) {
        var type = TYPES.indexOf(m.type) >= 0 ? m.type : 'fixed';
        var validId = typeof m.id === 'string' && /^[a-z0-9]{4,20}$/.test(m.id);
        var out = { id: validId ? m.id : (Math.random().toString(36).slice(2) + '00000000').slice(0, 8), type: type, title: cleanStr(m.title, 60), place: cleanStr(m.place, 100) };
        if (type === 'fixed') {
            var t = toMinutes(m.time);
            if (t === null || t >= 1440) throw new Error('שעה לא תקינה במניין קבוע: ' + (m.time || '(ריק)'));
            out.time = formatTime(t);
        }
        if (type === 'text') out.text = cleanStr(m.text, 60);
        if (type === 'zman') {
            out.base = BASES[m.base] ? m.base : 'sunset';
            out.offset = cleanInt(m.offset, -600, 600, 0);
            out.round = ROUNDS.indexOf(m.round) >= 0 ? m.round : 'none';
            out.step = cleanInt(m.step, 1, 60, 5);
            var latest = toMinutes(m.latest);
            if (latest !== null && latest < 1440) out.latest = formatTime(latest);
        }
        return out;
    }

    function normalizeConfig(input) {
        input = input || {};
        var cfg = defaultConfig();
        Object.keys(PAGES).forEach(function (pageId) {
            cfg.enabled[pageId] = !!(input.enabled && input.enabled[pageId]);
            var inPage = (input.pages && input.pages[pageId]) || {};
            PAGES[pageId].tables.forEach(function (table) {
                var list = Array.isArray(inPage[table.id]) ? inPage[table.id] : [];
                if (list.length > 50) throw new Error('יותר מדי מניינים בטבלה ' + table.title);
                cfg.pages[pageId][table.id] = list.map(normalizeMinyan);
            });
        });
        var w = input.weekly || {};
        Object.keys(DEFAULT_WEEKLY).forEach(function (k) {
            cfg.weekly[k] = cleanInt(w[k], k === 'step' ? 1 : 0, 120, DEFAULT_WEEKLY[k]);
        });
        var ov = input.overrides || {};
        Object.keys(ov).forEach(function (ws) {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(ws)) return;
            var entries = {};
            Object.keys(ov[ws] || {}).forEach(function (id) {
                var t = toMinutes(ov[ws][id]);
                if (t !== null && t < 1440) entries[id] = formatTime(t);
            });
            if (Object.keys(entries).length) cfg.overrides[ws] = entries;
        });
        return cfg;
    }

    // לדפי התפילה בדפדפן: טוען את ההגדרות ואת הלוח, ומחזיר פונקציה שמחשבת
    // את השבוע הנוכחי (עם יום מסוים, או בלי - לפי הרגע הזה) - או null אם הדף
    // עדיין לא הועבר לזמנים מדף הניהול (ואז הוא נטען מגיליונות גוגל). תקלה בטעינה היא שגיאה
    // ולא null, כדי שלא יוצגו בטעות זמנים ישנים מהגיליון
    function loadCurrentWeek(pageId) {
        return Promise.all([
            fetch('/.netlify/functions/get-prayer-config').then(function (r) { return r.json(); }),
            fetch('assets/zmanim.json?v=5787b').then(function (r) { return r.json(); })
        ]).then(function (res) {
            var config = res[0] && res[0].config;
            if (!config || !config.enabled) throw new Error('prayer config unavailable');
            if (!config.enabled[pageId]) return null;
            var weekStart = pageWeekStart(res[1], pageId);
            if (!res[1].days[weekStart]) throw new Error('week is outside zmanim.json');
            // דף שנשאר פתוח (למשל מסך בבית הכנסת) מתרענן לבד כשהשבוע מתחלף
            setInterval(function () {
                if (pageWeekStart(res[1], pageId) !== weekStart) location.reload();
            }, 60 * 1000);
            // הדף מחשב מחדש בכל רגע נתון, כי חלק מהזמנים משתנים מדי יום
            // עם יום מסוים - השבוע של אותו היום, כדי שגם אחרי צאת השבת "התפילה הבאה" תהיה של הערב הזה
            return function (day) { return computeWeek(config, res[1], pageId, day ? weekStartOf(day) : pageWeekStart(res[1], pageId), day); };
        });
    }

    return {
        loadCurrentWeek: loadCurrentWeek,
        describeMinyan: describeMinyan,
        PAGES: PAGES,
        BASES: BASES,
        DEFAULT_WEEKLY: DEFAULT_WEEKLY,
        defaultConfig: defaultConfig,
        normalizeConfig: normalizeConfig,
        toMinutes: toMinutes,
        formatTime: formatTime,
        addDays: addDays,
        todayInIsrael: todayInIsrael,
        nowInIsrael: nowInIsrael,
        currentWeekStart: currentWeekStart,
        pageWeekStart: pageWeekStart,
        computeWeek: computeWeek,
        computeYear: computeYear
    };
});
