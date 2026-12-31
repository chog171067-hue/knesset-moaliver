// עמדת הקיוסק - בדיקה תקופתית בזמן חיבור: האם הגבאי ביקש לנתק את המשתמש, או שהחשבון הושבת.
// POST { userId } ← { success, isActive, forceLogoutSeq, message }
// העמדה שומרת את forceLogoutSeq מהבדיקה הראשונה אחרי הכניסה, ומנתקת כשהוא עולה.
const { requireStation } = require('./lib/station-auth');
const { getSessionStatus, recordStationPresence } = require('./lib/kiosk-store');

exports.handler = async function (event) {
  const headers = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: 'Method Not Allowed' };

  const auth = requireStation(event);
  if (!auth.authorized) {
    return { statusCode: auth.statusCode, headers, body: JSON.stringify({ success: false, error: auth.error }) };
  }

  try {
    const { userId } = JSON.parse(event.body || '{}');
    if (!userId) throw new Error('חסר מזהה משתמש');
    const status = await getSessionStatus(event, String(userId));
    if (status.exists && status.isActive) {
      // לתצוגת "מי מחובר עכשיו" בדף הניהול - תקלה כאן לא פוגעת בבדיקה עצמה
      try { await recordStationPresence(event, String(userId)); } catch (err) { console.error('station presence:', err.message); }
    }
    return {
      statusCode: 200, headers,
      body: JSON.stringify({ success: true, isActive: status.exists && status.isActive, forceLogoutSeq: status.forceLogoutSeq, message: status.message })
    };
  } catch (error) {
    return { statusCode: 400, headers, body: JSON.stringify({ success: false, error: error.message }) };
  }
};
