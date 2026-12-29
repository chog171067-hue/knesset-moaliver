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
              tags: [['רוחב החזית', 570, 712], ['גובה', 1056, 220]] },
            { name: 'תכנון אדריכלי', who: 'האדריכל, יחד עם הגבאים',
              what: 'קובעים איך ייראה הבניין ואיך משתמשים בו: כניסות, אולם התפילה, חלונות, מעברים וחזית.',
              why: 'שינוי בחדר אחד מזיז את החדרים שלידו. לכן התוכנית עוברת כמה סבבים עד שהכול מסתדר יחד.',
              fact: 'מיקום ארון הקודש משפיע על סידור כל המקומות באולם.',
              tags: [['הקומות החדשות', 703, 95], ['החזית המרכזית', 703, 420]] },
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
              tags: [['מנוף', 960, -235], ['התארגנות באתר', 600, 668]] },
            { name: 'עבודות הבנייה', who: 'הקבלן, בליווי מפקח',
              what: 'השלב שכולם מחכים לו: שלד, מערכות חשמל ומיזוג, חיפוי אבן, חלונות וגמר.',
              why: 'יש סדר שאי אפשר לדלג עליו: אי אפשר לטייח לפני שהצנרת בקיר, או לרצף לפני שהיא ברצפה.',
              fact: 'חלק גדול מהעבודה נעלם בתוך הקירות, ובסוף איש לא רואה אותו.',
              tags: [['פיגומים', 703, -20], ['חיפוי אבן', 703, 480]] },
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

    /* ---------- השרטוט: קואורדינטות לפי building-plan.webp ‏(1303×1042).
       y=0 הוא ראש התמונה המקורית, והקומות החדשות נמצאות מעליו (y שלילי, עד 302-) ---------- */
    function p(d) { return '<path pathLength="1" d="' + d + '"/>'; }
    function box(x1, y1, x2, y2) { return 'M' + x1 + ' ' + y1 + 'H' + x2 + 'V' + y2 + 'H' + x1 + 'Z'; }
    function arch(x1, y1, x2, y2) { var r = (x2 - x1) / 2; return 'M' + x1 + ' ' + y2 + 'V' + (y1 + r) + 'A' + r + ' ' + r + ' 0 0 1 ' + x2 + ' ' + (y1 + r) + 'V' + y2 + 'Z'; }
    var windows = [
        [576, 221, 599, 252], [611, 218, 634, 280], [647, 215, 671, 311], [685, 214, 710, 342], [723, 213, 748, 309], [761, 213, 786, 276], [799, 214, 824, 245]
    ].map(function (b) { return box.apply(null, b); }).concat([
        [117, 315, 124, 420], [128, 311, 137, 418], [241, 290, 260, 409], [270, 288, 290, 408], [476, 310, 497, 527], [508, 309, 530, 527], [889, 300, 913, 528], [925, 299, 949, 528]
    ].map(function (b) { return arch.apply(null, b); }));

    // חלונות הקומות החדשות
    windows = windows.concat([
        [576, -99, 599, -68], [611, -102, 634, -40], [647, -105, 671, -9], [685, -106, 710, 22], [723, -107, 748, -11], [761, -107, 786, -44], [799, -106, 824, -75]
    ].map(function (b) { return box.apply(null, b); }), [
        [117, 19, 124, 223], [128, 11, 137, 219], [241, -30, 260, 202], [270, -34, 290, 200], [476, -7, 497, 285], [508, -8, 530, 285], [889, -17, 913, 273], [925, -18, 949, 273]
    ].map(function (b) { return arch.apply(null, b); }));

    var L = { 1: '', 2: '', 3: '', 4: '', 6: '', 7: '', 8: '' };
    // מדידות: קו קרקע, קווי מידה ונקודות מדידה
    L[1] = p('M20 690H1283') + p('M101 712H1038M101 700V724M1038 700V724') + p('M1056 -163V605M1044 -163H1068M1044 605H1068');
    [[101, 590], [387, 600], [549, 605], [856, 605], [1003, 605], [1038, 598]].forEach(function (c) {
        L[1] += p('M' + (c[0] - 9) + ' ' + c[1] + 'h18m-9 -9v18');
    });
    // אדריכלות: קווי המתאר, חלונות, כניסה, מנורה וגדר
    L[2] = p('M101 590V-29Q180 -75 387 -83L438 -50V603M101 -17Q190 -56 387 -63L438 -31M387 -83V600') +
        p('M438 -50H549M438 -34H549M549 607V-131L548 -149Q700 -177 857 -163L855 -143V607M550 -131Q700 -158 855 -143') +
        p('M856 -61L1005 -65V-47L856 -44M1003 -47V605M1005 296H1038V311H1003M1022 311V598M1036 311V598') +
        p('M101 590L183 612M387 600L438 603H1003') +
        p('M192 466L371 464V595L322 587L246 536L192 538ZM402 466H428V598M402 466V597M246 466V536M282 466V560M320 466V586M347 466V590') +
        windows.map(p).join('') +
        p('M698 -232V-177M643 -224C650 -190 675 -177 698 -177C721 -177 746 -190 753 -228M653 -225C660 -198 678 -188 698 -188C718 -188 736 -198 743 -227M664 -226C670 -206 682 -198 698 -198C714 -198 726 -206 732 -227M675 -226C680 -213 687 -208 698 -208C709 -208 716 -213 720 -227M676 -165Q698 -195 720 -166') +
        p('M256 648L1156 662V695L256 686Z');
    // שלד: עמודים, קורות ויסודות
    [[130, 275], [212, 250], [380, 240], [444, 275], [556, 178], [656, 160], [750, 158], [848, 164], [930, 260], [996, 260]].forEach(function (c) {
        L[3] += p('M' + (c[0] - 5) + ' ' + (c[1] - 320) + 'V605M' + (c[0] + 5) + ' ' + (c[1] - 320) + 'V605') + p(box(c[0] - 18, 608, c[0] + 18, 630));
    });
    L[3] += p('M125 440H1001M125 450H1001') + p('M125 280H1001M125 290H1001') + p('M125 115H1001M125 125H1001') + p('M551 -20H853M551 -10H853');
    // נגישות ובטיחות: רמפה, מעקות ונתיב יציאה
    L[4] = p('M186 670L357 600') + p('M186 608L357 556M186 640L357 580') + p('M186 608V670M220 598V656M254 587V642M288 577V628M322 567V614M357 556V600') +
        p('M960 590H1120M1100 576L1120 590L1100 604');
    // עיצוב פנים: אור בחלונות
    L[6] = windows.concat(['M192 466L371 464V595L322 587L246 536L192 538Z', 'M402 466H428V598H402Z']).map(function (d) { return '<path class="glow" d="' + d + '"/>'; }).join('');
    // התארגנות: מנוף וגידור
    var mast = 'M1080 690V-262M1100 690V-262M1080 690';
    for (var k = 1; k <= 19; k++) mast += 'L' + (k % 2 ? 1100 : 1080) + ' ' + (690 - k * 50);
    L[7] = p(mast) + p('M1190 -262H620M1190 -246H640L620 -262M1090 -262V-294L760 -262M1090 -294L1190 -262M1150 -246V-212H1190V-246') +
        p('M800 -246V-206M790 -206H810V-196H790Z');
    var fence = 'M200 646H1070M200 690H1070';
    for (var x = 200; x <= 1070; x += 58) fence += 'M' + x + ' 638V698';
    L[7] += p(fence);
    // פיגומים
    var sc = '';
    for (var y = -130; y <= 560; y += 62) sc += 'M540 ' + y + 'H866';
    for (x = 540; x <= 866; x += 65) sc += 'M' + x + ' -150V607';
    for (y = -130; y < 540; y += 124) sc += 'M540 ' + y + 'L605 ' + (y + 62) + 'M866 ' + y + 'L801 ' + (y + 62);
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
            return ((c[0] + (b[i][0] - c[0]) * t) / 13.03).toFixed(2) + '% ' + ((c[1] + (b[i][1] - c[1]) * t + 302) / 10.42).toFixed(2) + '%';
        }).join(',') + ')';
    }
    var built = [[101, 240], [549, 240], [549, 50], [856, 50], [856, 160], [1003, 160], [1003, 540], [905, 540], [905, 603], [200, 603], [182, 548], [101, 548]];
    var ground = built.map(function (c) { return [c[0], 603]; });
    var whole = [[0, -302], [549, -302], [549, -302], [856, -302], [856, -302], [1303, -302], [1303, 740], [905, 740], [905, 740], [200, 740], [0, 740], [0, 740]];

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
                e.style.top = (t[2] + 302) / 10.42 + '%';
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
