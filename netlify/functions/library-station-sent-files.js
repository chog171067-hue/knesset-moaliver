// עמדת הקיוסק - קבצים שהגבאי שלח להדפסה למשתמש המחובר (ראו library-admin-sent-files).
//
// { action: 'list', userId }                 ← { success, files }
// { action: 'download', userId, id }         ← { success, fileName, contentBase64 }
// { action: 'free-print', userId, id, pages } ← { success } - הדפסה בחינם (פעם אחת), נרשמת בהיסטוריה
// { action: 'printed', userId, id }          ← { success } - סימון "הודפס" אחרי הדפסה בתשלום
// { action: 'notified', userId, ids }        ← { success } - ההודעה "נשלח אליך" הוצגה (לא תוצג שוב)
const { requireStation } = require('./lib/station-auth');
const {
  getUserById, listSentFilesForUser, getSentFileContent, useFreeSentFilePrint, markSentFilePrinted, markSentFilesNotified
} = require('./lib/kiosk-store');

exports.handler = async function (event) {
  const headers = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
  const reply = (statusCode, obj) => ({ statusCode, headers, body: JSON.stringify(obj) });

  if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: 'Method Not Allowed' };
  const auth = requireStation(event);
  if (!auth.authorized) return reply(auth.statusCode, { success: false, error: auth.error });

  try {
    const { action, userId, id, ids, pages } = JSON.parse(event.body || '{}');
    if (!userId) throw new Error('חסר מזהה משתמש');
    const user = await getUserById(event, userId);
    if (!user || user.isActive === false) throw new Error('משתמש לא נמצא');

    if (action === 'list') return reply(200, { success: true, files: await listSentFilesForUser(event, userId) });
    if (action === 'notified') {
      await markSentFilesNotified(event, { userId, ids });
      return reply(200, { success: true });
    }
    if (!id) throw new Error('חסר מזהה קובץ');
    if (action === 'download') return reply(200, { success: true, ...(await getSentFileContent(event, userId, String(id))) });
    if (action === 'free-print') {
      await useFreeSentFilePrint(event, { userId, id: String(id), pages });
      return reply(200, { success: true });
    }
    if (action === 'printed') {
      await markSentFilePrinted(event, { userId, id: String(id) });
      return reply(200, { success: true });
    }
    throw new Error('פעולה לא מוכרת');
  } catch (error) {
    return reply(400, { success: false, error: error.message });
  }
};
