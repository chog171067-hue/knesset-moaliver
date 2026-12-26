// בלי פרמטר: רשת ריבועים, ריבוע לכל אירוע (תמונת שער + כותרת).
// עם ?id=<מזהה>: דף האירוע המלא. האירועים מנוהלים בטאב "מהנעשה ונשמע"
// ב-admin.html. תמונות מועלות לאתר עצמו (/news-images/<id>), וסרטונים
// מוצגים מגוגל דרייב - ראו news-store.js.
function imageUrl(item, size) {
    if (item.imageId) return `/news-images/${item.imageId}`;
    // תמונות מדרייב מאירועים ישנים, לפני המעבר להעלאה לאתר
    return `https://drive.google.com/thumbnail?id=${encodeURIComponent(item.fileId)}&sz=w${size}`;
}
// רשת ביטחון: אם הכתובת /news-images/<id> לא נטענת, מנסים פעם אחת את הכתובת
// הישירה של הפונקציה שמגישה את התמונות
function imageFallback(img) {
    const m = img.src.match(/\/news-images\/([a-f0-9]+)/);
    img.onerror = null;
    if (m) img.src = `/.netlify/functions/news-image?id=${m[1]}`;
}
document.addEventListener('error', e => {
    if (e.target.tagName === 'IMG' && e.target.onerror === null && /\/news-images\//.test(e.target.src)) {
        e.target.onerror = () => {};
        imageFallback(e.target);
    }
}, true);

function driveVideoUrl(fileId) {
    return `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview`;
}

function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// מספר באותיות עבריות (1-999), למשל 15 → ט"ו, 787 → תשפ"ז
function hebrewNumeral(n) {
    const units = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
    const tens = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'];
    let s = '';
    let h = Math.floor(n / 100);
    while (h > 0) { const take = Math.min(h, 4); s += ['', 'ק', 'ר', 'ש', 'ת'][take]; h -= take; }
    const rest = n % 100;
    if (rest === 15) s += 'טו';
    else if (rest === 16) s += 'טז';
    else s += tens[Math.floor(rest / 10)] + units[rest % 10];
    return s.length === 1 ? s + "'" : s.slice(0, -1) + '"' + s.slice(-1);
}

function formatEventDate(iso, hebrewOnly) {
    const [y, m, d] = iso.split('-').map(Number);
    const date = new Date(Date.UTC(y, m - 1, d, 12));
    const parts = {};
    new Intl.DateTimeFormat('he-IL-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
        .formatToParts(date).forEach(p => { parts[p.type] = p.value; });
    const hebrew = `${hebrewNumeral(Number(parts.day))} ב${parts.month} ${hebrewNumeral(Number(parts.year) % 1000)}`;
    if (hebrewOnly) return hebrew;
    const greg = date.toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' });
    return `${hebrew} · ${greg}`;
}

function showContent(html) {
    document.getElementById('newsMain').innerHTML = html;
    window.scrollTo(0, 0);
}

function renderGrid(events) {
    const tiles = events.map(e => {
        const cover = (e.media || []).find(m => m.type === 'image');
        const hasVideo = (e.media || []).some(m => m.type === 'video');
        const coverHtml = cover
            ? `<img src="${imageUrl(cover, 600)}" alt="" loading="lazy">`
            : `<span>${hasVideo ? 'סרטון' : ''}</span>`;
        return `
            <a class="event-tile" href="news-demo.html?id=${encodeURIComponent(e.id)}">
                <div class="event-tile-cover">${coverHtml}</div>
                <div class="event-tile-body">
                    <div class="event-tile-date">${escapeHtml(formatEventDate(e.date, true))}</div>
                    <div class="event-tile-title">${escapeHtml(e.title)}</div>
                </div>
            </a>
        `;
    }).join('');
    document.title = 'מהנעשה ונשמע - בית כנסת מוהליבר';
    showContent(`<div class="events-grid">${tiles}</div>`);
}

function renderEvent(e) {
    const media = e.media || [];
    const videos = media.filter(m => m.type === 'video');
    const images = media.filter(m => m.type === 'image');
    lbGallery = images.map(img => imageUrl(img, 2000));

    const videosHtml = videos.length ? `<div class="event-videos">${videos.map(v =>
        `<iframe class="event-video" src="${driveVideoUrl(v.fileId)}" allow="autoplay; fullscreen" allowfullscreen loading="lazy" title="סרטון"></iframe>`
    ).join('')}</div>` : '';

    const imagesHtml = images.length ? `<div class="event-gallery">${images.map((img, i) =>
        `<button type="button" onclick="openLightbox(${i})" aria-label="הגדלת תמונה"><img src="${imageUrl(img, 600)}" alt="" loading="lazy"></button>`
    ).join('')}</div>` : '';

    document.title = `${e.title} - מהנעשה ונשמע`;
    document.getElementById('newsTitle').textContent = e.title;
    document.getElementById('newsSub').textContent = formatEventDate(e.date);
    document.getElementById('newsBack').hidden = false;
    showContent(`
        <article class="event-card">
            ${e.description ? `<p class="event-desc">${escapeHtml(e.description)}</p>` : ''}
            ${videosHtml}
            ${imagesHtml}
        </article>
    `);
}

async function loadNews() {
    const text = document.getElementById('newsPlaceholderText');
    const id = new URLSearchParams(location.search).get('id');
    try {
        const response = await fetch('/.netlify/functions/get-news');
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.error);

        if (id) {
            const e = result.events.find(x => x.id === id);
            if (e) return renderEvent(e);
            text.innerHTML = 'האירוע לא נמצא. <a href="news-demo.html">לכל האירועים</a>';
            return;
        }
        if (!result.events.length) {
            text.textContent = 'כרגע הדף ריק. עובדים על תוכן איכותי בשבילכם.';
            return;
        }
        renderGrid(result.events);
    } catch (err) {
        text.textContent = 'לא הצלחנו לטעון את האירועים. נסו לרענן את הדף.';
    }
}

// --- תצוגת תמונה במסך מלא ---
let lbGallery = [], lbIndex = 0;

function openLightbox(idx) {
    lbIndex = idx;
    showLightboxImage();
    document.getElementById('lightbox').classList.add('open');
}
function showLightboxImage() {
    const lbImg = document.getElementById('lightboxImg');
    lbImg.onerror = null;
    lbImg.src = lbGallery[lbIndex];
    const many = lbGallery.length > 1;
    document.querySelector('.lb-prev').style.display = many ? '' : 'none';
    document.querySelector('.lb-next').style.display = many ? '' : 'none';
    document.getElementById('lightboxCounter').textContent = many ? `${lbIndex + 1} / ${lbGallery.length}` : '';
}
function stepLightbox(dir) {
    lbIndex = (lbIndex + dir + lbGallery.length) % lbGallery.length;
    showLightboxImage();
}
function closeLightbox() {
    document.getElementById('lightbox').classList.remove('open');
    document.getElementById('lightboxImg').src = '';
}
document.addEventListener('keydown', e => {
    if (!document.getElementById('lightbox').classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') stepLightbox(1);
    if (e.key === 'ArrowRight') stepLightbox(-1);
});

loadNews();
