using System;
using System.Collections.Generic;

namespace KioskApp.Core.Models
{
    // כל המחלקות כאן משקפות בדיוק את צורת ה-JSON שמחזירות netlify/functions/library-*.js
    // בריפו של האתר - ראו שם את ה-body שנשלח בכל תשובה. אין כאן שום לוגיקה, רק מבנה נתונים.

    public class KioskUser
    {
        public string Id { get; set; } = "";
        public string Username { get; set; } = "";
        public string? DisplayName { get; set; }
        public string? Phone { get; set; }
        public decimal Balance { get; set; }
        public bool IsActive { get; set; }
        /// <summary>מורשה לצאת מהקיוסק לשולחן העבודה של Windows (נקבע בדף הניהול בלבד)</summary>
        public bool CanExitKiosk { get; set; }
        public DateTimeOffset? CreatedAt { get; set; }
        public DateTimeOffset? UpdatedAt { get; set; }
    }

    /// <summary>פרטי החשבון ללשונית הצפה (library-station-account-info)</summary>
    public class AccountInfo
    {
        public bool IsCommunityMember { get; set; }
        public decimal Balance { get; set; }
        public List<AccountTransaction> Transactions { get; set; } = new List<AccountTransaction>();
    }

    /// <summary>שורה ב"היסטוריית תשלומים". Type: topup / signup = זיכוי, charge = חיוב</summary>
    public class AccountTransaction
    {
        public DateTimeOffset Timestamp { get; set; }
        public string Type { get; set; } = "";
        public decimal Amount { get; set; }
        public string Description { get; set; } = "";
        public bool IsCharge => Type == "charge";
    }

    public class AllowedApp
    {
        public string Id { get; set; } = "";
        public string DisplayName { get; set; } = "";
        public string ExePath { get; set; } = "";
        /// <summary>נתיב לתמונה במחשב העמדה (PNG/ICO). ריק = האייקון של קובץ ההרצה</summary>
        public string IconPath { get; set; } = "";
        /// <summary>תיאור קצר - מוצג מתחת לשם באריח</summary>
        public string Description { get; set; } = "";
        /// <summary>תיקיות מצב שמתאפסות בניתוק לעותק הנקי (מופרדות ב-;), למשל %APPDATA%\otzaria</summary>
        public string ResetFolders { get; set; } = "";
        public int SortOrder { get; set; }
    }

    public class KioskConfig
    {
        public decimal PricePerPage { get; set; }
        public List<AllowedApp> AllowedApps { get; set; } = new List<AllowedApp>();
        /// <summary>להציג את עורך הטקסט המובנה (נקבע בדף הניהול)</summary>
        public bool TextEditorEnabled { get; set; }
        /// <summary>להציג את קול הלשון (חלון נעול) במסך בחירת התוכנות</summary>
        public bool KolHalashonEnabled { get; set; }
        /// <summary>מספר הטלפון לשחזור סיסמה (ימות המשיח). ריק = לא מציגים "שכחתי סיסמה"</summary>
        public string PasswordResetPhone { get; set; } = "";
        /// <summary>תעריף שימוש לדקה (לא לחברי קהילה). 0 = בלי חיוב על זמן</summary>
        public decimal UsagePricePerMinute { get; set; }
        /// <summary>ההטענה הראשונה בפתיחת חשבון (נקבעת בדף הניהול)</summary>
        public decimal SignupAmount { get; set; }
        /// <summary>שעות התשלום על זמן שימוש ("16:00" עד "01:00" - עובר את חצות). בשאר השעות חינם</summary>
        public string UsagePaidFrom { get; set; } = "16:00";
        public string UsagePaidTo { get; set; } = "01:00";

        /// <summary>האם השעה בתוך שעות התשלום (שעון המחשב). אותה שעה בשני הצדדים = כל היממה</summary>
        public bool IsUsagePaidTime(DateTime time)
        {
            static int Parse(string? v, int fallback) =>
                TimeSpan.TryParse(v, out var t) ? (int)t.TotalMinutes : fallback;
            var from = Parse(UsagePaidFrom, 16 * 60);
            var to = Parse(UsagePaidTo, 60);
            if (from == to) return true;
            var now = time.Hour * 60 + time.Minute;
            return from < to ? now >= from && now < to : now >= from || now < to;
        }
        /// <summary>ניתוק אחרי כמה דקות בלי פעילות (0 = כבוי)</summary>
        public double IdleLogoutMinutes { get; set; } = 2;
        /// <summary>כמה שניות ההתראה מוצגת לפני הניתוק</summary>
        public int IdleWarningSeconds { get; set; } = 30;
    }

    /// <summary>הודעה בשיחה עם הגבאי (from: user / admin)</summary>
    public class GabaiMessage
    {
        public string From { get; set; } = "";
        public string Text { get; set; } = "";
        public DateTimeOffset Timestamp { get; set; }
        public bool FromAdmin => From == "admin";
    }

    public class GabaiThread
    {
        public List<GabaiMessage> Messages { get; set; } = new List<GabaiMessage>();
        public bool HasUnread { get; set; }
    }

    /// <summary>תשובת library-station-reset-info - למסך "שכחתי סיסמה"</summary>
    public class PasswordResetInfo
    {
        /// <summary>המספר שאליו מתקשרים (ימות המשיח)</summary>
        public string ResetPhone { get; set; } = "";
        /// <summary>האם נמצא חשבון פעיל עם תעודת הזהות שהוקלדה</summary>
        public bool Found { get; set; }
        /// <summary>הטלפון הרשום בחשבון, מוסתר (למשל 050-•••••67). הטלפון המלא לא נשלח לעמדה.</summary>
        public string MaskedPhone { get; set; } = "";
    }

    public class TransactionRecord
    {
        public string Id { get; set; } = "";
        public string UserId { get; set; } = "";
        public string Type { get; set; } = ""; // "topup" | "charge"
        public string? Source { get; set; }    // "manual" | "nedarim" | "print"
        public decimal Amount { get; set; }
        public string? Description { get; set; }
        public DateTimeOffset Timestamp { get; set; }
        public int? Pages { get; set; }
    }

    public class ChargeResult
    {
        public decimal Balance { get; set; }
        public decimal Cost { get; set; }
        public TransactionRecord? Transaction { get; set; }
    }

    public class TopupInitResult
    {
        public string Token { get; set; } = "";
        public string TransactionId { get; set; } = "";
    }

    public class TopupStatusResult
    {
        // "pending" | "processing" | "confirmed" | "failed"
        public string Status { get; set; } = "";
        public decimal Amount { get; set; }
        public DateTimeOffset? ConfirmedAt { get; set; }
    }

    /// <summary>הפרטים שהמשתמש מילא במסך "פתיחת חשבון"</summary>
    public class SignupDetails
    {
        public string Tz { get; set; } = "";
        public string DisplayName { get; set; } = "";
        public string Phone { get; set; } = "";
        public string Password { get; set; } = "";
    }

    public class SignupCheckResult
    {
        /// <summary>מופיע ברשימת חברי הקהילה (לתגית "חבר קהילה")</summary>
        public bool IsCommunityMember { get; set; }
        /// <summary>סכום ההטענה הראשונה לפתיחת החשבון</summary>
        public decimal SignupAmount { get; set; }
        /// <summary>דף נדרים פלוס להצטרפות כחבר קהילה (הוראת קבע). ריק = בלי כפתור הצטרפות</summary>
        public string CommunityJoinUrl { get; set; } = "";
        /// <summary>סך התשלומים מנדרים פלוס שמחכים לת"ז הזו (לפני שהיה לה חשבון)</summary>
        public decimal PrepaidAmount { get; set; }
        /// <summary>התשלומים הממתינים מכסים את פתיחת החשבון - אין צורך לשלם שוב</summary>
        public bool Prepaid { get; set; }
    }

    public class SignupInitResult
    {
        public string Token { get; set; } = "";
        public string TransactionId { get; set; } = "";
        public decimal Amount { get; set; }
    }

    /// <summary>תשלום בדף הרגיל של נדרים פלוס (האזור האישי, כרטיס שמור)</summary>
    public class OnlinePaymentResult
    {
        public string Token { get; set; } = "";
        public string Url { get; set; } = "";
        public decimal Amount { get; set; }
    }

    /// <summary>חיוב מכרטיס הוראת הקבע - הזכאות והמגבלות (ראו library-station-keva-charge)</summary>
    public class KevaChargeInfo
    {
        public bool Eligible { get; set; }
        public string Last4 { get; set; } = "";
        public bool Consented { get; set; }
        public decimal MaxPerCharge { get; set; }
        public decimal MaxPerDay { get; set; }
        public decimal ChargedToday { get; set; }
        /// <summary>בפתיחת חשבון: סכום הפתיחה שיחויב</summary>
        public decimal Amount { get; set; }
        /// <summary>למה הכפתור לא מוצג (נרשם ביומן העמדה, לבירור)</summary>
        public string? Reason { get; set; }
    }

    public class KevaChargeResult
    {
        public bool Success { get; set; }
        /// <summary>לא התקבלה תשובה מנדרים - לא ידוע אם חויב (אם כן, היתרה תתעדכן לבד)</summary>
        public bool Uncertain { get; set; }
        public string? Error { get; set; }
        public decimal Amount { get; set; }
        public decimal? Balance { get; set; }
    }

    /// <summary>קובץ שהגבאי שלח להדפסה (library-station-sent-files)</summary>
    public class SentFile
    {
        public string Id { get; set; } = "";
        public string FileName { get; set; } = "";
        public long Size { get; set; }
        public string? Message { get; set; }
        public DateTimeOffset CreatedAt { get; set; }
        public DateTimeOffset ExpiresAt { get; set; }
        /// <summary>ההדפסה הבאה בחינם (חינם - פעם אחת לכל משתמש)</summary>
        public bool Free { get; set; }
        public DateTimeOffset? PrintedAt { get; set; }
        /// <summary>ההודעה "נשלח אליך" כבר הוצגה בעמדה</summary>
        public bool Notified { get; set; }
    }

    /// <summary>זמן נעילה לשבת / חג (library-station-shabbat)</summary>
    public class ShabbatWindow
    {
        public DateTimeOffset Start { get; set; }
        public DateTimeOffset End { get; set; }
        /// <summary>shabbat / yomtov</summary>
        public string Kind { get; set; } = "shabbat";
        /// <summary>שם התמונה (shabbat, pesach...)</summary>
        public string Image { get; set; } = "shabbat";
        public string Greeting { get; set; } = "שבת שלום";
    }
}
