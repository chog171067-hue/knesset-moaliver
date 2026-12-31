// דף הניהול - מי מחובר עכשיו לעמדת הקיוסק.
// GET ← { success, current: { userId, username, displayName, since } | null }
const { requireAdmin } = require('./lib/admin-auth');
const { getStationPresence } = require('./lib/kiosk-store');

exports.handler = async function (event, context) {
  const headers = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
  if (event.httpMethod !== 'GET') return { statusCode: 405, headers, body: 'Method Not Allowed' };

  const auth = requireAdmin(context);
  if (!auth.authorized) {
    return { statusCode: auth.statusCode, headers, body: JSON.stringify({ success: false, error: auth.error }) };
  }

  try {
    const current = await getStationPresence(event);
    return { statusCode: 200, headers, body: JSON.stringify({ success: true, current }) };
  } catch (error) {
    return { statusCode: 500, headers, body: JSON.stringify({ success: false, error: 'שגיאת שרת: ' + error.message }) };
  }
};
