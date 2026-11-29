using System;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Threading;

namespace KioskApp.Views
{
    /// <summary>
    /// שעון (השעה האמיתית, HH:mm) - טקסט שמתעדכן לבד. טיימר אחד משותף לכל השעונים בעמדה.
    /// </summary>
    public class ClockText : TextBlock
    {
        private static DispatcherTimer? _timer;
        private static event Action? Tick;

        public ClockText()
        {
            FlowDirection = FlowDirection.LeftToRight;
            Update();
            Loaded += (_, _) => { Tick += Update; EnsureTimer(); Update(); };
            Unloaded += (_, _) => Tick -= Update;
        }

        private void Update() => Text = DateTime.Now.ToString("HH:mm");

        private static void EnsureTimer()
        {
            if (_timer != null) return;
            _timer = new DispatcherTimer { Interval = TimeSpan.FromSeconds(1) };
            _timer.Tick += (_, _) => Tick?.Invoke();
            _timer.Start();
        }
    }
}
