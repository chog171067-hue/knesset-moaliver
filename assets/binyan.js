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
              tags: [['רוחב החזית', 570, 712], ['גובה', 1056, 380]] },
            { name: 'תכנון אדריכלי', who: 'האדריכל, יחד עם הגבאים',
              what: 'קובעים איך ייראה הבניין ואיך משתמשים בו: כניסות, אולם התפילה, חלונות, מעברים וחזית.',
              why: 'שינוי בחדר אחד מזיז את החדרים שלידו. לכן התוכנית עוברת כמה סבבים עד שהכול מסתדר יחד.',
              fact: 'מיקום ארון הקודש משפיע על סידור כל המקומות באולם.',
              tags: [['אגף הכניסה', 260, 205], ['החזית המרכזית', 703, 420]] },
            { name: 'תכנון השלד', who: 'מהנדס קונסטרוקציה',
              what: 'המהנדס מחשב מה מחזיק את הבניין: יסודות, עמודים, קורות ותקרות.',
              why: 'במבנה קיים צריך לברר קודם מה נמצא בתוך הקירות ומתחת לרצפה, ורק אז לחשב.',
              fact: 'המהנדס הוא שקובע אם אפשר להסיר קיר, גם כשהקיר נראה פשוט.',
              tags: [['עמודים וקורות', 703, 430], ['יסודות', 703, 655]] },
            { name: 'נגישות ובטיחות', who: 'יועץ נגישות ויועץ בטיחות',
              what: 'מוודאים שכל אחד יוכל להיכנס ולהתפלל בנוחות, ושאפשר לצאת מהבניין במהירות בשעת חירום.',
              why: 'הדרישות משפיעות על רוחב הדלתות, על המעברים ועל המדרגות, ולפעמים מחזירות את התוכנית לאדריכל.',
              fact: 'כדי לעלות חצי מטר ברמפה בשיפוע של 8% צריך רמפה של יותר משישה מטרים.',
              tags: [['רמפה נגישה', 280, 545], ['יציאת חירום', 940, 545]] },
            { name: 'היתרים ברשויות', who: 'האדריכל מול הרשות המקומית',
              what: 'מגישים את התוכניות לרשויות. הן נבדקות, חוזרות עם הערות, מתוקנות ומוגשות שוב עד לאישור.',
              why: 'כאן הקצב אינו רק בידינו. כל הערה חוזרת למתכננים, והתיקון נבדק מחדש.',
              fact: 'זה השלב שבו נעשית הרבה עבודה, ובשטח עדיין לא רואים דבר.',
              tags: [] },
            { name: 'עיצוב פנים', who: 'מעצב פנים, יחד עם הגבאים',
              what: 'בוחרים תאורה, ריהוט, ריצוף, גוונים וחומרים, ומתכננים את האקוסטיקה באולם.',
              why: 'כל פריט צריך להתאים לתוכנית, לתקציב ולשימוש יום־יומי של ציבור גדול.',
              fact: 'חומרים רכים, כמו ריפוד ושטיח, מפחיתים את ההד באולם.',
              tags: [['תאורה', 697, 375], ['חומרים וגוונים', 503, 560]] },
            { name: 'בחירת קבלן', who: 'הגבאים, המהנדס והמפקח',
              what: 'מכינים כתב כמויות מפורט, מקבלים הצעות מקבלנים, משווים ביניהן וחותמים על הסכם.',
              why: 'הצעה זולה אינה תמיד מלאה. צריך לוודא שכל הקבלנים תמחרו בדיוק את אותה העבודה.',
              fact: 'כתב כמויות מפרט כל פריט בבנייה, עד לדלתות ולשקעים.',
              tags: [['מנוף', 680, 40], ['התארגנות באתר', 600, 668]] },
            { name: 'עבודות הבנייה', who: 'הקבלן, בליווי מפקח',
              what: 'השלב שכולם מחכים לו: שלד, מערכות חשמל ומיזוג, חיפוי אבן, חלונות וגמר.',
              why: 'יש סדר שאי אפשר לדלג עליו: אי אפשר לטייח לפני שהצנרת בקיר, או לרצף לפני שהיא ברצפה.',
              fact: 'חלק גדול מהעבודה נעלם בתוך הקירות, ובסוף איש לא רואה אותו.',
              tags: [['פיגומים', 703, 250], ['חיפוי אבן', 703, 480]] },
            { name: 'חנוכת הבית', who: 'כל הקהילה',
              what: 'בדיקות אחרונות, אישורים, סידור הריהוט, וחוזרים להתפלל בבית כנסת מחודש.',
              why: 'לפני שפותחים את הדלתות מתקנים ליקויים קטנים ומקבלים את האישורים הנדרשים.',
              fact: 'כל אחד מהתורמים שותף בכל תפילה שתהיה כאן.',
              tags: [] }
        ],
        now: [
            ['השלב הנוכחי', 'היתרים ברשויות'],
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
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- השרטוט: קואורדינטות לפי התמונה building.webp ‏(1303×740) ---------- */
    function p(d) { return '<path pathLength="1" d="' + d + '"/>'; }
    function box(x1, y1, x2, y2) { return 'M' + x1 + ' ' + y1 + 'H' + x2 + 'V' + y2 + 'H' + x1 + 'Z'; }
    function arch(x1, y1, x2, y2) { var r = (x2 - x1) / 2; return 'M' + x1 + ' ' + y2 + 'V' + (y1 + r) + 'A' + r + ' ' + r + ' 0 0 1 ' + x2 + ' ' + (y1 + r) + 'V' + y2 + 'Z'; }
    var windows = [
        [576, 221, 599, 252], [611, 218, 634, 280], [647, 215, 671, 311], [685, 214, 710, 342], [723, 213, 748, 309], [761, 213, 786, 276], [799, 214, 824, 245]
    ].map(function (b) { return box.apply(null, b); }).concat([
        [117, 315, 124, 420], [128, 311, 137, 418], [241, 290, 260, 409], [270, 288, 290, 408], [476, 310, 497, 527], [508, 309, 530, 527], [889, 300, 913, 528], [925, 299, 949, 528]
    ].map(function (b) { return arch.apply(null, b); }));

    var L = { 1: '', 2: '', 3: '', 4: '', 6: '', 7: '', 8: '' };
    // מדידות: קו קרקע, קווי מידה ונקודות מדידה
    L[1] = p('M20 690H1283') + p('M101 712H1038M101 700V724M1038 700V724') + p('M1056 157V605M1044 157H1068M1044 605H1068');
    [[101, 590], [387, 600], [549, 605], [856, 605], [1003, 605], [1038, 598]].forEach(function (c) {
        L[1] += p('M' + (c[0] - 9) + ' ' + c[1] + 'h18m-9 -9v18');
    });
    // אדריכלות: קווי המתאר, חלונות, כניסה, מנורה וגדר
    L[2] = p('M101 590V291Q180 245 387 237L438 270V603M101 303Q190 264 387 257L438 289M387 237V600') +
        p('M438 270H549M438 286H549M549 607V189L548 171Q700 143 857 157L855 177V607M550 189Q700 162 855 177') +
        p('M856 259L1005 255V273L856 276M1003 273V605M1005 296H1038V311H1003M1022 311V598M1036 311V598') +
        p('M101 590L183 612M387 600L438 603H1003') +
        p('M192 466L371 464V595L322 587L246 536L192 538ZM402 466H428V598M402 466V597M246 466V536M282 466V560M320 466V586M347 466V590') +
        windows.map(p).join('') +
        p('M698 88V143M643 96C650 130 675 143 698 143C721 143 746 130 753 92M653 95C660 122 678 132 698 132C718 132 736 122 743 93M664 94C670 114 682 122 698 122C714 122 726 114 732 93M675 94C680 107 687 112 698 112C709 112 716 107 720 93M676 155Q698 125 720 154') +
        p('M256 648L1156 662V695L256 686Z');
    // שלד: עמודים, קורות ויסודות
    [[130, 275], [212, 250], [380, 240], [444, 275], [556, 178], [656, 160], [750, 158], [848, 164], [930, 260], [996, 260]].forEach(function (c) {
        L[3] += p('M' + (c[0] - 5) + ' ' + c[1] + 'V605M' + (c[0] + 5) + ' ' + c[1] + 'V605') + p(box(c[0] - 18, 608, c[0] + 18, 630));
    });
    L[3] += p('M125 440H1001M125 450H1001') + p('M551 330H853M551 340H853');
    // נגישות ובטיחות: רמפה, מעקות ונתיב יציאה
    L[4] = p('M186 670L357 600') + p('M186 608L357 556M186 640L357 580') + p('M186 608V670M220 598V656M254 587V642M288 577V628M322 567V614M357 556V600') +
        p('M960 590H1120M1100 576L1120 590L1100 604');
    // עיצוב פנים: אור בחלונות
    L[6] = windows.concat(['M192 466L371 464V595L322 587L246 536L192 538Z', 'M402 466H428V598H402Z']).map(function (d) { return '<path class="glow" d="' + d + '"/>'; }).join('');
    // התארגנות: מנוף וגידור
    L[7] = p('M1080 690V62M1100 690V62M1080 690L1100 640L1080 590L1100 540L1080 490L1100 440L1080 390L1100 340L1080 290L1100 240L1080 190L1100 140L1080 90') +
        p('M1190 62H620M1190 78H640L620 62M1090 62V26L760 62M1090 26L1190 62M1150 78V112H1190V78') + p('M800 78V124M790 124H810V134H790Z');
    var fence = 'M200 646H1070M200 690H1070';
    for (var x = 200; x <= 1070; x += 58) fence += 'M' + x + ' 638V698';
    L[7] += p(fence);
    // פיגומים
    var sc = '';
    for (var y = 190; y <= 560; y += 62) sc += 'M540 ' + y + 'H866';
    for (x = 540; x <= 866; x += 65) sc += 'M' + x + ' 170V607';
    for (y = 190; y < 540; y += 124) sc += 'M540 ' + y + 'L605 ' + (y + 62) + 'M866 ' + y + 'L801 ' + (y + 62);
    L[8] = p(sc);

    var svg = Object.keys(L).map(function (k) { return '<g data-s="' + k + '"' + (k === '2' ? ' class="base"' : '') + '>' + L[k] + '</g>'; }).join('');
    $('drawing2').innerHTML = svg;
    $('drawing').innerHTML = svg;

    // איזה חלק מההדמיה גלוי: כלום, קירות בבנייה, הכל. מספר הנקודות זהה כדי שהמעבר יהיה רציף
    function poly(pts) {
        return 'polygon(' + pts.map(function (c) { return (c[0] / 13.03).toFixed(2) + '% ' + (c[1] / 7.4).toFixed(2) + '%'; }).join(',') + ')';
    }
    var built = [[101, 440], [549, 440], [549, 340], [856, 340], [856, 400], [1003, 400], [1003, 540], [905, 540], [905, 603], [200, 603], [182, 548], [101, 548]];
    var clips = {
        none: poly(built.map(function (c) { return [c[0], 603]; })),
        part: poly(built),
        all: poly([[0, 0], [549, 0], [549, 0], [856, 0], [856, 0], [1303, 0], [1303, 740], [905, 740], [905, 740], [200, 740], [0, 740], [0, 740]])
    };

    /* ---------- מעבר בין שלבים ---------- */
    var total = DATA.stages.length, shown = 0, timer = null;

    function status(n) { return n < DATA.current ? 'done' : n === DATA.current ? 'now' : 'later'; }
    var stateText = { done: 'הושלם', now: 'אנחנו כאן', later: 'בהמשך הדרך' };

    DATA.stages.forEach(function (s, i) {
        var li = el('li', '', status(i + 1)), b = el('button');
        b.type = 'button';
        b.append(el('i'), el('span', s.name));
        b.setAttribute('aria-label', s.name + ', ' + stateText[status(i + 1)]);
        b.addEventListener('click', function () { stop(); go(i + 1); });
        li.append(b);
        $('rail').append(li);
    });

    function turn(on) {
        $('flip').classList.toggle('turned', on);
        $('front').inert = on;
        $('back').inert = !on;
    }

    function go(n) {
        n = Math.max(1, Math.min(total, n));
        if (n === shown) return;
        shown = n;
        var s = DATA.stages[n - 1], st = status(n);

        $('drawing').querySelectorAll('g').forEach(function (g) {
            var k = +g.dataset.s;
            // קווי המידה, המנוף והפיגומים מופיעים רק כשהם רלוונטיים
            var on = k <= n && n < total && !(k === 1 && n > 2) && !(k === 3 && n > 5);
            g.setAttribute('class', on ? (k === n ? 'on fresh' : 'on old') : '');
        });
        $('photo').style.clipPath = n === total ? clips.all : n === total - 1 ? clips.part : clips.none;

        $('labels').replaceChildren.apply($('labels'), s.tags.map(function (t) {
            var e = el('span', t[0], 'tag');
            e.style.left = t[1] / 13.03 + '%';
            e.style.top = t[2] / 7.4 + '%';
            return e;
        }));
        $('stamp').className = 'stamp' + (n === 5 ? ' on' : '') + (DATA.current <= 5 ? ' wait' : '');
        $('stampState').textContent = DATA.current > 5 ? 'אושר' : DATA.current === 5 ? 'בבדיקה' : 'טרם הוגש';
        $('sceneState').textContent = stateText[st];

        $('cState').textContent = 'שלב ' + n + ' מתוך ' + total + ' · ' + stateText[st];
        $('cName').textContent = s.name;
        $('cWhat').textContent = s.what;
        $('cWho').textContent = s.who;
        $('cWhy').textContent = s.why;
        $('cFact').textContent = s.fact;
        turn(false);

        var rail = $('rail');
        Array.prototype.forEach.call(rail.children, function (li, i) {
            var b = li.firstChild;
            if (i + 1 !== n) { b.removeAttribute('aria-current'); return; }
            b.setAttribute('aria-current', 'step');
            // גלילת הפס עצמו בלבד, בלי להזיז את הדף
            var a = li.getBoundingClientRect(), r = rail.getBoundingClientRect();
            rail.scrollBy({ left: a.left + a.width / 2 - r.left - r.width / 2, behavior: calm ? 'auto' : 'smooth' });
        });
        $('prev').disabled = n === 1;
        $('next').disabled = n === total;
    }

    function stop() {
        clearInterval(timer);
        timer = null;
        $('play').textContent = 'הצגה מההתחלה';
    }
    $('play').addEventListener('click', function () {
        if (timer) { stop(); return; }
        go(1);
        $('play').textContent = 'עצירה';
        timer = setInterval(function () {
            go(shown + 1);
            if (shown === total) stop();
        }, 2600);
    });
    $('prev').addEventListener('click', function () { stop(); go(shown - 1); });
    $('next').addEventListener('click', function () { stop(); go(shown + 1); });
    $('toBack').addEventListener('click', function () { stop(); turn(true); $('toFront').focus({ preventScroll: true }); });
    $('toFront').addEventListener('click', function () { turn(false); $('toBack').focus({ preventScroll: true }); });

    // החלקה באצבע או בעכבר. כמו בספר עברי: גוררים ימינה כדי להתקדם
    var startX = null;
    $('scene').addEventListener('pointerdown', function (e) { startX = e.clientX; });
    window.addEventListener('pointerup', function (e) {
        if (startX === null) return;
        var d = e.clientX - startX;
        startX = null;
        if (Math.abs(d) > 40) { stop(); go(shown + (d > 0 ? 1 : -1)); }
    });
    window.addEventListener('pointercancel', function () { startX = null; });
    document.querySelector('.plan').addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') { stop(); go(shown + 1); }
        if (e.key === 'ArrowRight') { stop(); go(shown - 1); }
    });

    /* ---------- מצב, יומן, השוואה וחידון ---------- */
    DATA.now.forEach(function (r) {
        var d = el('div');
        d.append(el('dt', r[0]), el('dd', r[1]));
        $('now').append(d);
    });
    DATA.log.forEach(function (r) {
        var li = el('li');
        li.append(el('time', r[0]), el('span', r[1]));
        $('log').append(li);
    });
    $('range').addEventListener('input', function () { $('compare').style.setProperty('--x', this.value + '%'); });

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
    go(DATA.current);
})();
