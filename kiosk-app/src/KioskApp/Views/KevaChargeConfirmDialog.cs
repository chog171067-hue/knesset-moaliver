using System;
using System.Linq;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Media;

namespace KioskApp.Views
{
    /// <summary>
    /// אישור חיוב מכרטיס הוראת הקבע: המשתמש מקליד את 4 הספרות האחרונות של הכרטיס (העמדה לא מציגה
    /// אותן), ובחשבון קיים גם את סיסמת הקיוסק. השרת בודק את שניהם (library-station-keva-charge).
    /// ShowDialog() == true ← Last4 ו-Password מלאים.
    /// </summary>
    public class KevaChargeConfirmDialog : Window
    {
        private static T Res<T>(string key) => (T)Application.Current.Resources[key];

        private readonly TextBox _last4;
        private readonly PasswordBox? _password;
        private readonly TextBlock _error;

        public string Last4 => _last4.Text.Trim();
        public string Password => _password?.Password ?? "";

        public KevaChargeConfirmDialog(decimal amount, bool isSignup)
        {
            Title = "אישור חיוב";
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

            var panel = new StackPanel { Width = 440 };
            panel.Children.Add(new TextBlock
            {
                Text = "אישור חיוב",
                FontFamily = Res<FontFamily>("KioskHeadingFont"),
                FontSize = 26,
                FontWeight = FontWeights.Bold,
                HorizontalAlignment = HorizontalAlignment.Center,
                Margin = new Thickness(0, 0, 0, 10)
            });
            panel.Children.Add(new TextBlock
            {
                Text = $"חיוב של {amount:0.##} ₪ מכרטיס האשראי של הוראת הקבע.\n" +
                       (isSignup ? "החשבון ייפתח, והסכום ייטען ליתרה." : "הסכום ייטען ליתרה שלך בעמדה."),
                FontSize = 17,
                TextWrapping = TextWrapping.Wrap,
                TextAlignment = TextAlignment.Center,
                Margin = new Thickness(0, 0, 0, 18)
            });

            panel.Children.Add(Label("הזן את 4 הספרות האחרונות של האשראי ממנו מתבצע החיוב החודשי לביהכנ\"ס"));
            _last4 = new TextBox
            {
                Style = Res<Style>("KioskTextBox"),
                MaxLength = 4,
                FlowDirection = FlowDirection.LeftToRight,
                FontSize = 22,
                TextAlignment = TextAlignment.Center,
                Margin = new Thickness(0, 0, 0, 14)
            };
            _last4.PreviewTextInput += (_, e) => e.Handled = !e.Text.All(char.IsDigit);
            DataObject.AddPastingHandler(_last4, (_, e) => e.CancelCommand());
            _last4.KeyDown += OnEnter;
            panel.Children.Add(_last4);

            if (!isSignup)
            {
                panel.Children.Add(Label("סיסמת הקיוסק שלך"));
                _password = new PasswordBox { Style = Res<Style>("KioskPasswordBox"), MaxLength = 20 };
                _password.KeyDown += OnEnter;
                panel.Children.Add(_password);
            }

            _error = new TextBlock
            {
                Foreground = Res<Brush>("KioskDangerBrush"),
                FontWeight = FontWeights.SemiBold,
                FontSize = 15,
                TextWrapping = TextWrapping.Wrap,
                TextAlignment = TextAlignment.Center,
                Margin = new Thickness(0, 12, 0, 0),
                Visibility = Visibility.Collapsed
            };
            panel.Children.Add(_error);

            var ok = new Button { Content = $"חיוב {amount:0.##} ₪", Style = Res<Style>("KioskPrimaryButton"), MinHeight = 48, MinWidth = 150, FontSize = 17, Margin = new Thickness(6, 0, 6, 0) };
            ok.Click += (_, _) => TryAccept();
            var cancel = new Button { Content = "ביטול", Style = Res<Style>("KioskSecondaryButton"), MinHeight = 48, MinWidth = 130, FontSize = 17, Margin = new Thickness(6, 0, 6, 0), IsCancel = true };
            cancel.Click += (_, _) => { DialogResult = false; };
            panel.Children.Add(new StackPanel
            {
                Orientation = Orientation.Horizontal,
                HorizontalAlignment = HorizontalAlignment.Center,
                Margin = new Thickness(0, 18, 0, 0),
                Children = { ok, cancel }
            });

            Content = new Border
            {
                Background = Res<Brush>("KioskCardBrush"),
                BorderBrush = Res<Brush>("KioskTanBrush"),
                BorderThickness = new Thickness(2),
                CornerRadius = new CornerRadius(20),
                Padding = new Thickness(30, 24, 30, 24),
                Margin = new Thickness(24),
                Child = panel,
                Effect = new System.Windows.Media.Effects.DropShadowEffect
                {
                    BlurRadius = 36,
                    ShadowDepth = 8,
                    Opacity = 0.22,
                    Color = Color.FromRgb(0x3E, 0x2F, 0x23)
                }
            };

            Loaded += (_, _) =>
            {
                var area = SystemParameters.WorkArea;
                Left = area.Left + (area.Width - ActualWidth) / 2;
                Top = area.Top + (area.Height - ActualHeight) / 2;
                _last4.Focus();
            };
        }

        private void OnEnter(object sender, KeyEventArgs e)
        {
            if (e.Key == Key.Enter) TryAccept();
        }

        private void TryAccept()
        {
            if (Last4.Length != 4)
            {
                ShowError("יש להקליד את 4 הספרות האחרונות של הכרטיס");
                _last4.Focus();
                return;
            }
            if (_password != null && _password.Password.Length == 0)
            {
                ShowError("יש להקליד את סיסמת הקיוסק");
                _password.Focus();
                return;
            }
            DialogResult = true;
        }

        private static TextBlock Label(string text) => new()
        {
            Text = text,
            TextWrapping = TextWrapping.Wrap,
            FontSize = 15,
            FontWeight = FontWeights.SemiBold,
            Margin = new Thickness(0, 0, 0, 5)
        };

        private void ShowError(string message)
        {
            _error.Text = message;
            _error.Visibility = Visibility.Visible;
        }
    }
}
