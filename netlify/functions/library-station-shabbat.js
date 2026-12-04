// עמדת הקיוסק - זמני נעילת שבת וחג (ראו lib/shabbat-times.js). העמדה שומרת אותם אצלה, כך
// שהנעילה עובדת גם בלי אינטרנט.
// תשובה: { success, enabled, windows: [{ start, end, kind, image, greeting }] }
const { requireStation } = require('./lib/station-auth');
const { getConfig, getShabbatLockWindows } = require('./lib/kiosk-store');
const { getLockWindows, DEFAULT_GEONAME_ID } = require('./lib/shabbat-times');

exports.handler = async function (event) {
  const headers = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
  const reply = (statusCode, obj) => ({ statusCode, headers, body: JSON.stringify(obj) });

  const auth = requireStation(event);
  if (!auth.authorized) return reply(auth.statusCode, { success: false, error: auth.error });

  try {
    const config = await getConfig(event);
    if (config.shabbatLockEnabled === false) return reply(200, { success: true, enabled: false, windows: [] });
    const windows = await getShabbatLockWindows(event, {
      geonameId: Number(config.shabbatGeonameId) || DEFAULT_GEONAME_ID,
      candleMinutes: Number.isInteger(Number(config.shabbatCandleMinutes)) ? Number(config.shabbatCandleMinutes) : 20
    }, getLockWindows);
    return reply(200, { success: true, enabled: true, windows });
  } catch (error) {
    return reply(500, { success: false, error: 'לא ניתן לטעון את זמני השבת כרגע' });
  }
};
