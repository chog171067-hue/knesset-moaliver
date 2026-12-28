using System;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using KioskApp.Services;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.Wpf;

namespace KioskApp.Views
{
    /// <summary>
    /// "קול הלשון" - האתר של קול הלשון בחלון נעול של הקיוסק (בלי צורה של דפדפן):
    /// - גלישה רק ל-www.kolhalashon.com ולחנות (shop.kolhalashon.com); קישורים לאתרים אחרים
    ///   נחסמים, וקישורים שנפתחים בכרטיסייה חדשה (למשל החנות) - נפתחים באותו חלון.
    ///   דפי החשבון (אזור אישי, פרטים, התנתקות, כניסה, הרשמה, שחזור) - חסומים, חוץ ממשתמש
    ///   "מורשה יציאה" (מצב ניהול), שמחבר פעם אחת את חשבון בית הכנסת.
    /// - בלי השמעה: כל בקשה של נגן (שמע / וידאו / שידור חי) נחסמת. הורדה היא בקשה אחרת ועוברת.
    /// - הורדה רק לדיסק-און-קי; בלי דיסק-און-קי - ההורדה מבוטלת והודעה.
    /// - נתוני הדפדפן נשמרים בתיקייה נפרדת (כדי שחשבון בית הכנסת יישאר מחובר), ובכל פתיחה נמחק
    ///   מהם הכול חוץ מהעוגיות של קול הלשון (היסטוריה, מטמון, נתונים מקומיים, עוגיות של אתרים אחרים).
    /// </summary>
    public class KolHalashonWindow : Window
    {
        private const string HomeUrl = "https://www.kolhalashon.com/he";
        private const string LoginUrl = "https://www.kolhalashon.com/he/login";

        // דפים חסומים למשתמש רגיל (חלק מהכתובת, בלי הבדל אותיות)
        private static readonly string[] BlockedPaths =
        {
            "/personal", "/login", "/register", "/restoreuser", "/resetpassword", "/newpassword",
            "/torabank", "/accounts/", "androidpublickiosk", "/myaccount",
            "/basketdisplay", "/userdetails", "/logout", "/signout"
        };

        private const string ShopHost = "shop.kolhalashon.com";

        private static KolHalashonWindow? _instance;

        private readonly WebView2 _webView = new();
        private readonly bool _adminMode;
        private readonly TextBlock _status;
        private bool _closed;

        private static T Res<T>(string key) => (T)Application.Current.Resources[key];

        public static void ShowWindow()
        {
            if (_instance != null && !_instance._closed)
            {
                App.BringToFront(_instance);
                OverlayWindow.RaiseAllTabs();
                return;
            }
            _instance = new KolHalashonWindow();
            _instance.Show();
            App.BringToFront(_instance);
        }

        /// <summary>מסך הבחירה קפץ מעל החלון (ראו TextEditorWindow.RaiseIfShowing) - מחזירים אותו למעלה</summary>
        public static void RaiseIfShowing()
        {
            var w = _instance;
            if (w == null || w._closed || !w.IsVisible) return;
            w.Dispatcher.BeginInvoke(new Action(() =>
            {
                if (w._closed || !w.IsVisible) return;
                App.BringToFront(w);
                OverlayWindow.RaiseAllTabs();
            }));
        }

        private KolHalashonWindow()
        {
            _adminMode = App.Session.CurrentUser?.CanExitKiosk == true;
            Title = "קול הלשון";
            WindowStyle = WindowStyle.None;
            WindowState = WindowState.Maximized;
            ResizeMode = ResizeMode.NoResize;
            Topmost = true;
            ShowInTaskbar = false;
            FlowDirection = FlowDirection.RightToLeft;
            Background = Res<Brush>("KioskGroundBrush");
            FontFamily = Res<FontFamily>("KioskBodyFont");
            Foreground = Res<Brush>("KioskTextBrush");
            App.KeepFullScreen(this);

            // ===== סרגל עליון: מימין הכותרת והכפתורים, משמאל X =====
            var title = new TextBlock
            {
                Text = "קול הלשון",
                Style = Res<Style>("KioskHeading"),
                FontSize = 24,
                VerticalAlignment = VerticalAlignment.Center,
                Margin = new Thickness(0, 0, 20, 0)
            };
            var back = MakeButton("→ חזרה", () => { if (_webView.CoreWebView2?.CanGoBack == true) _webView.CoreWebView2.GoBack(); });
            var home = MakeButton("דף הבית", () => _webView.CoreWebView2?.Navigate(HomeUrl));
            var close = new Button
            {
                Style = Res<Style>("KioskSoftButton"),
                Width = 46,
                Height = 46,
                Padding = new Thickness(0),
                ToolTip = "סגירה",
                VerticalAlignment = VerticalAlignment.Center,
                Content = new System.Windows.Shapes.Path
                {
                    Data = Geometry.Parse("M6,6 L18,18 M18,6 L6,18"),
                    Stroke = Res<Brush>("KioskTextBrush"),
                    StrokeThickness = 2.6,
                    StrokeStartLineCap = PenLineCap.Round,
                    StrokeEndLineCap = PenLineCap.Round,
                    Width = 24,
                    Height = 24
                }
            };
            close.Click += (_, _) => Close();

            var right = new StackPanel { Orientation = Orientation.Horizontal, VerticalAlignment = VerticalAlignment.Center };
            right.Children.Add(title);
            right.Children.Add(back);
            right.Children.Add(home);
            if (_adminMode)
            {
                // מצב ניהול: חיבור חשבון בית הכנסת (רק למורשה יציאה)
                right.Children.Add(MakeButton("כניסה לחשבון (ניהול)", () => _webView.CoreWebView2?.Navigate(LoginUrl)));
            }

            _status = new TextBlock
            {
                FontSize = 15,
                FontWeight = FontWeights.SemiBold,
                VerticalAlignment = VerticalAlignment.Center,
                Margin = new Thickness(16, 0, 16, 0),
                Foreground = Res<Brush>("KioskSecondaryTextBrush"),
                Text = "הורדות נשמרות לדיסק-און-קי בלבד"
            };

            var barContent = new DockPanel { LastChildFill = true };
            DockPanel.SetDock(right, Dock.Left);   // RTL: ימין
            DockPanel.SetDock(close, Dock.Right);  // RTL: שמאל
            barContent.Children.Add(right);
            barContent.Children.Add(close);
            barContent.Children.Add(_status);

            var bar = new Border
            {
                Background = Res<Brush>("KioskCardBrush"),
                BorderBrush = Res<Brush>("KioskAccentBrush"),
                BorderThickness = new Thickness(0, 0, 0, 4),
                Padding = new Thickness(24, 10, 24, 10),
                Child = barContent
            };

            var layout = new DockPanel();
            DockPanel.SetDock(bar, Dock.Top);
            layout.Children.Add(bar);
            layout.Children.Add(_webView);
            Content = layout;

            Loaded += async (_, _) => await InitAsync();
            IsVisibleChanged += (_, _) => { if (IsVisible) AdoptTabs(); else ReleaseTabs(); };
            Closing += (_, _) => ReleaseTabs();
            Closed += (_, _) =>
            {
                _closed = true;
                try { _webView.Dispose(); } catch { }
                if (_instance == this) _instance = null;
                // החלון נסגר - ההורדות שלו נעצרו (ספירה שלא תתקע ותמנע ניתוק)
                System.Threading.Interlocked.Exchange(ref _activeDownloads, 0);
                try { _downloads?.Close(); } catch { }
                App.LogInfo("קול הלשון: נסגר");
                // מצב ניהול: המצב הנוכחי (החשבון המחובר) נשמר כעותק הנקי לכל המשתמשים
                if (_adminMode) _ = Task.Run(SaveCleanProfileAsync);
            };
        }

        private Button MakeButton(string text, Action onClick)
        {
            var b = new Button
            {
                Content = text,
                Style = Res<Style>("KioskSecondaryButton"),
                FontSize = 15,
                MinHeight = 40,
                Padding = new Thickness(14, 0, 14, 0),
                Margin = new Thickness(4, 0, 4, 0)
            };
            b.Click += (_, _) => onClick();
            return b;
        }

        private async Task InitAsync()
        {
            try
            {
                // נתוני הדפדפן של החלון: מתחילים תמיד מה"עותק הנקי" - המצב ששמר מצב הניהול אחרי
                // החיבור לחשבון בית הכנסת (עוגיות + נתונים מקומיים). כל מה שהשאיר המשתמש הקודם נמחק.
                var restored = await Task.Run(RestoreCleanProfile);
                var env = await CoreWebView2Environment.CreateAsync(null, DataFolder);
                await _webView.EnsureCoreWebView2Async(env);
                var core = _webView.CoreWebView2;

                // אין עדיין עותק נקי (לא חובר חשבון) - ניקוי בדרך הישנה
                if (!restored) await ClearPreviousUserDataAsync(core);

                var s = core.Settings;
                s.AreDevToolsEnabled = false;
                s.AreDefaultContextMenusEnabled = false;
                s.AreBrowserAcceleratorKeysEnabled = false;
                s.IsStatusBarEnabled = false;
                s.IsGeneralAutofillEnabled = false;
                s.IsPasswordAutosaveEnabled = false;
                // window.print מהדף - בלי (הדפסה רק דרך הקיוסק)
                await core.AddScriptToExecuteOnDocumentCreatedAsync("window.print = function () {};");

                if (!_adminMode)
                {
                    // האתר עובר בין דפים בלי טעינה מחדש (pushState), ולכן NavigationStarting לא רואה
                    // מעבר לאזור האישי. חסימה בתוך הדף: מעברים, קישורים, ובדיקה רציפה של הכתובת.
                    await core.AddScriptToExecuteOnDocumentCreatedAsync(BuildGuardScript());
                    // גיבוי מהצד שלנו: כל שינוי כתובת (גם בלי טעינה) - אם חסום, חזרה לדף הבית
                    core.SourceChanged += (_, _) => GuardCurrentPage(core);
                    core.HistoryChanged += (_, _) => GuardCurrentPage(core);
                    core.WebMessageReceived += (_, e) =>
                    {
                        string msg;
                        try { msg = e.TryGetWebMessageAsString(); } catch { return; }
                        if (!msg.StartsWith("blocked-page:")) return;
                        App.LogInfo($"קול הלשון: נחסם מעבר בתוך הדף לכתובת: {msg[13..]}");
                        ShowPopup("הדף הזה אינו זמין בעמדה", isError: true);
                    };
                }

                core.NavigationStarting += (_, e) =>
                {
                    if (IsAllowed(e.Uri)) return;
                    e.Cancel = true;
                    // קובץ להורדה מכתובת אחרת של קול הלשון (למשל וידאו HD) - מורידים בעצמנו לדיסק-און-קי
                    if (IsKolHalashonFile(e.Uri))
                    {
                        App.LogInfo($"קול הלשון: הורדה מכתובת קבצים: {e.Uri}");
                        _ = DownloadUrlAsync(e.Uri);
                        return;
                    }
                    App.LogInfo($"קול הלשון: נחסמה גלישה לכתובת: {e.Uri}");
                    ShowPopup("הדף הזה אינו זמין בעמדה", isError: true);
                };
                core.NewWindowRequested += (_, e) =>
                {
                    // ניהול: חלון קופץ אמיתי - הכניסה עם גוגל נפתחת בחלון נפרד ומחזירה תשובה לחלון
                    // שפתח אותה; פתיחה באותו חלון שוברת את הכניסה
                    if (_adminMode)
                    {
                        App.LogInfo($"קול הלשון (ניהול): חלון קופץ: {e.Uri}");
                        _ = OpenAdminPopupAsync(core, e);
                        return;
                    }
                    e.Handled = true; // אין חלונות חדשים - רק באותו חלון, ורק לכתובת מותרת
                    if (IsAllowed(e.Uri)) core.Navigate(e.Uri);
                    else if (IsKolHalashonFile(e.Uri)) _ = DownloadUrlAsync(e.Uri);
                    else
                    {
                        App.LogInfo($"קול הלשון: נחסם חלון חדש לכתובת: {e.Uri}");
                        ShowPopup("הדף הזה אינו זמין בעמדה", isError: true);
                    }
                };

                // בלי השמעה: כל בקשה של נגן (תגית audio / video) נחסמת; גם שידור חי (m3u8) והתנתקות
                core.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.Media);
                core.AddWebResourceRequestedFilter("*.m3u8*", CoreWebView2WebResourceContext.All);
                core.AddWebResourceRequestedFilter("*live-cdn.kolhalashon.com*", CoreWebView2WebResourceContext.All);
                if (!_adminMode) core.AddWebResourceRequestedFilter("*signOut*", CoreWebView2WebResourceContext.All);
                core.WebResourceRequested += (_, e) =>
                {
                    e.Response = core.Environment.CreateWebResourceResponse(null, 403, "Blocked", "");
                };

                core.DownloadStarting += OnDownloadStarting;
                core.Navigate(HomeUrl);
                App.LogInfo($"קול הלשון: נפתח{(_adminMode ? " (מצב ניהול)" : "")}");
            }
            catch (Exception ex)
            {
                App.LogError("קול הלשון: פתיחה נכשלה", ex);
                ShowPopup("לא ניתן לפתוח את קול הלשון כרגע", isError: true);
            }
        }

        // ===== העותק הנקי של נתוני הדפדפן (חשבון בית הכנסת מחובר) =====
        private static readonly string BaseFolder = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "KioskApp");
        private static readonly string DataFolder = Path.Combine(BaseFolder, "KolHalashon");
        private static readonly string CleanFolder = Path.Combine(BaseFolder, "KolHalashonClean");

        // מטמון ותיקיות זמניות - לא נשמרים בעותק הנקי (גדולים, ולא נחוצים לחיבור)
        private static readonly string[] SkipDirs =
            { "Cache", "Code Cache", "GPUCache", "DawnCache", "DawnGraphiteCache", "DawnWebGPUCache", "GrShaderCache", "ShaderCache", "Crashpad", "CacheStorage" };

        /// <summary>מחליף את נתוני הדפדפן בעותק הנקי. false - אין עותק נקי, או שלא הצליח</summary>
        private static bool RestoreCleanProfile()
        {
            if (!Directory.Exists(CleanFolder)) return false;
            for (var attempt = 0; attempt < 10; attempt++)
            {
                try
                {
                    // תהליכי הדפדפן של החלון הקודם נסגרים שניות ספורות אחרי החלון
                    if (Directory.Exists(DataFolder)) Directory.Delete(DataFolder, recursive: true);
                    CopyDirectory(CleanFolder, DataFolder);
                    App.LogInfo("קול הלשון: נתוני הדפדפן הוחזרו לעותק הנקי");
                    return true;
                }
                catch (Exception ex)
                {
                    if (attempt == 9) App.LogError("קול הלשון: החזרת העותק הנקי נכשלה", ex);
                    else System.Threading.Thread.Sleep(600);
                }
            }
            return false;
        }

        /// <summary>מצב ניהול, אחרי סגירת החלון: נתוני הדפדפן (עם החשבון המחובר) נשמרים כעותק הנקי</summary>
        private static async Task SaveCleanProfileAsync()
        {
            var temp = CleanFolder + ".new";
            for (var attempt = 0; attempt < 15; attempt++)
            {
                await Task.Delay(800); // תהליכי הדפדפן משחררים את הקבצים
                try
                {
                    if (Directory.Exists(temp)) Directory.Delete(temp, recursive: true);
                    CopyDirectory(DataFolder, temp);
                    if (Directory.Exists(CleanFolder)) Directory.Delete(CleanFolder, recursive: true);
                    Directory.Move(temp, CleanFolder);
                    App.LogInfo("קול הלשון (ניהול): המצב המחובר נשמר כעותק הנקי לכל המשתמשים");
                    return;
                }
                catch (Exception ex)
                {
                    if (attempt == 14) App.LogError("קול הלשון (ניהול): שמירת העותק הנקי נכשלה", ex);
                }
            }
        }

        private static void CopyDirectory(string from, string to)
        {
            Directory.CreateDirectory(to);
            foreach (var file in Directory.GetFiles(from))
            {
                var name = Path.GetFileName(file);
                if (name.Equals("lockfile", StringComparison.OrdinalIgnoreCase)) continue;
                File.Copy(file, Path.Combine(to, name), overwrite: true);
            }
            foreach (var dir in Directory.GetDirectories(from))
            {
                var name = Path.GetFileName(dir);
                if (SkipDirs.Contains(name, StringComparer.OrdinalIgnoreCase)) continue;
                CopyDirectory(dir, Path.Combine(to, name));
            }
        }

        /// <summary>מחיקת מה שהשאיר המשתמש הקודם: הכול חוץ מהעוגיות של קול הלשון (החיבור לחשבון)</summary>
        private static async Task ClearPreviousUserDataAsync(CoreWebView2 core)
        {
            try
            {
                var kinds = CoreWebView2BrowsingDataKinds.AllProfile & ~CoreWebView2BrowsingDataKinds.Cookies;
                await core.Profile.ClearBrowsingDataAsync(kinds);
                var cookies = await core.CookieManager.GetCookiesAsync("");
                foreach (var c in cookies)
                {
                    var domain = c.Domain.TrimStart('.').ToLowerInvariant();
                    // נשמרות רק העוגיות של האתר עצמו (החיבור לחשבון בית הכנסת). של החנות - נמחקות,
                    // כדי שמשתמש שהתחבר בחנות לחשבון שלו לא יישאר מחובר למשתמש הבא
                    var ours = domain == "kolhalashon.com" || domain == "www.kolhalashon.com";
                    // "מצב עמדה" של האתר - לא מפעילים בלי אישור של קול הלשון
                    if (!ours || c.Name.Equals("app-public-kiosk", StringComparison.OrdinalIgnoreCase))
                        core.CookieManager.DeleteCookie(c);
                }
            }
            catch (Exception ex)
            {
                App.LogError("קול הלשון: ניקוי נתוני המשתמש הקודם נכשל", ex);
            }
        }

        /// <summary>
        /// ניהול: חלון קופץ (למשל הכניסה עם גוגל) בחלון נפרד של הקיוסק, מעל החלון הזה - חלון
        /// הדפדפן הרגיל היה נפתח מאחורי החלון (שתמיד למעלה). נסגר לבד כשהדף מבקש להיסגר.
        /// </summary>
        private async Task OpenAdminPopupAsync(CoreWebView2 core, CoreWebView2NewWindowRequestedEventArgs e)
        {
            var deferral = e.GetDeferral();
            try
            {
                var popupView = new WebView2();
                var popup = new Window
                {
                    Title = "כניסה לחשבון",
                    Owner = this,
                    Topmost = true,
                    ShowInTaskbar = false,
                    Width = 560,
                    Height = 720,
                    WindowStartupLocation = WindowStartupLocation.CenterOwner,
                    Content = popupView
                };
                popup.Show();
                await popupView.EnsureCoreWebView2Async(core.Environment);
                popupView.CoreWebView2.Settings.AreDevToolsEnabled = false;
                popupView.CoreWebView2.WindowCloseRequested += (_, _) => popup.Close();
                popup.Closed += (_, _) => { try { popupView.Dispose(); } catch { } };
                e.NewWindow = popupView.CoreWebView2;
                e.Handled = true;
            }
            catch (Exception ex)
            {
                App.LogError("קול הלשון (ניהול): פתיחת חלון קופץ נכשלה", ex);
            }
            finally
            {
                deferral.Complete();
            }
        }

        /// <summary>הכתובת הנוכחית בדף חסום (גם אחרי מעבר בלי טעינה) - חוזרים לדף הבית</summary>
        private void GuardCurrentPage(CoreWebView2 core)
        {
            var url = core.Source;
            if (string.IsNullOrEmpty(url) || IsAllowed(url)) return;
            App.LogInfo($"קול הלשון: נחסם מעבר בתוך האתר לכתובת: {url}");
            core.Navigate(HomeUrl);
            ShowPopup("הדף הזה אינו זמין בעמדה", isError: true);
        }

        /// <summary>סקריפט שרץ בכל דף: חוסם מעבר לדפים החסומים (אזור אישי, כניסה, התנתקות...)</summary>
        private static string BuildGuardScript()
        {
            var list = string.Join(",", BlockedPaths.Select(p => "'" + p + "'"));
            return @"(function () {
  const blocked = [" + list + @"];
  const isBlocked = u => { try { const x = new URL(u, location.href); return (x.hostname === 'www.kolhalashon.com' || x.hostname === 'kolhalashon.com') && blocked.some(b => (x.pathname + x.search).toLowerCase().includes(b)); } catch (e) { return false; } };
  const notify = u => { try { window.chrome.webview.postMessage('blocked-page:' + u); } catch (e) {} };
  for (const name of ['pushState', 'replaceState']) {
    const orig = history[name];
    history[name] = function (state, title, url) {
      if (url != null && isBlocked(url)) { notify(String(url)); return; }
      return orig.apply(this, arguments);
    };
  }
  document.addEventListener('click', e => {
    const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (a && isBlocked(a.href)) { e.preventDefault(); e.stopImmediatePropagation(); notify(a.href); }
  }, true);
  setInterval(() => { if (isBlocked(location.href)) { notify(location.href); location.replace('/he'); } }, 400);
})();";
        }

        private bool IsAllowed(string url)
        {
            if (url.StartsWith("about:", StringComparison.OrdinalIgnoreCase)) return true;
            if (!Uri.TryCreate(url, UriKind.Absolute, out var uri) || uri.Scheme != Uri.UriSchemeHttps) return false;
            var host = uri.Host.ToLowerInvariant();
            var path = uri.PathAndQuery.ToLowerInvariant();
            if (path.Contains("androidpublickiosk")) return false; // מצב העמדה של האתר - לא בלי אישור
            // ניהול (מורשה יציאה): בלי הגבלה - הכניסה עם גוגל עוברת בכמה כתובות של גוגל
            // (accounts.google.co.il, accounts.youtube.com וכו'), ולא כדאי לנחש את כולן
            if (_adminMode) return true;
            // החנות של קול הלשון - מותרת (נפתחת באותו חלון)
            if (host == ShopHost) return true;
            if (host != "www.kolhalashon.com" && host != "kolhalashon.com") return false;
            return !BlockedPaths.Any(p => path.Contains(p));
        }

        // ===== הורדות: לדיסק-און-קי בלבד, עם חלון התקדמות לכל הורדה =====

        private DownloadsPanel? _downloads;
        private static int _activeDownloads;

        /// <summary>יש הורדה פעילה - בזמן הזה לא מנתקים בגלל "אין פעילות" (ראו App)</summary>
        /// <summary>הורדה מושהית לא נחשבת - אחרת משתמש שהשהה והלך היה משאיר את העמדה מחוברת</summary>
        public static bool HasActiveDownloads =>
            System.Threading.Volatile.Read(ref _activeDownloads) > 0 && _instance?._downloads?.HasRunning != false;

        private DownloadsPanel.DownloadItem AddDownloadItem(string fileName)
        {
            _downloads ??= new DownloadsPanel(this);
            return _downloads.Add(fileName);
        }

        private string? UsbOrWarn()
        {
            var usb = FileDialogAssistant.FindUsbDrive();
            if (usb != null) return usb;
            App.LogInfo("קול הלשון: הורדה בוטלה - אין דיסק-און-קי");
            Dispatcher.BeginInvoke(new Action(() =>
                KioskMessageDialog.ShowMessage(this, KioskMessageKind.Error, "לא נמצא התקן USB מחובר",
                    "נא לחבר התקן לכבל הכחול, ולהוריד שוב.")));
            return null;
        }

        private void OnDownloadStarting(object? sender, CoreWebView2DownloadStartingEventArgs e)
        {
            var usb = UsbOrWarn();
            if (usb == null) { e.Cancel = true; return; }

            var name = Path.GetFileName(e.ResultFilePath);
            if (string.IsNullOrWhiteSpace(name)) name = "שיעור.mp3";
            var target = FileDialogAssistant.UniquePath(usb, name);
            e.ResultFilePath = target;
            e.Handled = true; // בלי חלון ההורדות של הדפדפן
            var op = e.DownloadOperation;
            App.LogInfo($"קול הלשון: הורדה אל {target}");
            System.Threading.Interlocked.Increment(ref _activeDownloads);
            var item = AddDownloadItem(Path.GetFileName(target));
            var cancelled = false;
            item.CancelRequested += () => { cancelled = true; try { op.Cancel(); } catch { } };
            item.PauseToggled += paused =>
            {
                try
                {
                    if (paused) op.Pause();
                    else op.Resume();
                }
                catch (Exception ex) { App.LogError("קול הלשון: השהיה/המשך נכשלו", ex); }
            };
            op.BytesReceivedChanged += (_, _) => item.Update(op.BytesReceived, (long)(op.TotalBytesToReceive ?? 0));
            op.StateChanged += (_, _) => Dispatcher.BeginInvoke(new Action(() =>
            {
                if (op.State == CoreWebView2DownloadState.InProgress) return;
                // מושהה (Interrupted שאפשר להמשיך) - ההורדה עוד לא נגמרה
                if (op.State == CoreWebView2DownloadState.Interrupted && item.IsPaused && !cancelled && op.CanResume) return;
                System.Threading.Interlocked.Decrement(ref _activeDownloads);
                if (cancelled || op.InterruptReason == CoreWebView2DownloadInterruptReason.UserCanceled)
                {
                    App.LogInfo($"קול הלשון: ההורדה בוטלה ({target})");
                    item.Cancelled();
                    try { if (File.Exists(target)) File.Delete(target); } catch { }
                    return;
                }
                if (op.State == CoreWebView2DownloadState.Completed)
                {
                    App.LogInfo($"קול הלשון: ההורדה הסתיימה ({target})");
                    item.Complete();
                    ShowPopup($"ההורדה הסתיימה. הקובץ נשמר בדיסק-און-קי:\n{Path.GetFileName(target)}", isError: false);
                }
                else
                {
                    App.LogInfo($"קול הלשון: ההורדה נכשלה ({op.InterruptReason})");
                    item.Fail("ההורדה נכשלה");
                    ShowPopup("ההורדה נכשלה. ייתכן שהדיסק-און-קי הוצא או שאין בו מקום.", isError: true);
                }
            }));
        }

        /// <summary>קישור ישיר לקובץ בכתובת אחרת של קול הלשון (לא האתר עצמו)</summary>
        private static bool IsKolHalashonFile(string url)
        {
            if (!Uri.TryCreate(url, UriKind.Absolute, out var uri) || uri.Scheme != Uri.UriSchemeHttps) return false;
            var host = uri.Host.ToLowerInvariant();
            if (!host.EndsWith(".kolhalashon.com") || host == "www.kolhalashon.com" || host == ShopHost) return false;
            if (host.StartsWith("live-")) return false; // שידור חי - לא
            var ext = Path.GetExtension(uri.AbsolutePath).ToLowerInvariant();
            return ext is ".mp4" or ".mp3" or ".m4a" or ".m4v" or ".pdf" or ".zip" or ".wav" || host.Contains("media") || host.Contains("download");
        }

        private static readonly System.Net.Http.HttpClient FileHttp = CreateFileHttp();

        private static System.Net.Http.HttpClient CreateFileHttp()
        {
            var http = new System.Net.Http.HttpClient { Timeout = System.Threading.Timeout.InfiniteTimeSpan };
            http.DefaultRequestHeaders.UserAgent.ParseAdd("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36");
            return http;
        }

        /// <summary>הורדה של קישור ישיר (בלי הדפדפן) לדיסק-און-קי, עם חלון התקדמות</summary>
        private async Task DownloadUrlAsync(string url)
        {
            var usb = UsbOrWarn();
            if (usb == null) return;
            System.Threading.Interlocked.Increment(ref _activeDownloads);
            DownloadsPanel.DownloadItem? item = null;
            string? target = null;
            using var cts = new System.Threading.CancellationTokenSource();
            using var gate = new System.Threading.ManualResetEventSlim(true); // סגור = מושהה
            try
            {
                using var response = await FileHttp.GetAsync(url, System.Net.Http.HttpCompletionOption.ResponseHeadersRead, cts.Token);
                response.EnsureSuccessStatusCode();
                var name = response.Content.Headers.ContentDisposition?.FileNameStar
                           ?? response.Content.Headers.ContentDisposition?.FileName?.Trim('"')
                           ?? Uri.UnescapeDataString(Path.GetFileName(new Uri(url).AbsolutePath));
                if (string.IsNullOrWhiteSpace(name)) name = "שיעור.mp4";
                name = string.Concat(name.Split(Path.GetInvalidFileNameChars()));
                target = FileDialogAssistant.UniquePath(usb, name);
                item = AddDownloadItem(Path.GetFileName(target));
                item.CancelRequested += () => cts.Cancel();
                item.PauseToggled += paused => { if (paused) gate.Reset(); else gate.Set(); };
                var total = response.Content.Headers.ContentLength ?? 0;
                App.LogInfo($"קול הלשון: הורדה ישירה אל {target}");

                await using (var input = await response.Content.ReadAsStreamAsync())
                await using (var output = File.Create(target))
                {
                    var buffer = new byte[81920];
                    long received = 0;
                    var lastUpdate = DateTime.MinValue;
                    int read;
                    while ((read = await input.ReadAsync(buffer, cts.Token)) > 0)
                    {
                        // מושהה - מחכים ל"המשך" (או לביטול)
                        if (!gate.IsSet) await Task.Run(() => gate.Wait(cts.Token));
                        await output.WriteAsync(buffer.AsMemory(0, read), cts.Token);
                        received += read;
                        if (DateTime.Now - lastUpdate > TimeSpan.FromMilliseconds(300))
                        {
                            lastUpdate = DateTime.Now;
                            item.Update(received, total);
                        }
                    }
                    item.Update(received, total);
                }
                App.LogInfo($"קול הלשון: ההורדה הסתיימה ({target})");
                item.Complete();
                ShowPopup($"ההורדה הסתיימה. הקובץ נשמר בדיסק-און-קי:\n{Path.GetFileName(target)}", isError: false);
            }
            catch (OperationCanceledException) when (cts.IsCancellationRequested)
            {
                App.LogInfo($"קול הלשון: ההורדה בוטלה ({target})");
                item?.Cancelled();
                if (target != null) { try { File.Delete(target); } catch { } }
            }
            catch (Exception ex)
            {
                App.LogError($"קול הלשון: הורדה ישירה נכשלה ({url})", ex);
                item?.Fail("ההורדה נכשלה");
                if (target != null) { try { File.Delete(target); } catch { } }
                ShowPopup("ההורדה נכשלה. אפשר לנסות שוב.", isError: true);
            }
            finally
            {
                System.Threading.Interlocked.Decrement(ref _activeDownloads);
            }
        }

        // ===== הודעות: בחלון קופץ בחזית המסך (נסגר לבד) =====
        private string? _lastPopup;
        private DateTime _lastPopupAt;

        private void ShowPopup(string text, bool isError)
        {
            Dispatcher.BeginInvoke(new Action(() =>
            {
                // אותה הודעה שוב ושוב (למשל דף שמנסה לעבור כמה פעמים) - פעם אחת בכמה שניות
                if (text == _lastPopup && DateTime.Now - _lastPopupAt < TimeSpan.FromSeconds(4)) return;
                _lastPopup = text;
                _lastPopupAt = DateTime.Now;
                _ = KioskMessageDialog.ShowTimedAsync(this, isError ? KioskMessageKind.Error : KioskMessageKind.Success,
                    isError ? "קול הלשון" : "ההורדה הסתיימה", text, 3);
            }));
        }

        // ===== הלשונית הצפה מעל החלון (כמו בעורך הטקסט) =====
        private readonly System.Collections.Generic.Dictionary<OverlayWindow, Window?> _adoptedTabs = new();

        private void AdoptTabs()
        {
            foreach (var tab in Application.Current.Windows.OfType<OverlayWindow>().ToList())
            {
                if (!tab.IsVisible || _adoptedTabs.ContainsKey(tab) || tab.Owner == this) continue;
                try
                {
                    _adoptedTabs[tab] = tab.Owner;
                    tab.Owner = this;
                }
                catch (Exception ex)
                {
                    _adoptedTabs.Remove(tab);
                    App.LogError("קול הלשון: העברת הלשונית מעל החלון נכשלה", ex);
                }
            }
            OverlayWindow.RaiseAllTabs();
        }

        private void ReleaseTabs()
        {
            foreach (var (tab, previous) in _adoptedTabs.ToList())
            {
                try
                {
                    if (tab.Owner == this) tab.Owner = previous != null && previous.IsLoaded ? previous : null;
                }
                catch (Exception ex)
                {
                    App.LogError("קול הלשון: החזרת הלשונית נכשלה", ex);
                }
            }
            _adoptedTabs.Clear();
        }
    }
}
