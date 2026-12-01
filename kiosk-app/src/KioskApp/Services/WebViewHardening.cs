using System;
using System.Linq;
using Microsoft.Web.WebView2.Core;

namespace KioskApp.Services
{
    /// <summary>
    /// הקשחה משותפת לדפדפן הפנימי בחלונות התשלום (TopupWindow, NedarimPageWindow): בלי קיצורי
    /// מקלדת של הדפדפן (Ctrl+P מדפיס בלי חיוב, Ctrl+F, Ctrl+O...), בלי הורדות, בלי מילוי אוטומטי
    /// ושמירת סיסמאות, ובלי הדפסה מהדף. גלישה וחלונות חדשים - ראו AllowNavigationOnlyTo.
    /// </summary>
    public static class WebViewHardening
    {
        public static readonly string[] NedarimHostSuffixes = { "nedar.im", "matara.pro", "nedarimplus.co.il", "nedarim.org.il" };

        public static void Apply(CoreWebView2 core, string logName)
        {
            var settings = core.Settings;
            settings.AreDevToolsEnabled = false;
            settings.AreDefaultContextMenusEnabled = false;
            settings.AreBrowserAcceleratorKeysEnabled = false;
            settings.IsStatusBarEnabled = false;
            settings.IsGeneralAutofillEnabled = false;
            settings.IsPasswordAutosaveEnabled = false;
            core.DownloadStarting += (_, e) =>
            {
                e.Cancel = true;
                App.LogInfo($"{logName}: נחסמה הורדה ({e.DownloadOperation?.Uri})");
            };
            // window.print() מתוך הדף - נחסם (לא מדפיסים בלי חיוב)
            _ = core.AddScriptToExecuteOnDocumentCreatedAsync("window.print = function () {};");
        }

        /// <summary>גלישה רק לכתובות https מותרות; חלונות חדשים - נפתחים באותו חלון אם מותרים, אחרת נחסמים</summary>
        public static void AllowNavigationOnlyTo(CoreWebView2 core, Func<string, bool> isAllowed, string logName)
        {
            core.NavigationStarting += (_, e) =>
            {
                if (isAllowed(e.Uri)) return;
                e.Cancel = true;
                App.LogInfo($"{logName}: נחסמה גלישה לכתובת: {e.Uri}");
            };
            core.NewWindowRequested += (_, e) =>
            {
                e.Handled = true;
                if (isAllowed(e.Uri)) core.Navigate(e.Uri);
                else App.LogInfo($"{logName}: נחסם חלון חדש לכתובת: {e.Uri}");
            };
        }

        public static bool IsHttpsHost(string url, params string[] hostSuffixes)
        {
            if (url.StartsWith("about:", StringComparison.OrdinalIgnoreCase)) return true;
            if (!Uri.TryCreate(url, UriKind.Absolute, out var uri) || uri.Scheme != Uri.UriSchemeHttps) return false;
            var host = uri.Host.ToLowerInvariant();
            return hostSuffixes.Any(s => host == s || host.EndsWith("." + s));
        }
    }
}
