// עמדת הקיוסק (אפליקציית Windows) - מסך הנעילה שולח לכאן שם משתמש+סיסמה כדי
// להתחבר. אין כאן מושג "session token" נפרד: מרגע ההתחברות העמדה עצמה מחזיקה
// את ה-userId בזיכרון (עד לניתוק/כיבוי), ושולחת אותו יחד עם מפתח העמדה
// (x-station-key) בכל בקשה הבאה - מפתח העמדה הוא גבול ההרשאה מול האינטרנט,
// לא טוקן session נפרד, כי ממילא רק העמדה הפיזית מכירה אותו.
const { requireStation } = require('./lib/station-auth');
const { authenticateKioskUser, toPublicUser, applyWaitingCreditsOnLogin } = require('./lib/kiosk-store');

exports.handler = async function (event) {
  const headers = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: 'Method Not Allowed' };
  }

  const auth = requireStation(event);
  if (!auth.authorized) {
    return { statusCode: auth.statusCode, headers, body: JSON.stringify({ success: false, error: auth.error }) };
  }

  try {
    const { username, password } = JSON.parse(event.body || '{}');
    if (!username || !password) {
      return { statusCode: 400, headers, body: JSON.stringify({ success: false, error: 'חובה להזין שם משתמש וסיסמה' }) };
    }

    // הודעת שגיאה זהה לשם משתמש לא קיים ולסיסמה שגויה בכוונה - כדי לא לחשוף
    // לתוקף פוטנציאלי אילו שמות משתמש קיימים בכלל במערכת.
    const genericError = { statusCode: 401, headers, body: JSON.stringify({ success: false, error: 'שם משתמש או סיסמה שגויים' }) };

    const auth = await authenticateKioskUser(event, { username, password });
    if (auth.locked) {
      // החשבון נעול זמנית אחרי ניסיונות שגויים - העמדה מציגה את ההודעה כמו שהיא
      return { statusCode: 429, headers, body: JSON.stringify({ success: false, locked: true, minutesLeft: auth.minutesLeft, error: auth.message }) };
    }
    if (!auth.ok) {
      return genericError;
    }
    const user = auth.user;

    if (!user.isActive) {
      return { statusCode: 403, headers, body: JSON.stringify({ success: false, error: 'החשבון מושבת - יש לפנות לגבאים' }) };
    }

    // כניסה עם סיסמה זמנית (משחזור בטלפון): לא מחזירים את פרטי המשתמש, כך שהעמדה
    // לא יכולה לפתוח את הקיוסק. היא חייבת קודם לקבוע סיסמה חדשה דרך
    // library-station-change-password, ורק התשובה משם מחזירה את המשתמש.
    if (auth.viaTemp) {
      return { statusCode: 200, headers, body: JSON.stringify({ success: true, mustChangePassword: true }) };
    }

    // תשלום מנדרים פלוס שמחכה לת"ז הזו (למשל טעינה בפתיחת החשבון שנכשלה) - נטען עכשיו.
    // תקלה כאן לא חוסמת את הכניסה; התשלום נשאר "ממתין" לניסיון הבא / שיוך ידני.
    let current = user;
    try {
      const updated = await applyWaitingCreditsOnLogin(event, user);
      if (updated) current = updated;
    } catch (e) {
      console.error('[station-login] טעינת תשלומים ממתינים נכשלה:', e.message);
    }

    return { statusCode: 200, headers, body: JSON.stringify({ success: true, user: toPublicUser(current) }) };
  } catch (error) {
    return { statusCode: 500, headers, body: JSON.stringify({ success: false, error: 'שגיאת שרת: ' + error.message }) };
  }
};
