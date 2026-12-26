/* הכנת הסרגל והקישורים בדפי ההדגמה (*-demo.html). נטען אחרי header.js ו-site-footer-demo.js.
   בעלייה לאתר: הלוגו החתוך עובר ל-header.js והקובץ הזה נמחק. */
(function () {
    var logo = document.querySelector('.nav-logo');
    if (logo) logo.src = 'assets/images/logo-trim.png';

    // סימון הלשונית הפעילה - header.js לא מכיר את שמות דפי ההדגמה
    var nav = document.body.dataset.nav;
    var active = nav === 'prayers' ? document.getElementById('prayersDropdown')
        : document.querySelector('.nav-item > a[href="' + nav + '"]').parentNode;
    if (active) active.classList.add('active');

    // קישורים לדפים שיש להם הדגמה מובילים אליה
    var DEMO = ['yemothachol.html', 'shabbat.html', 'news.html', 'personal.html'];
    document.querySelectorAll('a[href]').forEach(function (a) {
        var href = a.getAttribute('href');
        if (href === 'index.html') a.setAttribute('href', 'home-demo.html');
        else if (DEMO.indexOf(href) >= 0) a.setAttribute('href', href.replace('.html', '-demo.html'));
    });
})();
