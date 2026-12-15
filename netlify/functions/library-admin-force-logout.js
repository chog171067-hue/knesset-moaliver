// דף הניהול - "ניתוק מהעמדה": מנתק מרחוק משתמש שמחובר עכשיו לעמדה (תוך חצי דקה לכל היותר).
// POST { userId, message? } ← { success }
const { requireAdmin } = require('./lib/admin-auth');
const { requestForceLogout } = require('./lib/kiosk-store');

exports.handler = async function (event, context) {
  const headers = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: 'Method Not Allowed' };

  const auth = requireAdmin(context);
  if (!auth.authorized) {
    return { statusCode: auth.statusCode, headers, body: JSON.stringify({ success: false, error: auth.error }) };
  }

  try {
    const { userId, message } = JSON.parse(event.body || '{}');
    if (!userId) throw new Error('חסר מזהה משתמש');
    await requestForceLogout(event, { userId: String(userId), message });
    return { statusCode: 200, headers, body: JSON.stringify({ success: true }) };
  } catch (error) {
    return { statusCode: 400, headers, body: JSON.stringify({ success: false, error: error.message }) };
  }
};
