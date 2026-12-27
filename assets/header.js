/* סרגל ניווט עליון משותף - מקור אמת יחיד לתפריט (כולל לוגו והמבורגר למובייל).
   כדי להוסיף/לשנות עמוד בעתיד: יש לערוך רק את הקובץ הזה,
   וכל הדפים שקוראים אליו יתעדכנו אוטומטית. */

(function () {
    var current = location.pathname.split('/').pop() || 'index.html';
    if (current.indexOf('.') === -1) current += '.html'; // נטליפיי מקצר קישורים: ‎/shabbat במקום ‎/shabbat.html

    // מקור אמת יחיד לרשימת דפי התפילה: גם לבניית התפריט הנפתח וגם לפופאפ שליחת המייל
    // (דפי התפילה קוראים ל-window.siteMailSchedules כדי לבנות רשימת צ'קבוקסים מסונכרנת אוטומטית)
    var prayerPages = [
        { file: 'shabbat.html', label: 'שבתות' },
        { file: 'yemothachol.html', label: 'ימות החול' }
        // לדף עם כמה לוחות זמנים נפרדים אפשר להגדיר mailSchedules: [{ id, label }, ...]
        // (id = המפתח ב-PAGE_CONFIG שב-netlify/functions/send-schedule.js)
    ];
    window.sitePrayerPages = prayerPages;

    // דפי זמנים לתקופות מיוחדות (חנוכה, תעניות וכו'): כל דף מופיע כלשונית בתפריט זמני התפילות
    // עד מועד הסיום (end, שעון ישראל), ובדפים שב-popupOn נפתח מיד חלון מעבר אליו.
    // אחרי מועד הסיום הכל חוזר אוטומטית למתכונת הרגילה. להוספת תקופה חדשה - מוסיפים כאן רשומה.
    var seasonalPages = [
        { file: 'chanuka.html', label: 'חנוכה',
          end: '2026-12-11T22:00:00Z',            // = 12/12/2026 00:00 שעון ישראל
          popupOn: ['shabbat.html', 'yemothachol.html'],
          popupTitle: 'זמני התפילות לחנוכה', popupText: 'בימי החנוכה זמני התפילות משתנים',
          popupButton: 'למעבר לזמנים לחנוכה' },
        { file: 'asara-betevet.html', label: 'עשרה בטבת',
          end: '2026-12-20T22:00:00Z',            // = 21/12/2026 00:00 שעון ישראל
          popupOn: ['yemothachol.html'],
          popupTitle: 'זמני התפילות לעשרה בטבת', popupText: 'בעשרה בטבת זמני התפילות משתנים',
          popupButton: 'למעבר לזמנים לעשרה בטבת' }
    ];
    var activeSeasonal = seasonalPages.filter(function (p) { return Date.now() < Date.parse(p.end); });
    window.siteSeasonalPages = activeSeasonal;

    // רשימת האפשרויות בחלון שליחת המיילים: דף רגיל = אפשרות אחת (id = שם הקובץ בלי .html),
    // ודף עם mailSchedules = האפשרויות שהוא מגדיר. file משמש לסימון מראש של אפשרויות הדף הנוכחי
    window.siteMailSchedules = [];
    prayerPages.forEach(function (p) {
        var items = p.mailSchedules || [{ id: p.file.replace('.html', ''), label: p.label }];
        items.forEach(function (item) {
            window.siteMailSchedules.push({ id: item.id, label: item.label, file: p.file });
        });
    });

    var isHome = (current === 'index.html' || current === '');
    var isPrayer = prayerPages.some(function (p) { return p.file === current; }) || seasonalPages.some(function (p) { return p.file === current; });
    var isNews = (current === 'news.html');
    var isPersonal = (current === 'personal.html');

    var html =
        '<header>' +
        '  <div class="nav-container">' +
        '    <a href="index.html" class="nav-logo-link">' +
        '      <img src="assets/images/logo-trim.png" alt="לוגו בית כנסת מוהליבר" class="nav-logo">' +
        '    </a>' +
        '    <ul class="nav-menu" id="navMenu">' +
        '      <li class="nav-item' + (isHome ? ' active' : '') + '"><a href="index.html">דף הבית</a></li>' +
        '      <li class="nav-item' + (isPrayer ? ' active' : '') + '" id="prayersDropdown">' +
        '        <button class="dropdown-toggle" onclick="toggleDropdown(event)">זמני התפילות ▾</button>' +
        '        <ul class="dropdown-menu">' +
        prayerPages.map(function (p) {
            return '<li><a href="' + p.file + '">' + p.label + '</a></li>';
        }).join('') +
        activeSeasonal.map(function (p) {
            return '<li><a href="' + p.file + '">' + p.label + '</a></li>';
        }).join('') +
        '        </ul>' +
        '      </li>' +
        '      <li class="nav-item' + (isNews ? ' active' : '') + '"><a href="news.html">מהנעשה ונשמע</a></li>' +
        '      <li class="nav-item"><a href="#" onclick="openContactModal(event)">צור קשר</a></li>' +
        '      <li class="nav-item' + (isPersonal ? ' active' : '') + '"><a href="personal.html">אזור אישי</a></li>' +
        '    </ul>' +
        '    <div class="nav-side-controls">' +
        '      <button class="hamburger" onclick="toggleMenu()" id="hamburgerBtn" aria-expanded="false" aria-controls="navMenu" aria-label="תפריט">' +
        '        <span></span><span></span><span></span>' +
        '      </button>' +
        '      <div id="maw-header-slot"></div>' +
        '    </div>' +
        '  </div>' +
        '</header>';

    var placeholder = document.getElementById('site-header');
    if (placeholder) {
        placeholder.outerHTML = html;
    } else {
        // רשת ביטחון: אם מישהו שכח את ה-placeholder, מוסיפים בתחילת ה-body בכל זאת
        document.body.insertAdjacentHTML('afterbegin', html);
    }

    // הסרגל קבוע (position: fixed) כדי שיישאר מרחף למעלה גם בעת גלילה - לכן צריך
    // "לפצות" על זה עם ריווח עליון לתוכן הדף, בגובה המדויק של הסרגל בפועל.
    function updateHeaderOffset() {
        var headerEl = document.querySelector('header');
        if (headerEl) {
            document.body.style.paddingTop = headerEl.offsetHeight + 'px';
        }
    }
    updateHeaderOffset();
    window.addEventListener('resize', updateHeaderOffset);
    var logoImg = document.querySelector('.nav-logo');
    if (logoImg) logoImg.addEventListener('load', updateHeaderOffset);

    // חלון "צור קשר" - שליחת הודעה לגבאים במייל (netlify/functions/contact-message.js)
    var contactHtml =
        '<div class="contact-overlay" id="contactModal" onclick="if (event.target === this) closeContactModal()">' +
        '  <div class="contact-box" role="dialog" aria-modal="true" aria-labelledby="contactTitle">' +
        '    <button type="button" class="contact-close" onclick="closeContactModal()" aria-label="סגירה">&times;</button>' +
        '    <h3 id="contactTitle">שליחת הודעה לגבאים</h3>' +
        '    <form id="contactForm" onsubmit="sendContactMessage(event)" novalidate>' +
        '      <label>שם <span class="contact-req">*</span><input type="text" id="contactName" maxlength="100" required></label>' +
        '      <label>טלפון<input type="tel" id="contactPhone" maxlength="30" dir="ltr"></label>' +
        '      <label>מייל <span class="contact-req">*</span><input type="email" id="contactEmail" maxlength="200" dir="ltr" required></label>' +
        '      <label>הודעה <span class="contact-req">*</span><textarea id="contactMessage" rows="5" maxlength="3000" required></textarea></label>' +
        '      <input type="text" id="contactWebsite" class="contact-hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '      <button type="submit" id="contactSubmit" class="contact-submit">שליחה</button>' +
        '    </form>' +
        '    <div id="contactResult" class="contact-result"></div>' +
        '  </div>' +
        '</div>';
    document.body.insertAdjacentHTML('beforeend', contactHtml);

    var contactCloseTimer = null;

    function showContactResult(text, ok) {
        var el = document.getElementById('contactResult');
        el.className = 'contact-result ' + (ok ? 'ok' : 'err');
        el.textContent = text;
    }

    window.openContactModal = function (event) {
        if (event) event.preventDefault();
        clearTimeout(contactCloseTimer);
        document.getElementById('contactResult').className = 'contact-result';
        document.getElementById('contactModal').classList.add('open');
        document.getElementById('contactName').focus();
    };

    window.closeContactModal = function () {
        clearTimeout(contactCloseTimer);
        document.getElementById('contactModal').classList.remove('open');
    };

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
            var modal = document.getElementById('contactModal');
            if (modal && modal.classList.contains('open')) window.closeContactModal();
        }
    });

    window.sendContactMessage = async function (event) {
        event.preventDefault();
        var name = document.getElementById('contactName').value.trim();
        var phone = document.getElementById('contactPhone').value.trim();
        var email = document.getElementById('contactEmail').value.trim();
        var message = document.getElementById('contactMessage').value.trim();
        var website = document.getElementById('contactWebsite').value;

        if (!name) return showContactResult('יש להזין שם', false);
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showContactResult('יש להזין כתובת מייל תקינה', false);
        if (!message) return showContactResult('יש להזין את תוכן ההודעה', false);

        var btn = document.getElementById('contactSubmit');
        btn.disabled = true;
        btn.textContent = 'שולח...';
        document.getElementById('contactResult').className = 'contact-result';

        try {
            var res = await fetch('/.netlify/functions/contact-message', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: name, phone: phone, email: email, message: message, website: website })
            });
            var data = await res.json().catch(function () { return {}; });
            if (res.ok && data.success) {
                showContactResult('ההודעה נשלחה בהצלחה', true);
                document.getElementById('contactForm').reset();
                contactCloseTimer = setTimeout(window.closeContactModal, 2000);
            } else {
                showContactResult(data.error || 'שליחת ההודעה נכשלה, נסו שוב מאוחר יותר', false);
            }
        } catch (e) {
            showContactResult('אירעה שגיאת תקשורת, נסו שוב', false);
        } finally {
            btn.disabled = false;
            btn.textContent = 'שליחה';
        }
    };

    // פונקציות גלובליות עבור כפתורי ההמבורגר והדרופדאון שבתוך ה-HTML שהוזרק
    function closeMenu() {
        var menu = document.getElementById('navMenu');
        var btn = document.getElementById('hamburgerBtn');
        var dropdown = document.getElementById('prayersDropdown');
        if (menu) menu.classList.remove('open');
        if (btn) { btn.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
        if (dropdown) dropdown.classList.remove('open-dropdown');
    }

    window.toggleMenu = function () {
        var menu = document.getElementById('navMenu');
        var btn = document.getElementById('hamburgerBtn');
        var isOpen = menu.classList.toggle('open');
        if (btn) { btn.classList.toggle('open', isOpen); btn.setAttribute('aria-expanded', String(isOpen)); }
        if (!isOpen) {
            var dropdown = document.getElementById('prayersDropdown');
            if (dropdown) dropdown.classList.remove('open-dropdown');
        }
    };

    window.toggleDropdown = function (event) {
        if (window.innerWidth <= 768) {
            event.preventDefault();
            var dropdown = document.getElementById('prayersDropdown');
            dropdown.classList.toggle('open-dropdown');
        }
    };

    // סגירת התפריט בלחיצה מחוץ לו, ובבחירת קישור מתוכו (מובייל)
    document.addEventListener('click', function (event) {
        var menu = document.getElementById('navMenu');
        var btn = document.getElementById('hamburgerBtn');
        if (!menu || !menu.classList.contains('open')) return;
        if (menu.contains(event.target) && event.target.tagName === 'A') {
            closeMenu();
            return;
        }
        if (!menu.contains(event.target) && event.target !== btn && (!btn || !btn.contains(event.target))) {
            closeMenu();
        }
    });

    // חלון מעבר לזמני התקופה - נפתח מיד בכניסה לדפים שב-popupOn (אחד בלבד, הראשון ברשימה)
    var popupPage = activeSeasonal.filter(function (p) { return p.popupOn.indexOf(current) !== -1; })[0];
    if (popupPage) {
        var sStyle = document.createElement('style');
        sStyle.textContent =
            '.season-overlay{position:fixed;inset:0;z-index:2100;background:rgba(10,25,47,0.6);display:flex;' +
            'align-items:center;justify-content:center;padding:16px;box-sizing:border-box;}' +
            '.season-box{position:relative;background:#fff;border:3px solid #b7791f;border-radius:14px;' +
            'padding:30px 24px 24px;max-width:380px;width:100%;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.4);' +
            'font-family:Heebo,"Segoe UI",Tahoma,sans-serif;direction:rtl;box-sizing:border-box;}' +
            '.season-box h3{margin:0 0 8px;color:#1a365d;font-size:1.5rem;}' +
            '.season-box p{margin:0 0 20px;color:#444;font-size:1rem;}' +
            '.season-go{display:inline-block;background:#b7791f;color:#fff;text-decoration:none;font-weight:bold;' +
            'font-size:1.15rem;padding:12px 28px;border-radius:30px;box-shadow:0 4px 10px rgba(183,121,31,.35);}' +
            '.season-go:hover{background:#975a16;}' +
            '.season-x{position:absolute;top:8px;left:10px;background:none;border:none;font-size:1.6rem;' +
            'color:#666;cursor:pointer;line-height:1;}' +
            '.season-x:hover{color:#000;}';
        document.head.appendChild(sStyle);
        document.body.insertAdjacentHTML('beforeend',
            '<div class="season-overlay" id="seasonModal" role="dialog" aria-modal="true" aria-labelledby="seasonTitle">' +
            '  <div class="season-box">' +
            '    <button type="button" class="season-x" aria-label="סגירה">&times;</button>' +
            '    <h3 id="seasonTitle">' + popupPage.popupTitle + '</h3>' +
            '    <p>' + popupPage.popupText + '</p>' +
            '    <a href="' + popupPage.file + '" class="season-go">' + popupPage.popupButton + '</a>' +
            '  </div>' +
            '</div>');
        var sModal = document.getElementById('seasonModal');
        var onSeasonKey = function (e) { if (e.key === 'Escape') closeSeason(); };
        var closeSeason = function () {
            if (sModal) sModal.remove();
            document.removeEventListener('keydown', onSeasonKey);
        };
        sModal.querySelector('.season-x').addEventListener('click', closeSeason);
        sModal.addEventListener('click', function (e) { if (e.target === sModal) closeSeason(); });
        document.addEventListener('keydown', onSeasonKey);
    }

    // פרסומת מרחפת לכל מי שנכנס לאתר (ההגדרות עצמן ב-assets/ad-popup.js) - לא בדף הניהול
    if (current !== 'admin.html') {
        var adScript = document.createElement('script');
        adScript.src = 'assets/ad-popup.js?v=4';
        document.body.appendChild(adScript);
    }

    // מזהה אנונימי קבוע למכשיר/דפדפן הזה (לא מזהה אישית - רק ערך אקראי) - נשמר
    // לוקאלית, ומשמש רק כדי להעריך בדף הניהול כמה מהכניסות הן ממכשירים שונים
    // לעומת אותו מכשיר שחוזר. לא נשלח לשום מקום מלבד track-visit.js.
    function getVisitorId() {
        try {
            var key = 'mohliver_visitor_id';
            var id = localStorage.getItem(key);
            if (!id) {
                id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : ('v-' + Date.now() + '-' + Math.random().toString(36).slice(2));
                localStorage.setItem(key, id);
            }
            return id;
        } catch (e) {
            return null; // localStorage חסום/לא זמין - עדיין נספור את הצפייה, רק בלי שיוך למכשיר
        }
    }

    // מונה כניסות לאתר (best-effort, בלי לחכות לתשובה) - למסך "כניסות לאתר"
    // בדף הניהול. כשל כאן לא אמור להשפיע בשום צורה על טעינת הדף.
    try {
        fetch('/.netlify/functions/track-visit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ visitorId: getVisitorId() }),
            keepalive: true
        });
    } catch (e) { /* לא קריטי */ }
})();
