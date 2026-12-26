/* הדגמת דף הבית (home-demo.html): התפילה הבאה, לוח הזמנים, זמני היום והאירועים האחרונים.
   הזמנים מגיעים מאותם מקורות של דפי התפילה: החישוב האוטומטי אם הופעל, ואחרת גיליונות גוגל. */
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

    var weeks = {};   // pageId -> { parasha, hebrewRange, tables } | { error: true }
    var zmanim = null;
    var shown = 'yemothachol';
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
                var rows = parseCsv(csv).slice(1).filter(function (c) {
                    return c[0] && c[1] && c[0] !== 'שעה' && c[0].toLowerCase() !== 'time';
                }).map(function (c) { return { time: c[0], place: c[1] }; });
                return { id: t.id, title: t.title, rows: rows };
            });
        })).then(function (tables) { return { tables: tables }; });
    }
    function loadPage(pageId) {
        return PS.loadCurrentWeek(pageId).catch(function () { return null; })
            .then(function (week) { return week || loadSheets(pageId); })
            .catch(function (e) { console.error('schedule', pageId, e); return { error: true }; })
            .then(function (week) { weeks[pageId] = week; render(); });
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
        if (day <= 4) return ['yemothachol', ['shacharit', 'mincha', 'maariv']];
        return ['shabbat', day === 5 ? ['minchaErev', 'maarivLeil'] : ['shacharit', 'mincha', 'maarivMotzei']];
    }
    function isYomTov(iso) {
        var z = zmanim.days[iso];
        return !!(z && z.tzeit && dow(iso) !== 6);
    }
    function findNext(now) {
        // בחג ובתקופות עם לוח מיוחד הזמנים הרגילים אינם בתוקף, ולכן לא מציגים "התפילה הבאה"
        if (!zmanim || seasonal) return null;
        for (var off = 0; off <= 1; off++) {
            var iso = PS.addDays(now.date, off), day = dow(iso), src = tablesFor(day), week = weeks[src[0]];
            if (isYomTov(iso) || !week || week.error) return null;
            var best = null;
            week.tables.forEach(function (t) {
                if (src[1].indexOf(t.id) < 0) return;
                t.rows.forEach(function (r) {
                    var m = minutesOf(r, t.id);
                    if (m === null || (off === 0 && m < now.minutes)) return;
                    if (!best || m < best.mins) best = { mins: m, row: r, table: t, day: day, off: off };
                });
            });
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
        var z = night ? zmanim.days[PS.addDays(now.date, 1)] : today;
        if (!z) return;
        $('heroDate').textContent = night ? 'אור ל' + z.heb : (dow(now.date) === 6 ? 'שבת' : 'יום ' + DAYS[dow(now.date)]) + ', ' + z.heb;
        $('zNetz').textContent = z.netz;
        $('zShma').textContent = z.shma;
        $('zSunset').textContent = z.sunset;
        $('zmanim').hidden = false;
    }
    function renderNext(next) {
        $('next').hidden = !next;
        if (!next) return;
        // לשחרית של יום שישי אין לוח נפרד, ולכן ביום שישי הכותרת מתייחסת לתפילות השבת בלבד
        $('nextLabel').textContent = next.day === 5 ? 'התפילה הבאה לשבת' : 'התפילה הבאה';
        $('nextTime').textContent = next.row.time;
        $('nextInfo').textContent = next.table.title.replace(' - ', ' ') + (next.off ? ', מחר' : '') + ' · ' + next.row.place;
    }
    function renderBoard(next) {
        var board = $('board'), week = weeks[shown];
        ['yemothachol', 'shabbat'].forEach(function (id) { $('tab-' + id).setAttribute('aria-pressed', String(id === shown)); });
        $('boardMore').href = shown + '.html';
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
                    var li = el('li', undefined, next && next.row === r ? 'is-next' : '');
                    li.append(el('b', r.time), el('span', r.place));
                    ul.appendChild(li);
                });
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
        var key = [shown, !!weeks[shown], next ? next.off + next.table.id + next.row.time + next.row.place : ''].join('|');
        if (key !== lastKey) { lastKey = key; renderBoard(next); }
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

    // ---------- הפעלה ----------
    var logo = document.querySelector('.nav-logo');
    if (logo) logo.src = 'assets/images/logo-trim.png';
    var home = document.querySelector('.nav-item a[href="index.html"]');
    if (home) home.parentNode.classList.add('active');
    if (seasonal) {
        $('seasonLink').textContent = seasonal.popupTitle;
        $('seasonLink').href = seasonal.file;
        $('seasonLink').hidden = false;
    }
    ['yemothachol', 'shabbat'].forEach(function (id) {
        $('tab-' + id).addEventListener('click', function () { shown = id; render(); });
    });

    var start = PS.nowInIsrael();
    fetch('assets/zmanim.json?v=5787').then(function (r) { return r.json(); }).then(function (z) {
        zmanim = z;
        // ביום שישי ובשבת עד צאת השבת נפתח לוח השבת
        var d = dow(start.date), tzeit = PS.toMinutes((z.days[start.date] || {}).tzeit);
        if (d === 5 || (d === 6 && (tzeit === null || start.minutes < tzeit))) shown = 'shabbat';
    }).catch(function (e) { console.error('zmanim', e); }).then(function () {
        render();
        loadPage('yemothachol');
        loadPage('shabbat');
        loadNews();
        setInterval(render, 30 * 1000);
    });
})();
