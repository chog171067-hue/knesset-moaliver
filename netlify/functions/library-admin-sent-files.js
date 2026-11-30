// דף הניהול - "שליחת קובץ להדפסה": הגבאי מעלה קובץ PDF / Word ושולח אותו למשתמש אחד או לכמה
// משתמשי קיוסק, בחינם או בתשלום, עם הודעה. הקובץ נשמר 30 יום (ראו createSentFile ב-kiosk-store).
//
// GET  ← { success, files }
// POST { action: 'send', fileName, contentBase64, userIds, free, message } ← { success, file }
// POST { action: 'delete', id } ← { success }
const { requireAdmin } = require('./lib/admin-auth');
const { createSentFile, listSentFilesForAdmin, deleteSentFile } = require('./lib/kiosk-store');

exports.handler = async function (event, context) {
  const headers = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
  const reply = (statusCode, obj) => ({ statusCode, headers, body: JSON.stringify(obj) });

  const auth = requireAdmin(context);
  if (!auth.authorized) return reply(auth.statusCode, { success: false, error: auth.error });

  try {
    if (event.httpMethod === 'GET') {
      return reply(200, { success: true, files: await listSentFilesForAdmin(event) });
    }
    if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: 'Method Not Allowed' };

    const body = JSON.parse(event.body || '{}');
    if (body.action === 'send') {
      const file = await createSentFile(event, {
        fileName: body.fileName, contentBase64: body.contentBase64, userIds: body.userIds,
        free: body.free, message: body.message, createdBy: 'admin'
      });
      return reply(200, { success: true, file: { ...file, recipients: file.recipients.length } });
    }
    if (body.action === 'delete') {
      if (!body.id) throw new Error('חסר מזהה קובץ');
      await deleteSentFile(event, String(body.id));
      return reply(200, { success: true });
    }
    throw new Error('פעולה לא מוכרת');
  } catch (error) {
    return reply(400, { success: false, error: error.message });
  }
};
