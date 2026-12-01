// דף ניהול - קיוסק ספרייה: "תשלומים לטיפול ידני" - הודעות תשלום מנדרים פלוס שלא נטענו ליתרה
// (לא תאמו לעסקה, או שהטעינה נכשלה אחרי חיוב). הגבאי בודק בנדרים פלוס, טוען ידנית אם צריך
// ("הטענת יתרה" בטבלת המשתמשים), ומסמן "טופל".
// GET - הרשימה. POST { id, note } - סימון "טופל".
const { requireAdmin } = require('./lib/admin-auth');
const { listOrphanTopups, markOrphanHandled } = require('./lib/kiosk-store');

exports.handler = async function (event, context) {
  const headers = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };

  const auth = requireAdmin(context);
  if (!auth.authorized) {
    return { statusCode: auth.statusCode, headers, body: JSON.stringify({ success: false, error: auth.error }) };
  }

  try {
    if (event.httpMethod === 'GET') {
      const orphans = (await listOrphanTopups(event)).slice(0, 500);
      return { statusCode: 200, headers, body: JSON.stringify({ success: true, orphans }) };
    }
    if (event.httpMethod === 'POST') {
      const { id, note } = JSON.parse(event.body || '{}');
      if (!id) throw new Error('חסר מזהה רשומה');
      const performedBy = (context.clientContext && context.clientContext.user && context.clientContext.user.email) || '';
      const handled = await markOrphanHandled(event, { id, note, performedBy });
      return { statusCode: 200, headers, body: JSON.stringify({ success: true, handled }) };
    }
    return { statusCode: 405, headers, body: 'Method Not Allowed' };
  } catch (error) {
    return { statusCode: 400, headers, body: JSON.stringify({ success: false, error: error.message }) };
  }
};
