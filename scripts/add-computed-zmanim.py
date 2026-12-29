"""מוסיף ל-assets/zmanim.json שני זמנים שמחושבים לפי מיקום השמש בבני ברק (לא מהקובץ שנקנה):

  shmaMga       סוף זמן ק"ש למג"א: רבע היום, מעלות 19.8 עד צאת 19.8 (שמש 19.8 מעלות מתחת לאופק)
  minchaGedola  המאוחר מבין חצי שעה קבועה וחצי שעה זמנית אחרי חצות היום

השיטות נקבעו לפי לוח עתים לבינה: 26.6.2027 - 08:13 / 13:19, 2.1.2027 - 08:25 / 12:14 (נבדק למטה).
כמו בשאר הלוח, השניות נחתכות. להריץ מחדש אחרי הוספת שנה חדשה ללוח:
  python3 scripts/add-computed-zmanim.py
"""
import datetime as D
import json
import math
from zoneinfo import ZoneInfo

PATH = 'assets/zmanim.json'
LAT, LON = 32.0807, 34.8338
TZ = ZoneInfo('Asia/Jerusalem')
r, d = math.radians, math.degrees
def sun(jd):
    T=(jd-2451545)/36525;L=(280.46646+T*(36000.76983+T*.0003032))%360;M=357.52911+T*(35999.05029-.0001537*T);e=.016708634-T*(.000042037+.0000001267*T)
    C=math.sin(r(M))*(1.914602-T*(.004817+.000014*T))+math.sin(r(2*M))*(.019993-.000101*T)+math.sin(r(3*M))*.000289
    om=125.04-1934.136*T;lam=L+C-.00569-.00478*math.sin(r(om));ob=23+(26+(21.448-T*(46.815+T*(.00059-T*.001813)))/60)/60+.00256*math.cos(r(om))
    dec=d(math.asin(math.sin(r(ob))*math.sin(r(lam))));y=math.tan(r(ob/2))**2
    eq=4*d(y*math.sin(2*r(L))-2*e*math.sin(r(M))+4*e*y*math.sin(r(M))*math.cos(2*r(L))-.5*y*y*math.sin(4*r(L))-1.25*e*e*math.sin(2*r(M)));return dec,eq
def at(iso,ang,sgn):  # local minutes
    y,m,dd=map(int,iso.split('-'));jd0=D.date(y,m,dd).toordinal()+1721424.5;t=720-4*LON
    off=D.datetime(y,m,dd,12,tzinfo=TZ).utcoffset().total_seconds()/60
    for _ in range(4):
        dec,eq=sun(jd0+t/1440);ha=0 if sgn==0 else d(math.acos(math.cos(r(90+ang))/(math.cos(r(LAT))*math.cos(r(dec)))-math.tan(r(LAT))*math.tan(r(dec))))
        t=720-4*(LON-sgn*ha)-eq if sgn else 720-4*LON-eq
    return t+off


def hm(t):
    return '%02d:%02d' % (int(t) // 60, int(t) % 60)


def shma_mga(iso):
    start, end = at(iso, 19.8, -1), at(iso, 19.8, 1)
    return hm(start + (end - start) / 4)


def mincha_gedola(iso):
    rise, sset, noon = at(iso, .833, -1), at(iso, .833, 1), at(iso, 0, 0)
    return hm(noon + max(30, (sset - rise) / 24))


for iso, expected in {'2027-06-26': ('08:13', '13:19'), '2027-01-02': ('08:25', '12:14')}.items():
    assert (shma_mga(iso), mincha_gedola(iso)) == expected, iso

data = json.load(open(PATH, encoding='utf-8'))
for iso, day in data['days'].items():
    day['shmaMga'] = shma_mga(iso)
    day['minchaGedola'] = mincha_gedola(iso)
note = ' סוזק"ש מג"א (19.8 מעלות) ומנחה גדולה: חישוב של האתר, ראו scripts/add-computed-zmanim.py.'
if note not in data['source']:
    data['source'] += note
json.dump(data, open(PATH, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
