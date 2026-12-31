# בית הכנסת המרכזי מוהליבר - האתר וקיוסק הספרייה

הקובץ הזה נקרא אוטומטית בתחילת כל שיחה של Claude Code על המאגר. הוא מסכם את המערכת, את דרך
העבודה עם המשתמש ואת הכללים. פירוט עמוק יותר על הקיוסק: `kiosk-app/PROJECT-SUMMARY.md` (נכון ל-PR #82;
מה שנבנה אחריו - בסעיף 4 כאן).

---

## 1. דרך העבודה (חובה)

- **עברית**, הסברים פשוטים, **צעד אחד בכל פעם**. המשתמש (הגבאי) אינו מתכנת.
- כל שינוי: commit לענף הפיתוח של השיחה ← push ← **PR ל-`main`** ← המשתמש כותב **"מזג"** ← ממזגים.
  - PR ומיזוג דרך `gh api` (REST) בלבד:
    - יצירה: `gh api repos/chog171067-hue/knesset-moaliver/pulls -f title=... -f head=<branch> -f base=main -F body=@<file>`
    - מיזוג: `gh api -X PUT repos/chog171067-hue/knesset-moaliver/pulls/<N>/merge -f merge_method=merge`
  - לא ממזגים בלי "מזג". לא דוחפים ישירות ל-`main`.
- אחרי מיזוג:
  - **האתר והשרת** (Netlify) מתעדכנים לבד תוך כ-2 דקות. כל מיזוג = פריסה בתשלום, לכן כדאי לאחד שינויים קטנים.
  - **תוכנת הקיוסק** מתעדכנת רק כשמריצים במחשב העמדה, ב-PowerShell כמנהל (פעם אחת, לא להדביק כמה פעמים):
    `powershell -ExecutionPolicy Bypass -File C:\KioskSource\kiosk-app\setup\Update-Kiosk.ps1`
    ואז "חזרה לקיוסק".
  - לתקלות בקיוסק מבקשים מהמשתמש את היומן, למשל:
    `Select-String -Path C:\KioskApp\kiosk-app.log -Pattern "<מילת מפתח>" -Encoding UTF8 | Select-Object -Last 20`
- בסוף כל שינוי: לכתוב למשתמש מה השתנה, מה **לא** נבדק, ומה בדיוק לבדוק בעמדה/באתר.

## 2. כללי בטיחות

- **המאגר ציבורי.** אסור להכניס אליו: שמות, ת"ז, טלפונים, מיילים, קבצי נתונים של משתמשים, סיסמאות, מפתחות API.
  סודות נמצאים רק במשתני הסביבה של Netlify.
- לא לשלוח פרטים אישיים של המשתמש או של המתפללים לשירותים חיצוניים.
- כסף (נדרים פלוס, הוראות קבע, יתרות): כל שינוי בזהירות, עם הגבלות בצד השרת. לא לסמוך על הקיוסק.

## 3. מבנה המאגר

### האתר (moaliver.org.il, Netlify)
- דפים סטטיים בשורש: `index.html` (דף הבית), `shabbat.html`, `yemothachol.html`, `news.html`,
  `chanuka.html`, `asara-betevet.html`, `personal.html` (אזור אישי לחברי הקהילה).
- `admin.html` - **דף הניהול** לכל המערכת (אתר + קיוסק). כניסה עם הרשאת מנהל (`lib/admin-auth.js`).
- `netlify/functions/` - השרת (Netlify Functions). הנתונים ב-**Netlify Blobs** (`lib/blobs-store.js`).
  - אתר וקהילה: `admin-*.js`, `get-*.js`, `lib/community.js` (זכאות), `lib/prayer-config-store.js`
    (זמני תפילות), `lib/news-store.js`, `lib/flash-store.js` (מבזקים).
  - נדרים פלוס: `lib/nedarim*.js`, `nedarim-callback.js`, `nedarim-webhook.js`.
- `donation-app/` - אפליקציית מסך תרומות (control / display).
- `README.md` - מדריך האזור האישי ורשימת הזכאים.

### קיוסק הספרייה
- **צד שרת**: `netlify/functions/library-*.js`.
  - `library-station-*` - קריאות מהעמדה, מאומתות בכותרת `x-station-key` (`lib/station-auth.js`).
  - `library-admin-*` - מדף הניהול.
  - `lib/kiosk-store.js` - משתמשים, יתרות, עסקאות, הגדרות. `DEFAULT_CONFIG` + `updateConfig`. כתיבה עם `writeWithRetry` (ETag).
  - `lib/library-nedarim.js`, `library-nedarim-callback.js` - טעינת יתרה בנדרים פלוס.
  - `lib/shabbat-times.js` - זמני שבת וחג מ-Hebcal (בני ברק).
- **תוכנת העמדה**: `kiosk-app/src/KioskApp` - WPF, .NET 8, TFM `net8.0-windows10.0.19041.0`.
  - בנייה בלינוקס: `cd kiosk-app/src/KioskApp && dotnet build -c Release -p:EnableWindowsTargeting=true`
    (דרוש ה-SDK של Microsoft, לא של Ubuntu; סקריפט ההתקנה של הסביבה מתקין אותו).
  - `App.xaml.cs` - כניסה/ניתוק, ניתוק אחרי חוסר פעילות, בדיקת ניתוק מרחוק, נעילת שבת.
  - `KioskApp.Core/Models/KioskModels.cs` - `KioskConfig` (ההגדרות מהשרת).
  - `Views/` - המסכים: `LoginWindow`, `AppPickerWindow` (בחירת תוכנה), `OverlayWindow` (הלשונית הצפה),
    `TextEditorWindow`, `KolHalashonWindow`, `NedarimPageWindow`/`TopupWindow` (תשלום), `KioskMessageDialog` ועוד.
  - `Services/` - `PrintMonitorService` (חיוב הדפסות), `UsageBillingService` (תעריף לפי שעות),
    `WindowGuard`, `AppStateReset` (תמונות נקיות של תוכנות), `ShabbatLock`, `PdfPrinter`, `WordConverter`,
    `FileDialogAssistant` (שמירה לדיסק-און-קי).
  - `kiosk-app/setup/` - סקריפטים למחשב העמדה: `Update-Kiosk.ps1`, `Setup-KioskUser.ps1`,
    `Save-AppSnapshot.ps1`, `Save-Otzaria-Snapshot.cmd`.
  - `kiosk-app/docs/מדריך-לשימוש-בעמדה.pdf` - מדריך למשתמשים.

## 4. מה נבנה בקיוסק אחרי PROJECT-SUMMARY (PR #93 ואילך)

- חיוב מהוראת קבע (תקרה 20 ₪ לחיוב, 100 ₪ ליום), הרשמה דרך הוראת קבע; חבר קהילה = לפחות 12 תשלומים.
- עורך טקסט: ניקוי עם אישור בתוך העורך, נשאר מעל מסך הבחירה, הלשונית מעליו, X ושעון.
- הדפסה מ-USB (PDF ו-Word), תצוגה מקדימה ובחירת עמודים.
- עריכת פרטי חשבון בעמדה (שם, טלפון, סיסמה; ת"ז לא).
- ניתוק אחרי חוסר פעילות עם טבעת אדומה (`idleLogoutMinutes`, `idleWarningSeconds`).
- שליחת קבצים מדף הניהול למשתמשים ("נשלחו אליי"), הדפסה חינם פעם אחת.
- תעריף לפי שעות (16:00-00:00, 0.05 ₪ לדקה; חברי קהילה חינם).
- נעילת שבת וחג (Hebcal, 20 דק' לפני השקיעה, תמונות ב-`Assets/holidays`).
- ניתוק מרחוק מדף הניהול.
- "מי מחובר עכשיו לעמדה" בראש טאב הקיוסק בדף הניהול: נרשם בשרת מתוך בדיקת הניתוק מרחוק (כל 30 שניות), נעלם עד כ-80 שניות אחרי ניתוק.
- **קול הלשון** (`Views/KolHalashonWindow.cs`, `Views/DownloadsPanel.cs`, הגדרה `kolHalashonEnabled`):
  - חלון נעול: רק www.kolhalashon.com והחנות shop.kolhalashon.com; בלי השמעה (חסימת בקשות Media); הורדה ל-USB בלבד.
  - חשבון בית הכנסת מחובר: משתמש "מורשה יציאה" מתחבר במצב ניהול; בסגירה נשמר "עותק נקי"
    (`LocalAppData\KioskApp\KolHalashonClean`) שממנו כל פתיחה מתחילה.
  - **האזור האישי של החשבון חסום** למשתמש רגיל (האתר עובר בין דפים ב-pushState - יש חסימה בסקריפט ובקיוסק).
    כל שינוי בחלון הזה - לבדוק שהחסימה נשארת.
  - "מצב העמדה" של האתר (AndroidPublicKiosk) לא מופעל בלי אישור מקול הלשון.
  - חלונות הורדה צפים עם התקדמות, השהיה, המשך וביטול; אין ניתוק בזמן הורדה פעילה.

## 5. משימות פתוחות

- בחירת מספר עותקים בהדפסה (עורך, USB, ובהמשך גם תוכנות).
- "פתיחה מ-USB" בעורך הטקסט.
- לוודא בעמדה: ניתוק מרחוק, כפתור "שמירת אוצריא לקיוסק", נעילת שבת.
- אופציונלי: טעינה מחדש של ההגדרות במסך הכניסה מדי פעם.

**לעדכן את הקובץ הזה** כשמוסיפים תכונה גדולה או כשמשימה נסגרת.
