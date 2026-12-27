// מבזקים (חדשות ושמחות מהקהילה) - השורה הכהה בדף הבית. מסמך JSON בודד ב-store
// הניהולי; דף הניהול שומר תמיד את כל הרשימה, לפי הסדר שבו היא מוצגת.
const { getAdminStore, getIsraelDateString } = require('./blobs-store');

const STORE_KEY = 'flashes.json';
const KINDS = ['news', 'simcha'];
const MAX_ITEMS = 20;

async function readFlashes(event) {
  const saved = await getAdminStore(event).get(STORE_KEY, { type: 'json' });
  return (saved && saved.items) || [];
}

// מבזק עם תאריך סיום מוצג עד סוף אותו יום (שעון ישראל)
function activeFlashes(items, today) {
  return items.filter(i => !i.until || i.until >= today).map(i => ({ kind: i.kind, text: i.text }));
}

async function listPublicFlashes(event) {
  return activeFlashes(await readFlashes(event), getIsraelDateString());
}

function normalizeFlashes(input) {
  if (!Array.isArray(input)) throw new Error('רשימת המבזקים אינה תקינה');
  if (input.length > MAX_ITEMS) throw new Error(`אפשר לשמור עד ${MAX_ITEMS} מבזקים`);
  return input.map(raw => {
    const text = String((raw && raw.text) || '').replace(/\s+/g, ' ').trim();
    const until = String((raw && raw.until) || '').trim();
    if (!text) throw new Error('יש מבזק בלי טקסט');
    if (text.length > 160) throw new Error('מבזק יכול להכיל עד 160 תווים');
    if (until && !/^\d{4}-\d{2}-\d{2}$/.test(until)) throw new Error('תאריך הסיום אינו תקין');
    return { kind: KINDS.includes(raw.kind) ? raw.kind : 'news', text, until };
  });
}

async function saveFlashes(event, input, savedBy) {
  const items = normalizeFlashes(input);
  await getAdminStore(event).setJSON(STORE_KEY, { items, updatedAt: new Date().toISOString(), updatedBy: savedBy || null });
  return items;
}

module.exports = { readFlashes, listPublicFlashes, saveFlashes, normalizeFlashes, activeFlashes };
