# less-boring | מצגות תלת־ממד ב-Claude Code
מאת אופק לוי

1. חלצו את הקובץ והעתיקו את תיקיית less-boring לתוך ~/.claude/skills/ כך שהקובץ יהיה ~/.claude/skills/less-boring/SKILL.md. ב-Windows תיקיית הבסיס היא %USERPROFILE%\.claude\skills.
2. התקינו Node.js 22 ומעלה עם npm. בהפעלה הראשונה נדרש אינטרנט להתקנת התלויות. המצגות נוצרות בתיקיית less-boring-decks בתיקיית הבית.
3. לבדיקות ולייצוא התקינו Python 3.11 עם החבילות הבאות והריצו את שתי הפקודות בנפרד.

    python -m pip install playwright pillow numpy
    python -m playwright install chromium

לסרטון דרוש גם FFmpeg ב-PATH. לתמלול מקומי דרושים FFmpeg, חבילת faster-whisper ומודל שמור מראש במטמון Hugging Face. לעברית המודל הוא ivrit-ai/whisper-large-v3-turbo-ct2. אפשר להתחיל מתיאור כתוב ללא תמלול.

4. פתחו שיחה חדשה ב-Claude Code ונסו למשל

    /less-boring בנה מצגת תלת־ממד בעברית בת חמישה שקפים על סוכני AI בענן למנהלי עסקים. הצג דוגמה אחת בכל שקף.

פתחו את Show.html בדפדפן עם WebGL2. F למסך מלא, N להערות המרצה והחצים למעבר בין השלבים.
