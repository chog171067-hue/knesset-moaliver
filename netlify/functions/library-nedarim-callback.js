// CallBack שרתי-לשרתי מנדרים פלוס בסיום עסקת הטענת כסף בקיוסק (אייפרם, עסקה שהוקמה בשרת) -
// זהו מקור האמת היחיד לכך שהתשלום אכן בוצע (ראו lib/kiosk-store.js לזרימה המלאה).
//
// לפי תיעוד נדרים פלוס ("אימות תשלום ואבטחה"), זיכוי רק כשהכול תואם:
// 1. ההודעה הגיעה מכתובת IP של נדרים פלוס, ואם יש בה חתימת HMAC - החתימה תקינה.
// 2. Status = OK. ה-CallBack נשלח על כל ניסיון, גם שנכשל ("OK = חיוב, כל דבר אחר = לא חויב").
// 3. האסימון (Param1) מוכר, ושייך לתשלום באייפרם.
// 4. מזהה העסקה: לפי התיעוד, TransactionId = המזהה שהשרת שלנו הקים (CreateTransaction). בפועל
//    התקבלו הודעות תשלום אמיתיות שבהן הוא לא תאם - ולכן אי-התאמה נרשמת ביומן בלבד ולא חוסמת
//    זיכוי (האסימון הוא סוד אקראי שנשלח רק לנדרים ולעמדה, ההודעה מכתובת IP של נדרים, והסכום
//    והמוסד נבדקים).
// 5. הסכום תואם לסכום שהתבקש, במוסד שלנו, בשקלים.
// אי-התאמה - בלי זיכוי, ונשמר לטיפול ידני (orphan-topups.json).
const { isFromNedarim } = require('./lib/nedarim-security');
const { rawBodyOf, hasSignatureHeaders, verifySignature } = require('./lib/nedarim-signature');
const { confirmPendingTopup, getPendingTopupEntry, recordOrphanTopup } = require('./lib/kiosk-store');

// ליומן הפונקציה - רק שדות לזיהוי העסקה, בלי פרטים אישיים של המשלם
function summary(data) {
  const pick = ['Status', 'Message', 'ErrorCode', 'BackMessage', 'Param1', 'TransactionId', 'ID', 'Amount', 'Currency', 'MosadNumber', 'MasofId'];
  const out = {};
  for (const k of pick) if (data[k] !== undefined && data[k] !== '') out[k] = data[k];
  out.hasConfirmation = !!String(data.Confirmation || '').trim();
  return JSON.stringify(out);
}

function sameAmount(a, b) {
  const x = Number(a), y = Number(b);
  return Number.isFinite(x) && Number.isFinite(y) && Math.abs(x - y) < 0.005;
}

// מחזיר סיבת דחייה, או null כשהכול תואם
function mismatchReason(data, entry) {
  if (!entry) return 'אסימון תשלום לא מוכר';
  if ((entry.channel || 'iframe') !== 'iframe') return 'האסימון אינו של תשלום באייפרם';
  if (!sameAmount(data.Amount, entry.amount)) return `הסכום (${data.Amount}) אינו תואם לסכום שהתבקש (${entry.amount})`;
  const mosad = String(process.env.LIBRARY_NEDARIM_MOSAD || '').trim();
  const reportedMosad = String(data.MosadNumber || '').trim();
  if (reportedMosad && mosad && reportedMosad !== mosad) return `מספר המוסד (${reportedMosad}) אינו המוסד שלנו`;
  const currency = String(data.Currency || '1').trim();
  if (currency !== '1' && currency.toUpperCase() !== 'ILS') return 'מטבע שאינו שקל';
  return null;
}

async function saveOrphan(event, reason, data) {
  try {
    await recordOrphanTopup(event, {
      reason,
      token: data.Param1 || data.Param2 || null,
      amount: data.Amount || null,
      nedarimTransactionId: data.ID || data.TransactionId || null,
      nedarimCreateId: data.TransactionId || null,
      confirmation: data.Confirmation || null,
      clientName: data.ClientName || null,
      zeout: data.Zeout || null,
      phone: data.Phone || null,
      raw: data
    });
  } catch (recordError) {
    console.error('[library-nedarim-callback] גם שמירת התשלום לטיפול ידני נכשלה:', recordError.message);
  }
}

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const { sourceIp, verified } = isFromNedarim(event);
  if (!verified) {
    console.warn(`[library-nedarim-callback] התקבלה קריאה מכתובת IP לא מוכרת: ${sourceIp}`);
    return { statusCode: 200, body: 'ignored' };
  }

  const rawBody = rawBodyOf(event);
  let data;
  try {
    data = JSON.parse(rawBody || '{}');
  } catch (e) {
    console.error('[library-nedarim-callback] גוף לא תקין');
    return { statusCode: 200, body: 'bad json' };
  }
  console.log('[library-nedarim-callback] התקבל:', summary(data));

  // חתימה: אם ההודעה חתומה - החתימה חייבת להיות תקינה. אם לא חתומה - נרשמת אזהרה, וממשיכים
  // לפי שאר הבדיקות (עוד לא אומת שנדרים חותמים גם את ה-CallBack של עסקה בודדת).
  const secret = process.env.NEDARIM_WEBHOOK_SECRET;
  if (hasSignatureHeaders(event)) {
    const check = secret ? verifySignature(event, rawBody, secret) : { ok: true };
    if (!check.ok) {
      console.warn(`[library-nedarim-callback] חתימה לא תקינה: ${check.reason}`);
      if (String(data.Status || '') === 'OK') await saveOrphan(event, 'CallBack: חתימה לא תקינה - לא זוכה', data);
      return { statusCode: 200, body: 'ignored: bad signature' };
    }
  } else {
    console.warn('[library-nedarim-callback] אזהרה: ההודעה הגיעה בלי חתימת HMAC');
  }

  // ניסיון שנכשל (כרטיס שסורב, קאפצ'ה, שדה חסר...) - לא תשלום, ולא לטיפול ידני
  if (String(data.Status || '') !== 'OK') {
    return { statusCode: 200, body: 'ignored: not a successful payment' };
  }

  const token = String(data.Param1 || data.Param2 || '').trim();
  if (!token) {
    console.error('[library-nedarim-callback] קאלבק ללא Param1/Param2 - לא ניתן לשייך לחשבון');
    await saveOrphan(event, 'CallBack: תשלום ללא אסימון - לא זוכה', data);
    return { statusCode: 200, body: 'ignored: no token' };
  }

  try {
    const entry = await getPendingTopupEntry(event, token);
    // מזהה העסקה - לאבחון בלבד (ראו למעלה, סעיף 4)
    if (entry) {
      const created = String(entry.nedarimCreateId || '');
      const ids = [String(data.TransactionId || '').trim(), String(data.ID || '').trim()];
      if (!created || !ids.includes(created)) {
        console.warn(`[library-nedarim-callback] מזהה העסקה לא תאם (זוכה בכל זאת): הוקם=${created || '-'} TransactionId=${ids[0] || '-'} ID=${ids[1] || '-'}`);
      }
    }
    const reason = mismatchReason(data, entry);
    if (reason) {
      console.warn(`[library-nedarim-callback] לא זוכה: ${reason}`);
      await saveOrphan(event, 'CallBack: ' + reason + ' - לא זוכה', data);
      return { statusCode: 200, body: 'ignored: mismatch' };
    }

    const result = await confirmPendingTopup(event, {
      token,
      nedarimAmount: entry.amount,
      // ID = מספר העסקה בהיסטוריה (כפי שמופיע בדוחות נדרים); TransactionId = מזהה ההקמה
      nedarimTransactionId: data.ID || data.TransactionId,
      confirmation: data.Confirmation,
      lastNum: data.LastNum,
      raw: data
    });

    return { statusCode: 200, body: result.duplicate ? 'duplicate' : 'OK' };
  } catch (error) {
    // מחזירים 200 גם בכשל (ולא 500) כי נדרים פלוס לא ינסו לשדר שוב בכל מקרה
    // (תיעוד: "המערכת לא תנסה לשדר יותר מפעם אחת") - תשלום אמיתי שלא זוכה נשמר לטיפול ידני
    console.error('[library-nedarim-callback] שגיאה בעיבוד הקאלבק:', error.message);
    await saveOrphan(event, error.message, data);
    return { statusCode: 200, body: 'error logged' };
  }
};
