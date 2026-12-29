/* קוד משותף לדף הבית ולדפי הזמנים: התפילה הבאה, לוח הזמנים, זמני היום, האירועים האחרונים ושליחת הזמנים במייל.
   בדף הבית יש מעבר בין הלוחות; בדפי הזמנים הלוח נקבע לפי data-page שעל ה-body.
   הזמנים מגיעים מדף הניהול ("זמני התפילות"), ולדף שעדיין לא הועבר - מגיליונות גוגל. */
(function () {
    'use strict';
    var PS = window.PrayerSchedule;
    var $ = function (id) { return document.getElementById(id); };
    var SHEET = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTmA3Y2N1hboh3wdH5wYGm35-pdS_z6MHoCCz6QOYYzSvk4bGPYnaMvgqAVna6v738HGEmOdHGHrH98/pub?single=true&output=csv&gid=';
    var GIDS = {
        yemothachol: { shacharit: 380588342, mincha: 937935590, maariv: 879735471 },
        shabbat: { minchaErev: 1147316138, maarivLeil: 932518422, shacharit: 1917318083, mincha: 81670794, maarivMotzei: 1569741220 }
    };
    var NOTES = { maarivMotzei: "כל 5 דק'" }; // כמו ההערה בדף השבתות
    var DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

    var weeks = {};   // pageId -> פונקציה (day) שמחזירה { parasha, hebrewRange, tables } | { error: true }
    var zmanim = null;
    var page = document.body.dataset.page || ''; // ריק = דף הבית
    var shown = page || 'yemothachol';
    var seasonal = (window.siteSeasonalPages || [])[0];

    function el(tag, text, cls) {
        var e = document.createElement(tag);
        if (text !== undefined) e.textContent = text;
        if (cls) e.className = cls;
        return e;
    }
    function dow(iso) { return new Date(iso + 'T00:00:00Z').getUTCDay(); }

    // ---------- טעינת הזמנים ----------
    function parseCsv(text) {
        return text.split(/\r?\n/).map(function (line) {
            return (line.match(/("([^"]|"")*"|[^,]*)(,|$)/g) || []).map(function (c) {
                return c.replace(/,$/, '').trim().replace(/^"([\s\S]*)"$/, '$1').replace(/""/g, '"').trim();
            });
        });
    }
    function loadSheets(pageId) {
        return Promise.all(PS.PAGES[pageId].tables.map(function (t) {
            return fetch(SHEET + GIDS[pageId][t.id]).then(function (r) {
                if (!r.ok) throw new Error('HTTP ' + r.status);
                return r.text();
            }).then(function (csv) {
                var all = parseCsv(csv);
                // עמודה שלישית בגיליון שכותרתה "הערה" או "הערות" = הכלל הקבוע של המניין, מוצג מעל השעה
                var hasNote = /הער(ה|ות)/.test((all[0] || [])[2] || '');
                var rows = all.slice(1).filter(function (c) {
                    return c[0] && c[1] && c[0] !== 'שעה' && c[0].toLowerCase() !== 'time';
                }).map(function (c) { return { time: c[0], place: c[1], note: (hasNote && c[2]) || '' }; });
                return { id: t.id, title: t.title, rows: rows };
            });
        })).then(function (tables) { return { tables: tables }; });
    }
    function loadPage(pageId) {
        return PS.loadCurrentWeek(pageId)
            .then(function (week) { return week || loadSheets(pageId); })
            .catch(function (e) { console.error('schedule', pageId, e); return { error: true }; })
            .then(function (week) { weeks[pageId] = typeof week === 'function' ? week : function () { return week; }; render(); });
    }

    // ---------- התפילה הבאה ----------
    // דקות מחצות לצורך השוואה בלבד. במנחה וערבית שעה שנכתבה בלי 24 שעות (1:15) נחשבת אחר הצהריים
    function minutesOf(row, tableId) {
        var m = PS.toMinutes(row.time);
        if (m !== null && !/^shacharit/.test(tableId)) {
            if (m < 60) m += 1440;
            else if (m < 11 * 60) m += 720;
        }
        return m;
    }
    function tablesFor(day) {
        if (day <= 4) return [['yemothachol', ['shacharit', 'mincha', 'maariv']]];
        if (day === 5) return [['yemothachol', ['shacharit']], ['shabbat', ['minchaErev', 'maarivLeil']]];
        return [['shabbat', ['shacharit', 'mincha', 'maarivMotzei']]];
    }
    function isYomTov(iso) {
        var z = zmanim.days[iso];
        return !!(z && z.tzeit && dow(iso) !== 6);
    }
    function findNext(now) {
        // בחג ובתקופות עם לוח מיוחד הזמנים הרגילים אינם בתוקף, ולכן לא מציגים "התפילה הבאה"
        if (!zmanim || seasonal) return null;
        for (var off = 0; off <= 1; off++) {
            var iso = PS.addDays(now.date, off), day = dow(iso), best = null;
            var sources = tablesFor(day).map(function (s) { return { page: s[0], ids: s[1], week: weeks[s[0]] && weeks[s[0]](iso) }; });
            if (isYomTov(iso) || sources.some(function (s) { return !s.week || s.week.error; })) return null;
            sources.forEach(function (src) { src.week.tables.forEach(function (t) {
                if (src.ids.indexOf(t.id) < 0) return;
                t.rows.forEach(function (r) {
                    var m = minutesOf(r, t.id);
                    if (m === null || (off === 0 && m < now.minutes)) return;
                    if (!best || m < best.mins) best = { page: src.page, mins: m, row: r, table: t, day: day, off: off };
                });
            }); });
            if (best) return best;
        }
        return null;
    }

    // ---------- תצוגה ----------
    function renderDay(now) {
        if (!zmanim) return;
        var today = zmanim.days[now.date];
        if (!today) return;
        var night = now.minutes >= PS.toMinutes(today.sunset);
        var z = today, next = zmanim.days[PS.addDays(now.date, 1)], shabbat = dow(now.date) === 6;
        // הזמנים הם של היום עד חצות, כמו התפילות. התאריך העברי מתחלף בשקיעה: "יום שני, אור לי״ט טבת"
        var date = (!shabbat ? 'יום ' + DAYS[dow(now.date)] : (z.tzeit && now.minutes >= PS.toMinutes(z.tzeit) ? 'מוצאי שבת' : 'שבת'))
            + ', ' + (night && next ? 'אור ל' + next.heb : z.heb);
        $('heroDate').textContent = date;
        if (!page) {
            $('timesDate').textContent = date;
            $('zTzeitBox').hidden = !z.tzeit; // בלוח מופיע רק בשבתות וחגים
            $('zTzeit').textContent = z.tzeit || '';
        }
        $('zNetz').textContent = z.netz;
        $('zShma').textContent = z.shma;
        $('zSunset').textContent = z.sunset;
        $('zmanim').hidden = false;
    }
    function renderNext(next) {
        if (page && next && next.page !== page) next = null; // בדף זמנים - רק תפילות מהלוח שלו
        $('next').hidden = !next;
        if (!next) return;
        $('nextLabel').textContent = next.day === 5 && next.page === 'shabbat' ? 'התפילה הבאה לשבת' : 'התפילה הבאה';
        $('nextTime').textContent = next.row.time;
        $('nextInfo').textContent = next.table.title.replace(' - ', ' ') + (next.off ? ', מחר' : '') + (next.row.place ? ' · ' + next.row.place : '');
    }
    function sameRow(a, b) { return a === b || !!(a.minyanId && a.minyanId === b.minyanId && a.time === b.time); }
    function renderBoard(next, week) {
        var board = $('board');
        if (!page) {
            ['yemothachol', 'shabbat'].forEach(function (id) { $('tab-' + id).setAttribute('aria-pressed', String(id === shown)); });
            $('boardMore').href = shown + '.html';
        }
        if (!week) { board.replaceChildren(el('p', 'טוען את הזמנים...', 'board-msg')); return; }
        if (week.error) { board.replaceChildren(el('p', 'לא הצלחנו לטעון את הזמנים. נסו לרענן את הדף.', 'board-msg')); return; }
        var out = [];
        if (week.parasha) out.push(el('p', 'שבוע פרשת ' + week.parasha + ' · ' + week.hebrewRange.filter(Boolean).join(' - '), 'week'));
        week.tables.forEach(function (t) {
            var box = el('div', undefined, 'prayer'), title = t.title.split(' - '), h = el('h3', title[0]);
            var sub = [title[1], NOTES[t.id]].filter(Boolean).join(', ');
            if (sub) h.appendChild(el('small', sub));
            box.appendChild(h);
            if (!t.rows.length) box.appendChild(el('p', 'הזמנים יפורסמו בקרוב'));
            else {
                var ul = el('ul', undefined, 'slots');
                t.rows.forEach(function (r) {
                    var li = el('li', undefined, next && next.table.id === t.id && next.page === shown && sameRow(next.row, r) ? 'is-next' : '');
                    if (r.note) li.appendChild(el('small', r.note));
                    li.append(el('b', r.time), el('span', r.place));
                    ul.appendChild(li);
                });
                // המנחה של יום שישי נמצאת בלוח השבת
                if (shown === 'yemothachol' && t.id === 'mincha') {
                    var friday = el('li', undefined, 'friday'), link = el('a', 'בימי שישי עבור לזמני התפילות לשבת');
                    link.href = 'shabbat.html';
                    friday.appendChild(link);
                    ul.appendChild(friday);
                }
                box.appendChild(ul);
            }
            out.push(box);
        });
        board.replaceChildren.apply(board, out);
    }
    var lastKey = '';
    function render() {
        var now = PS.nowInIsrael(), next = findNext(now);
        renderDay(now);
        renderNext(next);
        // הלוח נבנה מחדש רק כשמשהו השתנה, כדי שקורא מסך לא יקריא אותו בכל דקה
        var week = weeks[shown] && weeks[shown]();
        var key = [shown, JSON.stringify(week && week.tables), next ? next.off + next.table.id + next.row.time + next.row.place : ''].join('|');
        if (key !== lastKey) { lastKey = key; renderBoard(next, week); }
    }

    // ---------- אירועים ----------
    function hebrewDate(iso) {
        var z = zmanim && zmanim.days[iso];
        return z ? z.heb : new Date(iso + 'T12:00:00Z').toLocaleDateString('he-IL', { timeZone: 'UTC' });
    }
    function loadNews() {
        return fetch('/.netlify/functions/get-news').then(function (r) { return r.json(); }).then(function (res) {
            var events = ((res.success && res.events) || []).slice(0, 3);
            if (!events.length) return;
            $('news').replaceChildren.apply($('news'), events.map(function (e) {
                var a = el('a'), cover = el('span', undefined, 'news-cover');
                a.href = 'news.html?id=' + encodeURIComponent(e.id);
                var image = (e.media || []).filter(function (m) { return m.type === 'image'; })[0];
                if (image) {
                    var img = el('img');
                    img.alt = '';
                    img.loading = 'lazy';
                    img.src = image.imageId ? '/news-images/' + image.imageId
                        : 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(image.fileId) + '&sz=w600';
                    cover.appendChild(img);
                }
                a.append(cover, el('span', hebrewDate(e.date), 'news-date'), el('span', e.title, 'news-title'));
                return a;
            }));
            $('newsBand').hidden = false;
        }).catch(function (e) { console.error('news', e); }); // בלי אירועים האזור פשוט לא מוצג
    }

    // ---------- מבזקים (רצועה שרצה בלולאה; הניהול בדף הניהול) ----------
    function loadFlashes() {
        return fetch('/.netlify/functions/get-flashes').then(function (r) { return r.json(); }).then(function (res) {
            var items = (res.success && res.items) || [], track = $('flashTrack'), builtFor = 0;
            if (!items.length) return;
            function addItems(group, copy) {
                items.forEach(function (item) {
                    var li = el('li'), simcha = item.kind === 'simcha';
                    li.append(el('span', simcha ? 'מזל טוב' : 'מבזק', 'flash-kind' + (simcha ? ' is-simcha' : '')), el('span', item.text));
                    if (copy) { li.dataset.copy = ''; li.setAttribute('aria-hidden', 'true'); }
                    group.appendChild(li);
                });
            }
            function build() {
                if (builtFor >= innerWidth) return; // המסלול כבר רחב מספיק
                builtFor = Math.max(innerWidth, screen.width);
                var group = el('ul', undefined, 'flash-group');
                addItems(group, false);
                track.replaceChildren(group);
                // משכפלים עד שהקבוצה ממלאת את כל הרוחב, כדי שלא ייווצר רווח ריק גם עם מבזק אחד
                var times = Math.ceil(builtFor / Math.max(group.offsetWidth, 1));
                for (var i = 1; i < Math.min(times, 40); i++) addItems(group, true);
                var twin = group.cloneNode(true);
                twin.setAttribute('aria-hidden', 'true');
                track.appendChild(twin);
                track.style.animationDuration = Math.round(group.offsetWidth / 65) + 's'; // כ-65 פיקסלים בשנייה
            }
            $('flash').hidden = false;
            document.fonts.ready.then(build);
            addEventListener('resize', build);
        }).catch(function (e) { console.error('flashes', e); }); // בלי מבזקים השורה לא מוצגת
    }

    // ---------- שליחת הזמנים במייל (netlify/functions/send-schedule.js) ----------
    function initMail() {
        var form = $('mailForm'), result = $('mailResult'), btn = $('mailSubmit');
        (window.siteMailSchedules || []).forEach(function (p) {
            var label = el('label'), box = el('input');
            box.type = 'checkbox';
            box.value = p.id;
            box.checked = p.file === page + '.html';
            label.append(box, p.label);
            $('mailPages').appendChild(label);
        });
        function show(text, ok) { result.textContent = text; result.className = 'mail-result ' + (ok ? 'ok' : 'err'); }
        form.addEventListener('submit', function (event) {
            event.preventDefault();
            var email = $('mailEmail').value.trim().toLowerCase();
            var pages = Array.from(form.querySelectorAll('input:checked')).map(function (b) { return b.value; });
            if (!pages.length) return show('יש לבחור לפחות לוח אחד לשליחה', false);
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return show('יש להזין כתובת מייל תקינה', false);
            btn.disabled = true;
            btn.textContent = 'שולח...';
            result.textContent = '';
            fetch('/.netlify/functions/send-schedule', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email, pages: pages })
            }).then(function (res) {
                if (res.ok) { show('הזמנים נשלחו למייל', true); $('mailEmail').value = ''; return; }
                return res.text().then(function (t) { show('השליחה נכשלה: ' + (t || 'נסו שוב מאוחר יותר'), false); });
            }).catch(function () {
                show('אירעה שגיאת תקשורת, נסו שוב', false);
            }).then(function () {
                btn.disabled = false;
                btn.textContent = 'שליחה';
            });
        });
    }

    // ---------- הפעלה ----------
    if (seasonal) {
        $('seasonLink').textContent = seasonal.popupTitle;
        $('seasonLink').href = seasonal.file;
        $('seasonLink').hidden = false;
    }
    if (page) initMail();
    else ['yemothachol', 'shabbat'].forEach(function (id) {
        $('tab-' + id).addEventListener('click', function () { shown = id; render(); });
    });

    var start = PS.nowInIsrael();
    fetch('assets/zmanim.json?v=5787b').then(function (r) { return r.json(); }).then(function (z) {
        zmanim = z;
        // מיום שישי ועד חצות של מוצאי שבת נפתח לוח השבת
        if (!page && dow(start.date) >= 5) shown = 'shabbat';
    }).catch(function (e) { console.error('zmanim', e); }).then(function () {
        render();
        loadPage('yemothachol');
        loadPage('shabbat');
        if (!page) { loadNews(); loadFlashes(); }
        setInterval(render, 30 * 1000);
    });
})();
