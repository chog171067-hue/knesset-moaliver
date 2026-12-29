/* עמוד התקדמות הבנייה. כל התוכן שמתעדכן מרוכז ב-DATA כאן למעלה;
   current = מספר השלב שבו אנחנו נמצאים (1 = הראשון). כרגע הכל תוכן לדוגמה. */
(function () {
    var DATA = {
        current: 5,
        stages: [
            { name: 'מדידות', who: 'מודד מוסמך',
              what: 'מודדים את המגרש ואת המבנה הקיים: גבולות, גבהים, קירות ותשתיות. מזה נוצרת המפה שכל התוכניות נשענות עליה.',
              why: 'טעות קטנה במדידה נגררת לכל התוכניות שאחריה, ולכן בודקים היטב לפני שמתחילים לשרטט.',
              fact: 'גם העצים הבוגרים שבמגרש מסומנים במפת המדידה.',
              tags: [['רוחב החזית', 600, 1018], ['גובה', 1145, 480]] },
            { name: 'תכנון אדריכלי', who: 'האדריכל, יחד עם הגבאים',
              what: 'קובעים איך ייראה הבניין ואיך משתמשים בו: כניסות, אולם התפילה, חלונות, מעברים וחזית.',
              why: 'שינוי בחדר אחד מזיז את החדרים שלידו. לכן התוכנית עוברת כמה סבבים עד שהכול מסתדר יחד.',
              fact: 'מיקום ארון הקודש משפיע על סידור כל המקומות באולם.',
              tags: [['חדר מדרגות', 158, 500], ['הכניסה הראשית', 370, 735], ['הקומות החדשות', 780, 420]] },
            { name: 'תכנון השלד', who: 'מהנדס קונסטרוקציה',
              what: 'המהנדס מחשב מה מחזיק את הבניין: יסודות, עמודים, קורות ותקרות.',
              why: 'במבנה קיים צריך לברר קודם מה נמצא בתוך הקירות ומתחת לרצפה, ורק אז לחשב.',
              fact: 'המהנדס הוא שקובע אם אפשר להסיר קיר, גם כשהקיר נראה פשוט.',
              tags: [['עמודים וקורות', 780, 690], ['יסודות', 780, 962]] },
            { name: 'נגישות ובטיחות', who: 'יועץ נגישות ויועץ בטיחות',
              what: 'מוודאים שכל אחד יוכל להיכנס ולהתפלל בנוחות, ושאפשר לצאת מהבניין במהירות בשעת חירום.',
              why: 'הדרישות משפיעות על רוחב הדלתות, על המעברים ועל המדרגות, ולפעמים מחזירות את התוכנית לאדריכל.',
              fact: 'כדי לעלות חצי מטר ברמפה בשיפוע של 8% צריך רמפה של יותר משישה מטרים.',
              tags: [['מסלול נגיש', 400, 985], ['יציאת חירום', 1060, 845]] },
            { name: 'היתרים ברשויות', who: 'האדריכל מול הרשות המקומית',
              what: 'מגישים את התוכניות לרשויות. הן נבדקות, חוזרות עם הערות, מתוקנות ומוגשות שוב עד לאישור.',
              why: 'כאן הקצב אינו רק בידינו. כל הערה חוזרת למתכננים, והתיקון נבדק מחדש.',
              fact: 'זה השלב שבו נעשית הרבה עבודה, ובשטח עדיין לא רואים דבר.',
              tags: [] },
            { name: 'עיצוב פנים', who: 'מעצב פנים, יחד עם הגבאים',
              what: 'בוחרים תאורה, ריהוט, ריצוף, גוונים וחומרים, ומתכננים את האקוסטיקה באולם.',
              why: 'כל פריט צריך להתאים לתוכנית, לתקציב ולשימוש יום־יומי של ציבור גדול.',
              fact: 'חומרים רכים, כמו ריפוד ושטיח, מפחיתים את ההד באולם.',
              tags: [['תאורה', 780, 680], ['חומרים וגוונים', 498, 870]] },
            { name: 'בחירת קבלן', who: 'הגבאים, המהנדס והמפקח',
              what: 'מכינים כתב כמויות מפורט, מקבלים הצעות מקבלנים, משווים ביניהן וחותמים על הסכם.',
              why: 'הצעה זולה אינה תמיד מלאה. צריך לוודא שכל הקבלנים תמחרו בדיוק את אותה העבודה.',
              fact: 'כתב כמויות מפרט כל פריט בבנייה, עד לדלתות ולשקעים.',
              tags: [['מנוף', 1060, 82], ['התארגנות באתר', 700, 970]] },
            { name: 'עבודות הבנייה', who: 'הקבלן, בליווי מפקח',
              what: 'השלב שכולם מחכים לו: שלד, מערכות חשמל ומיזוג, חיפוי אבן, חלונות וגמר.',
              why: 'יש סדר שאי אפשר לדלג עליו: אי אפשר לטייח לפני שהצנרת בקיר, או לרצף לפני שהיא ברצפה.',
              fact: 'חלק גדול מהעבודה נעלם בתוך הקירות, ובסוף איש לא רואה אותו.',
              tags: [['פיגומים', 780, 235], ['חיפוי אבן', 780, 780]] },
            { name: 'חנוכת הבית', who: 'כל הקהילה',
              what: 'בדיקות אחרונות, אישורים, סידור הריהוט, וחוזרים להתפלל בבית כנסת מחודש.',
              why: 'לפני שפותחים את הדלתות מתקנים ליקויים קטנים ומקבלים את האישורים הנדרשים.',
              fact: 'כל אחד מהתורמים שותף בכל תפילה שתהיה כאן.',
              tags: [] }
        ],
        now: [
            ['מה מעכב', 'השלמת תיקונים שהתבקשו בתוכנית'],
            ['אצל מי זה עכשיו', 'אצל האדריכל'],
            ['הצעד הבא', 'הגשה חוזרת לרשות המקומית'],
            ['צפי', 'ייכתב כטווח, לפי הערכת האדריכל']
        ],
        log: [
            ['טבת תשפ"ז (דוגמה)', 'התקבלו הערות מהרשות המקומית והועברו לאדריכל.'],
            ['כסלו תשפ"ז (דוגמה)', 'התוכניות הוגשו לבדיקה.'],
            ['חשוון תשפ"ז (דוגמה)', 'הושלם התיאום עם יועצי הנגישות והבטיחות.']
        ],
        quiz: [
            { q: 'מה עושים לפני הכול?', a: ['מזמינים קבלן', 'מודדים את המגרש ואת המבנה', 'בוחרים ריצוף'], ok: 1, r: 'כל התוכניות נשענות על מפת המדידה.' },
            { q: 'מה אורך הרמפה שצריך כדי לעלות חצי מטר בשיפוע של 8%?', a: ['כשני מטרים', 'כארבעה מטרים', 'יותר משישה מטרים'], ok: 2, r: 'חצי מטר חלקי 8% הם 6.25 מטרים.' },
            { q: 'מי קובע אם אפשר להסיר קיר?', a: ['מהנדס הקונסטרוקציה', 'מעצב הפנים', 'הקבלן'], ok: 0, r: 'רק חישוב של המהנדס מראה אם הקיר נושא משקל.' }
        ]
    };

    function $(id) { return document.getElementById(id); }
    function el(tag, text, cls) {
        var e = document.createElement(tag);
        if (text) e.textContent = text;
        if (cls) e.className = cls;
        return e;
    }

    /* ---------- השרטוט: קואורדינטות לפי building-plan.webp ‏(1303×1042) ---------- */
    function p(d) { return '<path pathLength="1" d="' + d + '"/>'; }
    function box(x1, y1, x2, y2) { return 'M' + x1 + ' ' + y1 + 'H' + x2 + 'V' + y2 + 'H' + x1 + 'Z'; }
    function arch(x1, y1, x2, y2) { var r = (x2 - x1) / 2; return 'M' + x1 + ' ' + y2 + 'V' + (y1 + r) + 'A' + r + ' ' + r + ' 0 0 1 ' + x2 + ' ' + (y1 + r) + 'V' + y2 + 'Z'; }
    var doors = [[126, 770, 190, 911], [246, 757, 354, 911]];
    var windows = [
        [656, 203, 680, 234], [692, 200, 714, 262], [728, 198, 752, 293], [766, 197, 790, 324], [804, 197, 828, 293], [842, 200, 866, 262], [880, 203, 904, 234], [656, 523, 680, 554], [692, 520, 714, 582], [728, 518, 752, 613], [766, 517, 790, 644], [804, 517, 828, 613], [842, 520, 866, 582], [880, 523, 904, 554]
    ].concat(doors).map(function (b) { return box.apply(null, b); }).concat([
        [134, 290, 182, 722], [270, 290, 294, 575], [306, 290, 330, 575], [270, 607, 294, 722], [306, 607, 330, 722], [405, 290, 429, 575], [441, 290, 465, 575], [405, 607, 429, 829], [441, 607, 465, 829], [532, 290, 556, 575], [568, 290, 592, 575], [532, 607, 556, 829], [568, 607, 592, 829], [995, 290, 1019, 575], [1031, 290, 1055, 575], [995, 607, 1019, 829], [1031, 607, 1055, 829]
    ].map(function (b) { return arch.apply(null, b); }));

    var L = { 1: '', 2: '', 3: '', 4: '', 6: '', 7: '', 8: '' }, x, y, i;
    // מדידות: קו קרקע, קווי מידה ונקודות מדידה
    L[1] = p('M20 996H1283') + p('M86 1018H1116M86 1006V1030M1116 1006V1030') + p('M1145 138V911M1133 138H1157M1133 911H1157');
    [86, 231, 370, 627, 934, 1116].forEach(function (cx) { L[1] += p('M' + (cx - 9) + ' 911h18m-9 -9v18'); });
    // אדריכלות: חזית ישרה, גגות, חלונות, דלתות, מנורה וגדר
    L[2] = p('M86 911V240H627M934 240H1116V911M82 258H627M934 258H1120') + p('M627 911V138H934V911M623 156H938') + p('M86 911H1116') + p('M231 258V911') +
        windows.map(p).join('') + p('M158 800V911M126 800H190') + p('M273 787V911M300 787V911M327 787V911M246 787H354') +
        p('M780 64V119M725 72C732 106 757 119 780 119C803 119 828 106 835 68M735 71C742 98 760 108 780 108C800 108 818 98 825 69M746 70C752 90 764 98 780 98C796 98 808 90 814 69M757 70C762 83 769 88 780 88C791 88 798 83 802 69M758 131Q780 101 802 130') +
        p('M334 950L1234 964V997L334 988Z');
    // שלד: עמודים, קורות ויסודות
    [92, 231, 370, 498, 632, 730, 832, 929, 1025, 1110].forEach(function (cx, k) {
        var top = k > 3 && k < 8 ? 160 : 262;
        L[3] += p('M' + (cx - 5) + ' ' + top + 'V911M' + (cx + 5) + ' ' + top + 'V911') + p(box(cx - 18, 914, cx + 18, 936));
    });
    [745, 590, 425].forEach(function (cy) { L[3] += p('M88 ' + cy + 'H1114M88 ' + (cy + 10) + 'H1114'); });
    // נגישות ובטיחות: מסלול אל הכניסה ונתיב יציאה
    L[4] = p('M215 1010V960H300V920M286 936L300 920L314 936') + p('M1060 890H1200M1182 876L1200 890L1182 904');
    // עיצוב פנים: אור בחלונות
    L[6] = windows.map(function (d) { return '<path class="glow" d="' + d + '"/>'; }).join('');
    // התארגנות: מנוף וגידור
    var mast = 'M1190 996V40M1210 996V40M1190 996';
    for (i = 1; i <= 19; i++) mast += 'L' + (i % 2 ? 1210 : 1190) + ' ' + (996 - i * 50);
    L[7] = p(mast) + p('M1292 40H700M1292 56H720L700 40M1200 40V8L860 40M1200 8L1292 40M1252 56V90H1290V56') + p('M900 56V98M890 98H910V108H890Z');
    var fence = 'M200 948H1180M200 992H1180';
    for (x = 200; x <= 1180; x += 70) fence += 'M' + x + ' 940V1000';
    L[7] += p(fence);
    // פיגומים
    var sc = '';
    for (y = 170; y <= 860; y += 62) sc += 'M618 ' + y + 'H944';
    for (x = 618; x <= 944; x += 65) sc += 'M' + x + ' 150V911';
    for (y = 170; y < 850; y += 124) sc += 'M618 ' + y + 'L683 ' + (y + 62) + 'M943 ' + y + 'L878 ' + (y + 62);
    L[8] = p(sc);

    // הקו הדק שמתחת לכל השכבות (ghost) מרמז מההתחלה מה עומד להיבנות
    $('drawing').innerHTML = '<g class="ghost">' + L[2] + '</g>' + Object.keys(L).map(function (k) {
        return '<g data-s="' + k + '">' + L[k] + '</g>';
    }).join('');
    var layers = Array.prototype.map.call($('drawing').querySelectorAll('g[data-s]'), function (g) {
        return { g: g, s: +g.dataset.s, paths: g.querySelectorAll('path') };
    });

    // איזה חלק מההדמיה גלוי: כלום, קירות בבנייה, הכל. מספר הנקודות זהה כדי שהמעבר יהיה רציף
    function mix(a, b, t) {
        return 'polygon(' + a.map(function (c, i) {
            return ((c[0] + (b[i][0] - c[0]) * t) / 13.03).toFixed(2) + '% ' + ((c[1] + (b[i][1] - c[1]) * t) / 10.42).toFixed(2) + '%';
        }).join(',') + ')';
    }
    var built = [[86, 560], [627, 560], [627, 360], [934, 360], [934, 480], [1116, 480], [1116, 842], [980, 842], [980, 905], [258, 905], [258, 853], [86, 853]];
    var ground = built.map(function (c) { return [c[0], 905]; });
    var whole = [[0, 0], [627, 0], [627, 0], [934, 0], [934, 0], [1303, 0], [1303, 1042], [980, 1042], [980, 1042], [258, 1042], [0, 1042], [0, 1042]];

    /* ---------- התחנות על ציר הזמן ---------- */
    var total = DATA.stages.length;
    function status(n) { return n < DATA.current ? 'done' : n === DATA.current ? 'now' : 'later'; }
    var stateText = { done: 'הושלם', now: 'אנחנו כאן', later: 'בהמשך הדרך' };
    var CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l5 5L19.5 7"/></svg>';

    var dots = DATA.stages.map(function (s, i) {
        var st = status(i + 1), li = el('li', '', st), dot = el('span', '', 'dot'), box = el('div', '', 'stop');
        if (st === 'done') dot.innerHTML = CHECK;
        if (st === 'now') li.id = 'here';
        var who = el('p', '', 'who');
        who.append(el('b', 'מי אחראי: '), s.who);
        box.append(el('p', stateText[st], 'state'), el('h2', s.name), el('p', s.what), who);
        if (st === 'now') {
            var dl = el('dl', '', 'facts');
            DATA.now.forEach(function (r) {
                var d = el('div');
                d.append(el('dt', r[0]), el('dd', r[1]));
                dl.append(d);
            });
            box.append(dl);
        }
        var more = el('details'), fact = el('p');
        fact.append(el('b', 'הידעתם? '), s.fact);
        more.append(el('summary', 'למה זה לוקח זמן?'), el('p', s.why), fact);
        more.addEventListener('toggle', update);
        box.append(more);
        li.append(dot, box);
        $('stops').append(li);
        return dot;
    });

    /* ---------- הגלילה בונה את הבניין ----------
       progress הוא מספר רציף: 3.5 = שלושה שלבים הושלמו והרביעי מצויר עד חציו.
       שלב מושלם ברגע שהתחנה שלו מגיעה אל קצה הקו המוזהב. */
    var scene = $('scene'), axis = $('axis'), tagsFor = 0, queued = false;
    function clamp(v) { return Math.max(0, Math.min(1, v)); }

    function update() {
        queued = false;
        var bottom = scene.getBoundingClientRect().bottom, top = axis.getBoundingClientRect().top;
        var tip = bottom + Math.min((window.innerHeight - bottom) * 0.4, 170);
        var ys = dots.map(function (d) { var r = d.getBoundingClientRect(); return r.top + r.height / 2; });
        var progress = 0;
        ys.forEach(function (y, i) {
            var start = i ? ys[i - 1] : top;
            progress += clamp((tip - start) / (y - start));
        });
        // הבנייה מתחילה רק כשמתחילים לגלול, גם במסך שבו התחנה הראשונה כבר נראית
        progress *= clamp(window.scrollY / 150);
        $('fill').style.height = Math.max(0, Math.min(tip, ys[total - 1]) - top) + 'px';
        dots.forEach(function (d, i) { d.parentNode.classList.toggle('passed', progress >= i + 1 - 0.02); });
        draw(progress);
    }

    function draw(progress) {
        var n = Math.min(total, Math.max(1, Math.ceil(progress - 0.25)));
        layers.forEach(function (l) {
            var t = clamp(progress - l.s + 1), count = l.paths.length;
            // קווי המידה והשלד הם שכבות עזר: נעלמים אחרי שסיימו את תפקידם
            var gone = (l.s === 1 && progress > 2.2) || (l.s === 3 && progress > 5.2);
            l.g.setAttribute('class', gone ? 'gone' : l.s === n ? 'fresh' : '');
            l.paths.forEach(function (path, i) {
                var own = clamp(t * 1.6 - 0.6 * i / count);
                if (l.s === 6) { path.style.opacity = own; return; }
                path.style.visibility = own ? 'visible' : 'hidden';
                path.style.strokeDasharray = own < 1 ? '1' : 'none';
                path.style.strokeDashoffset = 1 - own;
            });
        });
        document.querySelector('.scene-note').style.opacity = clamp((progress - 7) * 3);
        $('photo').style.clipPath = progress <= 8 ? mix(ground, built, clamp(progress - 7)) : mix(built, whole, clamp((progress - 8) * 1.1));

        var show = progress > 0 && progress - n + 1 > 0.6 ? n : 0;
        if (show !== tagsFor) {
            tagsFor = show;
            $('labels').replaceChildren.apply($('labels'), (show ? DATA.stages[show - 1].tags : []).map(function (t) {
                var e = el('span', t[0], 'tag');
                e.style.left = t[1] / 13.03 + '%';
                e.style.top = t[2] / 10.42 + '%';
                return e;
            }));
            $('stamp').className = 'stamp' + (show === 5 ? ' on' : '') + (DATA.current <= 5 ? ' wait' : '');
        }
        var st = status(n);
        $('sceneState').className = 'scene-state ' + st;
        $('sceneState').textContent = progress === 0 ? 'כאן ייבנה בית הכנסת' : st === 'later' ? 'הצצה קדימה: ' + DATA.stages[n - 1].name : DATA.stages[n - 1].name + ': ' + stateText[st];
    }

    $('stampState').textContent = DATA.current > 5 ? 'אושר' : DATA.current === 5 ? 'בבדיקה' : 'טרם הוגש';
    function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }

    // הסרגל העליון של האתר קבוע במקומו, והבניין נצמד מתחתיו
    function fit() {
        var bar = document.querySelector('header');
        var h = bar && getComputedStyle(bar).position === 'fixed' ? bar.offsetHeight : 0;
        document.documentElement.style.setProperty('--bar', h + 'px');
        update();
    }
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', fit);
    window.addEventListener('load', fit);

    $('jump').addEventListener('click', function (e) {
        e.preventDefault();
        var bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar')) || 0;
        var bottom = bar + scene.offsetHeight, tip = bottom + Math.min((window.innerHeight - bottom) * 0.4, 170);
        var r = dots[DATA.current - 1].getBoundingClientRect();
        window.scrollBy({ top: r.top + r.height / 2 - tip + 2 }); // החלקה או קפיצה - לפי site.css
    });

    /* ---------- יומן וחידון ---------- */
    DATA.log.forEach(function (r) {
        var li = el('li');
        li.append(el('time', r[0]), el('span', r[1]));
        $('log').append(li);
    });

    var score = 0;
    function ask(i) {
        var box = $('quiz'), q = DATA.quiz[i];
        if (!q) {
            var again = el('button', 'לשחק שוב', 'btn btn-line');
            again.type = 'button';
            again.addEventListener('click', function () { score = 0; ask(0); });
            box.replaceChildren(el('p', 'עניתם נכון על ' + score + ' מתוך ' + DATA.quiz.length + ' שאלות.', 'q'), again);
            return;
        }
        var list = el('div', '', 'answers');
        q.a.forEach(function (text, k) {
            var b = el('button', text);
            b.type = 'button';
            b.addEventListener('click', function () {
                if (k === q.ok) score++;
                Array.prototype.forEach.call(list.children, function (o, j) {
                    o.disabled = true;
                    if (j === q.ok) o.className = 'right'; else if (j === k) o.className = 'wrong';
                });
                var next = el('button', i + 1 < DATA.quiz.length ? 'לשאלה הבאה' : 'לתוצאה', 'btn btn-gold');
                next.type = 'button';
                next.addEventListener('click', function () { ask(i + 1); });
                box.append(el('p', (k === q.ok ? 'נכון. ' : 'לא מדויק. ') + q.r, 'reply'), next);
                next.focus({ preventScroll: true });
            });
            list.append(b);
        });
        box.replaceChildren(el('p', q.q, 'q'), list);
    }
    ask(0);
    fit();
})();
