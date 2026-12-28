using System;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using System.Windows.Threading;

namespace KioskApp.Views
{
    /// <summary>
    /// חלונות ההורדה של קול הלשון: צפים בצד שמאל מעל הדף (אפשר להמשיך להשתמש בדף), אחד מתחת
    /// לשני - לכל הורדה חלון משלה, עם שם הקובץ, פס התקדמות, כמה ירד וכמה זמן נשאר.
    /// הורדה שהסתיימה נשארת כמה שניות עם "נשמר בדיסק-און-קי" ונעלמת.
    /// </summary>
    public class DownloadsPanel : Window
    {
        private static T Res<T>(string key) => (T)Application.Current.Resources[key];

        private readonly StackPanel _items = new();
        private readonly Window _owner;

        public DownloadsPanel(Window owner)
        {
            _owner = owner;
            Owner = owner;
            WindowStyle = WindowStyle.None;
            AllowsTransparency = true;
            Background = Brushes.Transparent;
            ShowInTaskbar = false;
            ShowActivated = false;
            ResizeMode = ResizeMode.NoResize;
            SizeToContent = SizeToContent.Height;
            Width = 360;
            FlowDirection = FlowDirection.RightToLeft;
            FontFamily = Res<FontFamily>("KioskBodyFont");
            Foreground = Res<Brush>("KioskTextBrush");
            Content = _items;
            Visibility = Visibility.Collapsed;
        }

        private void Place()
        {
            var area = SystemParameters.WorkArea;
            Left = area.Left + 20;
            Top = area.Top + 96; // מתחת לסרגל העליון של החלון
        }

        public DownloadItem Add(string fileName)
        {
            var item = new DownloadItem(this, fileName);
            _items.Children.Add(item.View);
            if (!IsVisible)
            {
                Place();
                Show();
            }
            return item;
        }

        internal void Remove(DownloadItem item)
        {
            _items.Children.Remove(item.View);
            if (_items.Children.Count == 0) Hide();
        }

        /// <summary>שורה (חלון קטן) של הורדה אחת</summary>
        public class DownloadItem
        {
            private readonly DownloadsPanel _panel;
            private readonly TextBlock _name;
            private readonly ProgressBar _bar;
            private readonly TextBlock _detail;
            private readonly DateTime _started = DateTime.Now;
            public Border View { get; }

            internal DownloadItem(DownloadsPanel panel, string fileName)
            {
                _panel = panel;
                _name = new TextBlock { Text = fileName, FontSize = 14, FontWeight = FontWeights.SemiBold, TextTrimming = TextTrimming.CharacterEllipsis };
                _bar = new ProgressBar { Height = 10, Minimum = 0, Maximum = 100, Margin = new Thickness(0, 6, 0, 4), IsIndeterminate = true, FlowDirection = FlowDirection.LeftToRight };
                _detail = new TextBlock { FontSize = 12.5, Foreground = Res<Brush>("KioskMutedBrush"), Text = "מתחיל..." };
                var stack = new StackPanel();
                stack.Children.Add(new TextBlock { Text = "⬇ מוריד לדיסק-און-קי", FontSize = 12, Foreground = Res<Brush>("KioskAccentBrush"), FontWeight = FontWeights.Bold });
                stack.Children.Add(_name);
                stack.Children.Add(_bar);
                stack.Children.Add(_detail);
                View = new Border
                {
                    Background = Res<Brush>("KioskCardBrush"),
                    BorderBrush = Res<Brush>("KioskTanBrush"),
                    BorderThickness = new Thickness(2),
                    CornerRadius = new CornerRadius(12),
                    Padding = new Thickness(14, 10, 14, 10),
                    Margin = new Thickness(0, 0, 0, 10),
                    Child = stack,
                    Effect = new System.Windows.Media.Effects.DropShadowEffect { BlurRadius = 14, ShadowDepth = 3, Opacity = 0.2, Color = Color.FromRgb(0x3E, 0x2F, 0x23) }
                };
            }

            private static string Mb(long bytes) => $"{bytes / 1024.0 / 1024.0:0.0} MB";

            /// <summary>עדכון ההתקדמות. total ≤ 0 = הגודל לא ידוע</summary>
            public void Update(long received, long total)
            {
                _panel.Dispatcher.BeginInvoke(new Action(() =>
                {
                    var elapsed = (DateTime.Now - _started).TotalSeconds;
                    if (total > 0)
                    {
                        _bar.IsIndeterminate = false;
                        _bar.Value = Math.Min(100, received * 100.0 / total);
                        var remaining = "";
                        if (received > 0 && elapsed > 1)
                        {
                            var secs = (total - received) / (received / elapsed);
                            remaining = secs >= 60 ? $" · נותרו כ-{Math.Ceiling(secs / 60)} דק'" : $" · נותרו כ-{Math.Max(1, Math.Ceiling(secs))} שנ'";
                        }
                        _detail.Text = $"{Mb(received)} מתוך {Mb(total)} ({_bar.Value:0}%){remaining}";
                    }
                    else
                    {
                        _detail.Text = $"{Mb(received)} ירדו";
                    }
                }));
            }

            public void Complete()
            {
                _panel.Dispatcher.BeginInvoke(new Action(() =>
                {
                    _bar.IsIndeterminate = false;
                    _bar.Value = 100;
                    _detail.Text = "✓ נשמר בדיסק-און-קי";
                    _detail.Foreground = Res<Brush>("KioskSuccessBrush");
                    RemoveLater(8);
                }));
            }

            public void Fail(string reason)
            {
                _panel.Dispatcher.BeginInvoke(new Action(() =>
                {
                    _bar.IsIndeterminate = false;
                    _detail.Text = "✕ " + reason;
                    _detail.Foreground = Res<Brush>("KioskDangerBrush");
                    RemoveLater(12);
                }));
            }

            private void RemoveLater(int seconds)
            {
                var timer = new DispatcherTimer { Interval = TimeSpan.FromSeconds(seconds) };
                timer.Tick += (_, _) => { timer.Stop(); _panel.Remove(this); };
                timer.Start();
            }
        }
    }
}
