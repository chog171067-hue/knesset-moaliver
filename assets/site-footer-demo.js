/* תחתית משותפת לדפי ההדגמה - מקור אמת יחיד, כמו assets/header.js.
   בכל דף: <div id="site-footer"></div> ואחריו טעינת הקובץ הזה. */
document.getElementById('site-footer').outerHTML = `<footer class="footer">
    <div class="wrap footer-grid">
        <div>
            <h2>בית הכנסת המרכזי מוהליבר</h2>
            <p>בראשות הרב אהוד שפירא שליט"א</p>
            <address>הרב מוהליבר 10, בני ברק</address>
            <a class="btn btn-gold" target="_blank" rel="noopener" href="https://waze.com/ul?q=%D7%94%D7%A8%D7%91%20%D7%9E%D7%95%D7%94%D7%9C%D7%99%D7%91%D7%A8%2010%20%D7%91%D7%A0%D7%99%20%D7%91%D7%A8%D7%A7&navigate=yes">ניווט ב-Waze</a>
        </div>
        <nav aria-labelledby="footLinks">
            <h3 id="footLinks">קישורים מהירים</h3>
            <ul>
                <li><a href="yemothachol.html">זמני ימות החול</a></li>
                <li><a href="shabbat.html">זמני שבתות</a></li>
                <li><a href="news.html">מהנעשה ונשמע</a></li>
                <li><a href="personal.html">אזור אישי</a></li>
                <li><button type="button" onclick="openContactModal(event)">צור קשר</button></li>
            </ul>
        </nav>
        <div>
            <h3>איך מגיעים</h3>
            <iframe title="מפת הגעה לבית הכנסת" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=%D7%94%D7%A8%D7%91%20%D7%9E%D7%95%D7%94%D7%9C%D7%99%D7%91%D7%A8%2010%20%D7%91%D7%A0%D7%99%20%D7%91%D7%A8%D7%A7&z=17&output=embed"></iframe>
        </div>
    </div>
    <p class="wrap footer-legal">© תשפ"ז בית הכנסת המרכזי מוהליבר. כל הזכויות שמורות.</p>
</footer>`;
