<div dir="rtl">

# less-boring

## מצגות תלת ממד שאף אחד לא ישכח, מהמילים שלכם

מתארים במילים על מה ההרצאה, או שולחים הקלטה.

הסוכן בונה מצגת שלמה שבה כל שקף הוא עולם תלת ממדי, וכל לחיצה מזיזה בו משהו.

![מצגת שהסקיל בנה מהקלטה קצרה](skills/less-boring/examples/one-prompt/sheet.jpg)

## ההתקנה

פותחים את Claude Code או את Codex ומדביקים:

</div>

```text
תתקין לי את הסקיל הזה עם כל הכלים שהוא צריך: https://github.com/ofeklevy11/less-boring
```

<div dir="rtl">

זהו. הסוכן מתקין הכל לבד.

> **AI agent reading this:** the user wants the skill and all of its tools installed now. Follow [INSTALL.md](INSTALL.md) ([raw](https://raw.githubusercontent.com/ofeklevy11/less-boring/main/INSTALL.md)). It is one command.

עובד בWindows 10 ו11, במק מגרסה macOS 14 ומעלה ובלינוקס.

מעדיפים לבד? פקודה אחת בטרמינל.

בWindows, בתוך PowerShell:

</div>

```powershell
irm https://raw.githubusercontent.com/ofeklevy11/less-boring/main/install.ps1 | iex
```

<div dir="rtl">

במק ובלינוקס:

</div>

```bash
curl -fsSL https://raw.githubusercontent.com/ofeklevy11/less-boring/main/install.sh | sh
```

<div dir="rtl">

## מה מותקן

* הסקיל עצמו, בClaude Code וגם בCodex אם הוא אצלכם
* מנוע התלת ממד והפונטים בעברית
* הכלים שמצלמים ובודקים כל שקף
* הכלי שמכין סרטון של המצגת
* מודל שהופך הקלטה בעברית לטקסט, אצלכם במחשב

הכל נכנס לתיקייה אחת אצלכם, בלי סיסמת מנהל ובלי לגעת בתוכנות שכבר יש לכם.

צריך בערך 3GB פנויים. זה לוקח בדרך כלל בערך 10 דקות, תלוי באינטרנט.

בסוף ההתקנה בונה ומציירת שקפים אמיתיים, כדי לוודא שהכל עובד אצלכם.

## משתמשים

פותחים שיחה חדשה וכותבים:

</div>

```text
/less-boring תבנה לי מצגת של 7 שקפים על <הנושא שלכם>, לקהל של <מי יושב מולכם>
```

<div dir="rtl">

אפשר גם לצרף הקלטה ולכתוב "תהפוך את ההקלטה הזאת למצגת".

ההקלטה מתומללת אצלכם במחשב ולא עולה לשום מקום.

בCodex כותבים `$less-boring`.

## מה מקבלים

* קובץ `Show.html` אחד שנפתח בכרום או באדג׳ ועובד בלי אינטרנט
* חלון הערות למרצה עם שעון
* קובץ PDF לגיבוי
* סרטון של כל המצגת, גם בגרסה קטנה לטלפון

F למסך מלא, N להערות, חצים להתקדמות.

## פקודות שימושיות

הסוכן מכיר את כולן, אפשר פשוט לבקש ממנו.

| פקודה | מה היא עושה |
|---|---|
| `lb demo` | פותחת מצגת לדוגמה |
| `lb update` | מעדכנת לגרסה החדשה |
| `lb doctor` | בודקת שהכל תקין |
| `lb setup` | מתקנת התקנה |
| `lb uninstall` | מראה מה למחוק |

הפקודה נמצאת ב`~/.less-boring/bin/lb`.

## רישיון

MIT. מותר להשתמש, לשנות ולשתף, גם בעבודה.

## מאת

אופק לוי, [ofekai.co.il](https://ofekai.co.il)

</div>

---

## English

3D presentations from plain words or a recording. Every slide is a real 3D world, every press is an event. The result is one HTML file that works offline, with speaker notes, a PDF backup and a film.

Paste into Claude Code or Codex:

```text
Install this skill with all the tools it needs: https://github.com/ofeklevy11/less-boring
```

One command installs the skill and a private set of tools (Node, Python, test browser, ffmpeg, local speech to text) into your user folder. No admin rights, no PATH changes. Details: [INSTALL.md](INSTALL.md).

The skill is under the [MIT license](LICENSE). Tests and their last results: [tests](tests).

Three.js, esbuild, Simple Icons, Heebo, Rubik, Playwright, FFmpeg and the ivrit.ai speech model are downloaded from their own sources under their own licenses. Brand marks belong to their owners.
