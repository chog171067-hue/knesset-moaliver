using System.Linq;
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
            Width = 380;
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

        /// <summary>יש הורדה שרצה עכשיו (לא מושהית ולא גמורה)</summary>
        public bool HasRunning => _items.Children.OfType<Border>().Any(b => b.Tag is DownloadItem d && d.IsRunning);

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
            private readonly Button _pauseButton;
            private readonly StackPanel _buttons;
            private DateTime _pausedAt;
            private TimeSpan _pausedTotal;
            private bool _done;
            public Border View { get; }
            public bool IsPaused { get; private set; }
            public bool IsRunning => !_done && !IsPaused;

            /// <summary>המשתמש לחץ "ביטול"</summary>
            public event Action? CancelRequested;
            /// <summary>המשתמש לחץ "השהיה" (true) או "המשך" (false)</summary>
            public event Action<bool>? PauseToggled;

            private static Button SmallButton(string text)
            {
                var b = new Button
                {
                    Content = text,
                    FontSize = 13,
                    FontWeight = FontWeights.SemiBold,
                    Padding = new Thickness(12, 4, 12, 4),
                    Margin = new Thickness(0, 0, 8, 0),
                    Cursor = System.Windows.Input.Cursors.Hand,
                    Foreground = Brushes.White,
                    Background = new SolidColorBrush(Color.FromRgb(0x3A, 0x47, 0x5C)),
                    BorderBrush = new SolidColorBrush(Color.FromRgb(0x5A, 0x67, 0x7C)),
                    Focusable = false
                };
                return b;
            }

            internal DownloadItem(DownloadsPanel panel, string fileName)
            {
                _panel = panel;
                _name = new TextBlock { Text = fileName, FontSize = 15, FontWeight = FontWeights.Bold, Foreground = Brushes.White, TextTrimming = TextTrimming.CharacterEllipsis };
                _bar = new ProgressBar
                {
                    Height = 12, Minimum = 0, Maximum = 100, Margin = new Thickness(0, 8, 0, 6), IsIndeterminate = true,
                    FlowDirection = FlowDirection.RightToLeft, // מתמלא מימין לשמאל
                    Foreground = new SolidColorBrush(Color.FromRgb(0xF2, 0xB8, 0x3B)),
                    Background = new SolidColorBrush(Color.FromRgb(0x4A, 0x55, 0x68)),
                    BorderThickness = new Thickness(0)
                };
                _detail = new TextBlock { FontSize = 13.5, Foreground = new SolidColorBrush(Color.FromRgb(0xE2, 0xE8, 0xF0)), Text = "מתחיל..." };
                var stack = new StackPanel();
                stack.Children.Add(new TextBlock { Text = "⬇ מוריד לדיסק-און-קי", FontSize = 13, Foreground = new SolidColorBrush(Color.FromRgb(0xF2, 0xB8, 0x3B)), FontWeight = FontWeights.Bold });
                stack.Children.Add(_name);
                stack.Children.Add(_bar);
                stack.Children.Add(_detail);

                _pauseButton = SmallButton("⏸ השהיה");
                _pauseButton.Click += (_, _) => SetPaused(!IsPaused);
                var cancel = SmallButton("✕ ביטול");
                cancel.Click += (_, _) =>
                {
                    if (_done) return;
                    _buttons!.IsEnabled = false;
                    CancelRequested?.Invoke();
                };
                _buttons = new StackPanel { Orientation = Orientation.Horizontal, Margin = new Thickness(0, 8, 0, 0) };
                _buttons.Children.Add(_pauseButton);
                _buttons.Children.Add(cancel);
                stack.Children.Add(_buttons);

                View = new Border
                {
                    Background = new SolidColorBrush(Color.FromRgb(0x1A, 0x23, 0x32)),
                    BorderBrush = new SolidColorBrush(Color.FromRgb(0xF2, 0xB8, 0x3B)),
                    BorderThickness = new Thickness(2.5),
                    CornerRadius = new CornerRadius(12),
                    Padding = new Thickness(14, 10, 14, 10),
                    Margin = new Thickness(0, 0, 0, 10),
                    Child = stack,
                    Effect = new System.Windows.Media.Effects.DropShadowEffect { BlurRadius = 20, ShadowDepth = 4, Opacity = 0.45, Color = Colors.Black }
                };
                View.Tag = this;
            }

            private void SetPaused(bool paused)
            {
                if (_done || paused == IsPaused) return;
                IsPaused = paused;
                if (paused) _pausedAt = DateTime.Now;
                else _pausedTotal += DateTime.Now - _pausedAt;
                _pauseButton.Content = paused ? "▶ המשך" : "⏸ השהיה";
                if (paused) _detail.Text = "⏸ מושהה - " + _detail.Text;
                PauseToggled?.Invoke(paused);
            }

            /// <summary>ההורדה הסתיימה (בכל דרך) - בלי כפתורים</summary>
            private void Finish()
            {
                _done = true;
                _buttons.Visibility = Visibility.Collapsed;
            }

            public void Cancelled()
            {
                _panel.Dispatcher.BeginInvoke(new Action(() =>
                {
                    Finish();
                    _bar.IsIndeterminate = false;
                    _bar.Value = 0;
                    _detail.Text = "ההורדה בוטלה";
                    _detail.Foreground = new SolidColorBrush(Color.FromRgb(0xCB, 0xD5, 0xE1));
                    RemoveLater(3);
                }));
            }

            private static string Mb(long bytes) => $"{bytes / 1024.0 / 1024.0:0.0} MB";

            /// <summary>עדכון ההתקדמות. total ≤ 0 = הגודל לא ידוע</summary>
            public void Update(long received, long total)
            {
                _panel.Dispatcher.BeginInvoke(new Action(() =>
                {
                    if (_done || IsPaused) return;
                    var elapsed = (DateTime.Now - _started - _pausedTotal).TotalSeconds;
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
                    Finish();
                    _bar.IsIndeterminate = false;
                    _bar.Value = 100;
                    _detail.Text = "✓ נשמר בדיסק-און-קי";
                    _detail.Foreground = new SolidColorBrush(Color.FromRgb(0x6E, 0xE7, 0x9A));
                    _bar.Foreground = new SolidColorBrush(Color.FromRgb(0x6E, 0xE7, 0x9A));
                    RemoveLater(8);
                }));
            }

            public void Fail(string reason)
            {
                _panel.Dispatcher.BeginInvoke(new Action(() =>
                {
                    Finish();
                    _bar.IsIndeterminate = false;
                    _detail.Text = "✕ " + reason;
                    _detail.Foreground = new SolidColorBrush(Color.FromRgb(0xFC, 0x8E, 0x8E));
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
