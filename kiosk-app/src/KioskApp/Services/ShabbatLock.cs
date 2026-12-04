using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Threading.Tasks;
using KioskApp.Core.Models;

namespace KioskApp.Services
{
    /// <summary>
    /// נעילת העמדה בשבת ובחג: מהדלקת נרות ועד צאת השבת / החג (הזמנים מהשרת - library-station-shabbat).
    /// הזמנים נשמרים גם בקובץ במחשב, כך שהנעילה עובדת גם בלי אינטרנט. מתרענן כשהקיוסק עולה ואחר
    /// כך כל שעתיים.
    /// </summary>
    public static class ShabbatLock
    {
        private static readonly string CacheFile = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "KioskApp", "shabbat.json");

        private static List<ShabbatWindow> _windows = new();
        private static DateTime _lastRefresh = DateTime.MinValue;
        private static bool _loadedFromFile;
        private static bool _refreshing;

        private class CacheData
        {
            public bool Enabled { get; set; } = true;
            public List<ShabbatWindow> Windows { get; set; } = new();
        }

        private static bool _enabled = true;

        /// <summary>זמן הנעילה הנוכחי (null = לא נעול)</summary>
        public static ShabbatWindow? Current(DateTimeOffset? at = null)
        {
            EnsureLoaded();
            var now = at ?? DateTimeOffset.Now;
            return _enabled ? _windows.FirstOrDefault(w => w.Start <= now && now < w.End) : null;
        }

        /// <summary>הנעילה הבאה (שעוד לא התחילה)</summary>
        public static ShabbatWindow? Next(DateTimeOffset? at = null)
        {
            EnsureLoaded();
            var now = at ?? DateTimeOffset.Now;
            return _enabled ? _windows.Where(w => w.Start > now).OrderBy(w => w.Start).FirstOrDefault() : null;
        }

        /// <summary>מרענן מהשרת אם עברו שעתיים (או force). תקלה - נשארים עם מה ששמור</summary>
        public static async Task RefreshAsync(bool force = false)
        {
            EnsureLoaded();
            if (_refreshing || (!force && DateTime.Now - _lastRefresh < TimeSpan.FromHours(2))) return;
            _refreshing = true;
            try
            {
                var (enabled, windows) = await App.ApiClient.GetShabbatWindowsAsync();
                _enabled = enabled;
                _windows = windows;
                _lastRefresh = DateTime.Now;
                Save();
            }
            catch (Exception ex)
            {
                App.LogError("נעילת שבת: רענון הזמנים נכשל (משתמשים בשמורים)", ex);
                _lastRefresh = DateTime.Now - TimeSpan.FromHours(1.5); // ננסה שוב בעוד כחצי שעה
            }
            finally
            {
                _refreshing = false;
            }
        }

        private static void EnsureLoaded()
        {
            if (_loadedFromFile) return;
            _loadedFromFile = true;
            try
            {
                if (!File.Exists(CacheFile)) return;
                var data = JsonSerializer.Deserialize<CacheData>(File.ReadAllText(CacheFile));
                if (data == null) return;
                _enabled = data.Enabled;
                _windows = data.Windows ?? new List<ShabbatWindow>();
            }
            catch (Exception ex)
            {
                App.LogError("נעילת שבת: קריאת הזמנים השמורים נכשלה", ex);
            }
        }

        private static void Save()
        {
            try
            {
                Directory.CreateDirectory(Path.GetDirectoryName(CacheFile)!);
                File.WriteAllText(CacheFile, JsonSerializer.Serialize(new CacheData { Enabled = _enabled, Windows = _windows }));
            }
            catch (Exception ex)
            {
                App.LogError("נעילת שבת: שמירת הזמנים נכשלה", ex);
            }
        }

        /// <summary>התמונה של השבת / החג (Assets\holidays\X.jpg), או null</summary>
        public static System.Windows.Media.ImageSource? LoadImage(string name)
        {
            try
            {
                var safe = new string((name ?? "shabbat").Where(char.IsLetter).ToArray());
                if (safe.Length == 0) safe = "shabbat";
                var image = new System.Windows.Media.Imaging.BitmapImage();
                image.BeginInit();
                image.UriSource = new Uri($"pack://application:,,,/Assets/holidays/{safe}.jpg");
                image.CacheOption = System.Windows.Media.Imaging.BitmapCacheOption.OnLoad;
                image.EndInit();
                image.Freeze();
                return image;
            }
            catch
            {
                return null;
            }
        }
    }
}
