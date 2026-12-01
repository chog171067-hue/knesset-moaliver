// אימות חתימת HMAC-SHA256 של נדרים פלוס (תיעוד ה-API: "חתימת HMAC על עדכוני Webhook").
// משותף ל-Webhook של המוסד (nedarim-webhook.js) ול-CallBack של האייפרם (library-nedarim-callback.js).
const crypto = require('crypto');

function header(event, name) {
  const headers = event.headers || {};
  return headers[name] || headers[name.toLowerCase()] || '';
}

// הגוף הגולמי בדיוק כפי שהתקבל - החתימה מחושבת עליו
function rawBodyOf(event) {
  return event.isBase64Encoded ? Buffer.from(event.body || '', 'base64').toString('utf8') : (event.body || '');
}

function hasSignatureHeaders(event) {
  return !!(header(event, 'x-nedarim-timestamp') || header(event, 'x-nedarim-signature'));
}

function verifySignature(event, rawBody, secret) {
  const ts = String(header(event, 'x-nedarim-timestamp'));
  const sig = String(header(event, 'x-nedarim-signature')).replace(/^v1=/, '');
  if (!ts || !sig) return { ok: false, reason: 'חסרה חתימה' };
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return { ok: false, reason: 'חותמת זמן מחוץ לחלון של 5 דקות' };
  const expected = crypto.createHmac('sha256', secret).update(ts + '.' + rawBody).digest('hex');
  const ok = expected.length === sig.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig));
  return ok ? { ok: true } : { ok: false, reason: 'חתימה לא תואמת' };
}

module.exports = { header, rawBodyOf, hasSignatureHeaders, verifySignature };
