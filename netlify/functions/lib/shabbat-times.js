// זמני שבת וחג לנעילת עמדת הקיוסק - מ-Hebcal (לוח זמנים יהודי, לפי מיקום).
// הנעילה: מהדלקת נרות (X דקות לפני השקיעה, לפי ההגדרות) ועד צאת השבת / החג (צאת הכוכבים -
// "Havdalah" של Hebcal, 8.5° מתחת לאופק). ימים טובים לפי לוח ארץ ישראל (יום אחד, ראש השנה
// שני ימים); חול המועד לא ננעל.

const DEFAULT_GEONAME_ID = 295514; // בני ברק

// שם החג (Hebcal) ← התמונה בעמדה
function holidayImage(title) {
  const t = String(title || '');
  if (/^Rosh Hashana/.test(t)) return 'roshhashana';
  if (/^Yom Kippur/.test(t)) return 'yomkippur';
  if (/^Shmini Atzeret|^Simchat Torah/.test(t)) return 'simchattorah';
  if (/^Sukkot/.test(t)) return 'sukkot';
  if (/^Pesach/.test(t)) return 'pesach';
  if (/^Shavuot/.test(t)) return 'shavuot';
  return null;
}

function isoDate(d) {
  return d.toISOString().slice(0, 10);
}

async function fetchHebcal({ geonameId, candleMinutes, start, end }) {
  const params = new URLSearchParams({
    v: '1', cfg: 'json', maj: 'on', min: 'off', mod: 'off', nx: 'off', ss: 'off', mf: 'off',
    c: 'on', i: 'on', geo: 'geoname', geonameid: String(geonameId),
    b: String(candleMinutes), M: 'on', start, end
  });
  const res = await fetch(`https://www.hebcal.com/hebcal?${params}`);
  if (!res.ok) throw new Error(`Hebcal ${res.status}`);
  const json = await res.json();
  return Array.isArray(json.items) ? json.items : [];
}

// רשימת זמני נעילה: [{ start, end, kind: 'shabbat' | 'yomtov', image, greeting }]
function buildWindows(items) {
  const sorted = items
    .filter(i => i.category === 'candles' || i.category === 'havdalah' || (i.category === 'holiday' && i.yomtov))
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const windows = [];
  let open = null;
  for (const item of sorted) {
    if (item.category === 'candles' && !open) {
      open = { start: item.date, holidays: [] };
    } else if (item.category === 'holiday' && open) {
      open.holidays.push(item.title);
    } else if (item.category === 'havdalah' && open) {
      const image = open.holidays.map(holidayImage).find(Boolean);
      const yomtov = open.holidays.length > 0;
      windows.push({
        start: new Date(open.start).toISOString(),
        end: new Date(item.date).toISOString(),
        kind: yomtov ? 'yomtov' : 'shabbat',
        image: image || 'shabbat',
        greeting: yomtov ? 'חג שמח' : 'שבת שלום'
      });
      open = null;
    }
  }
  return windows;
}

// זמני הנעילה מאתמול ועד 3 שבועות קדימה
async function getLockWindows({ geonameId = DEFAULT_GEONAME_ID, candleMinutes = 20, now = new Date() } = {}) {
  const start = isoDate(new Date(now.getTime() - 2 * 24 * 3600 * 1000));
  const end = isoDate(new Date(now.getTime() + 21 * 24 * 3600 * 1000));
  const items = await fetchHebcal({ geonameId, candleMinutes, start, end });
  return buildWindows(items).filter(w => Date.parse(w.end) > now.getTime());
}

module.exports = { DEFAULT_GEONAME_ID, buildWindows, getLockWindows, holidayImage };
