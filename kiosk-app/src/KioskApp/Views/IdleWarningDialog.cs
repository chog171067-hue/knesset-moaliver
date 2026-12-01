using System;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using System.Windows.Shapes;
using System.Windows.Threading;

namespace KioskApp.Views
{
    /// <summary>
    /// "החשבון יתנתק בעוד XX שניות" - אחרי זמן בלי פעילות. "הישאר" סוגר את ההתראה; "ניתוק" מתנתק
    /// מיד. סביב כפתור "ניתוק" פס אדום שמתמלא עד הניתוק. Result: true = לנתק, false = הישאר.
    /// </summary>
    public class IdleWarningDialog : Window
    {
        private static T Res<T>(string key) => (T)Application.Current.Resources[key];

        private readonly DateTime _deadline;
        private readonly TimeSpan _total;
        private readonly DispatcherTimer _timer = new() { Interval = TimeSpan.FromMilliseconds(50) };
        private readonly TextBlock _message;
        private readonly Rectangle _ring;
        private readonly Button _logout;
        private const double RingThickness = 5;

        /// <summary>נסגר: true = לנתק (נגמר הזמן / "ניתוק"), false = "הישאר"</summary>
        public event Action<bool>? Finished;
        private bool _done;

        public IdleWarningDialog(int seconds, bool editorHasText = false)
        {
            _total = TimeSpan.FromSeconds(Math.Max(5, seconds));
            _deadline = DateTime.Now + _total;

            Title = "אין פעילות בעמדה";
            FlowDirection = FlowDirection.RightToLeft;
            WindowStartupLocation = WindowStartupLocation.CenterScreen;
            ResizeMode = ResizeMode.NoResize;
            SizeToContent = SizeToContent.WidthAndHeight;
            WindowStyle = WindowStyle.None;
            AllowsTransparency = true;
            Background = Brushes.Transparent;
            Topmost = true;
            ShowInTaskbar = false;
            FontFamily = Res<FontFamily>("KioskBodyFont");
            Foreground = Res<Brush>("KioskTextBrush");

            var panel = new StackPanel { Width = 460 };
            panel.Children.Add(new TextBlock
            {
                Text = "האם אתם עדיין כאן?",
                FontFamily = Res<FontFamily>("KioskHeadingFont"),
                FontSize = 28,
                FontWeight = FontWeights.Bold,
                HorizontalAlignment = HorizontalAlignment.Center,
                Margin = new Thickness(0, 0, 0, 10)
            });
            _message = new TextBlock
            {
                FontSize = 18,
                TextWrapping = TextWrapping.Wrap,
                TextAlignment = TextAlignment.Center,
                Margin = new Thickness(0, 0, 0, 24)
            };
            panel.Children.Add(_message);
            if (editorHasText)
            {
                // הטקסט בעורך נמחק בניתוק - אזהרה בולטת, כדי שמי שעוצר לחשוב לא יאבד אותו
                _message.Margin = new Thickness(0, 0, 0, 10);
                panel.Children.Add(new TextBlock
                {
                    Text = "שימו לב: בניתוק, הטקסט שבעורך יימחק.\nכדי לשמור אותו - \"הישאר\", ואז \"שמירה להתקן USB\".",
                    FontSize = 17,
                    FontWeight = FontWeights.Bold,
                    Foreground = Res<Brush>("KioskDangerBrush"),
                    TextWrapping = TextWrapping.Wrap,
                    TextAlignment = TextAlignment.Center,
                    Margin = new Thickness(0, 0, 0, 24)
                });
            }

            var stay = new Button
            {
                Content = "הישאר",
                Style = Res<Style>("KioskPrimaryButton"),
                MinHeight = 54,
                MinWidth = 170,
                FontSize = 19,
                Margin = new Thickness(12, 0, 12, 0),
                IsDefault = true
            };
            stay.Click += (_, _) => Finish(false);

            _logout = new Button
            {
                Content = "ניתוק",
                Style = Res<Style>("KioskSecondaryButton"),
                MinHeight = 54,
                MinWidth = 170,
                FontSize = 19
            };
            _logout.Click += (_, _) => Finish(true);

            // פס אדום מסביב לכפתור "ניתוק", שמתמלא עם הזמן
            _ring = new Rectangle
            {
                Stroke = Res<Brush>("KioskDangerBrush"),
                StrokeThickness = RingThickness,
                RadiusX = 16,
                RadiusY = 16,
                IsHitTestVisible = false,
                StrokeDashCap = PenLineCap.Flat,
                Margin = new Thickness(-RingThickness - 2)
            };
            var logoutHolder = new Grid { Margin = new Thickness(12, 0, 12, 0) };
            logoutHolder.Children.Add(_logout);
            logoutHolder.Children.Add(_ring);

            panel.Children.Add(new StackPanel
            {
                Orientation = Orientation.Horizontal,
                HorizontalAlignment = HorizontalAlignment.Center,
                Margin = new Thickness(0, 0, 0, 8),
                Children = { stay, logoutHolder }
            });

            Content = new Border
            {
                Background = Res<Brush>("KioskCardBrush"),
                BorderBrush = Res<Brush>("KioskTanBrush"),
                BorderThickness = new Thickness(2),
                CornerRadius = new CornerRadius(20),
                Padding = new Thickness(32, 26, 32, 26),
                Margin = new Thickness(24),
                Child = panel,
                Effect = new System.Windows.Media.Effects.DropShadowEffect
                {
                    BlurRadius = 36,
                    ShadowDepth = 8,
                    Opacity = 0.25,
                    Color = Color.FromRgb(0x3E, 0x2F, 0x23)
                }
            };

            _timer.Tick += (_, _) => UpdateCountdown();
            Loaded += (_, _) =>
            {
                var area = SystemParameters.WorkArea;
                Left = area.Left + (area.Width - ActualWidth) / 2;
                Top = area.Top + (area.Height - ActualHeight) / 2;
                UpdateCountdown();
                _timer.Start();
                stay.Focus();
            };
            Closed += (_, _) =>
            {
                _timer.Stop();
                if (!_done) { _done = true; Finished?.Invoke(false); }
            };
        }

        private void UpdateCountdown()
        {
            var left = _deadline - DateTime.Now;
            if (left <= TimeSpan.Zero)
            {
                Finish(true);
                return;
            }
            var secs = (int)Math.Ceiling(left.TotalSeconds);
            _message.Text = $"לא הייתה פעילות בעמדה כבר זמן מה.\nהחשבון יתנתק בעוד {secs} שניות.";

            // החלק של המסגרת שמולא - לפי הזמן שעבר. אורך הקו ב-StrokeDashArray נמדד ביחידות של עובי הקו
            var w = _ring.ActualWidth - RingThickness;
            var h = _ring.ActualHeight - RingThickness;
            if (w <= 0 || h <= 0) return;
            var perimeter = 2 * (w + h);
            var fraction = 1 - left.TotalMilliseconds / _total.TotalMilliseconds;
            var filled = Math.Max(0.001, perimeter * fraction / RingThickness);
            _ring.StrokeDashArray = new DoubleCollection { filled, perimeter / RingThickness + 10 };
        }

        private void Finish(bool logout)
        {
            if (_done) return;
            _done = true;
            _timer.Stop();
            Finished?.Invoke(logout);
            Close();
        }
    }
}
