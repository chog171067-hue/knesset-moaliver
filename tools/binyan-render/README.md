# הדמיית הבניין לעמוד התקדמות הבנייה

יוצר את `assets/images/building-plan.webp`. מידות החזית, החלונות והדלתות נמצאות ב-`geo.py`.

הרצה מתוך התיקייה הזו (Python 3.13):

    pip install bpy numpy pillow
    python tex.py            # מרקם האבן
    python scene.py 100 64   # רינדור החזית
    python comp.py           # הרכבה עם הרחוב, השמיים והאנשים

אם משנים מידות ב-`geo.py`, יש לעדכן גם את קווי השרטוט ב-`assets/binyan.js`.
