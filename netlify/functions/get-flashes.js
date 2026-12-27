// דף הבית - המבזקים שמוצגים כרגע, ללא התחברות. הניהול: admin-flashes.js
const { listPublicFlashes } = require('./lib/flash-store');

exports.handler = async function (event) {
  const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=60' };

  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, headers, body: 'Method Not Allowed' };
  }

  try {
    const items = await listPublicFlashes(event);
    return { statusCode: 200, headers, body: JSON.stringify({ success: true, items }) };
  } catch (error) {
    return { statusCode: 500, headers, body: JSON.stringify({ success: false, error: 'שגיאה בטעינת המבזקים' }) };
  }
};
