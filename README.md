# قاعدة بيانات جرد القنوات (نسخة تجريبية من بيانات حقيقية)

المصدر: جداول محادثة «منهجية جرد قنوات اليوتيوب» (قناة @alsayyed_ah).

## الملفات
- `channel_inventory.db`: قاعدة SQLite جاهزة (فيها بحث نصي FTS5 وعروض جاهزة).
- `schema.sql`: بنية الجداول والعروض والفهارس وحدها.
- `seed_dump.sql`: بنية + بيانات كاملة كأوامر SQL (للاستيراد إلى أي نظام).
- `data.json`: كل شيء بصيغة JSON لواجهة أمامية مباشرة.
- `csv/`: ملف CSV لكل جدول وعرض (UTF-8 مع BOM).

## الجداول
channels · series (قوائم التشغيل) · videos · books · tracks (المسارات ومعامل الجهد) · categories · importance_levels · statuses · tags · series_tracks · series_tags · video_tags · book_series

العروض: v_videos و v_series (للعرض والفلترة) و v_track_stats و v_year_stats (إحصاءات).

## المحتوى الحالي
120 سلسلة · 113 فيديو (المرحلتان 1 و2) · 17 كتاباً · 6 وسوم.

## أمثلة استعلامات
```sql
-- السلاسل المركزية بحسب صاحب القناة
SELECT title, category, playlist_url FROM v_series WHERE is_central=1;
-- فيديوهات الاستماع في الفجوات الأقصر من 5 دقائق
SELECT title, duration_min, watch_url FROM v_videos WHERE listen_in_gaps=1 AND duration_min<5 ORDER BY duration_min;
-- حلقات سلسلة بترتيب رقم الحلقة
SELECT episode_label,title FROM videos WHERE series_id=18 ORDER BY episode_label;
-- بحث نصي
SELECT v.title FROM video_fts f JOIN videos v ON v.id=f.rowid WHERE video_fts MATCH 'البخاري';
-- جهد المعالجة لكل مسار
SELECT * FROM v_track_stats;
```

## تنبيهات
- التواريخ نسبية («قبل X سنة»)؛ `approx_year` = 2026 − X تقريباً.
- ربط الفيديو بالسلسلة من العنوان فقط، والمسار والأهمية اقتراحات من العنوان والمدة.
- `core_idea` (الفكرة المحركة) فارغ حتى تُعالج الفيديوهات.
- معرّفات قوائم التشغيل نُسخت يدوياً من الجدول؛ تحقق منها قبل النشر. السلاستان 52 و54 و«علامات الساعة» (112) بلا معرّف.
- عدد الفيديوهات في كل سلسلة (`video_count`) كما في القائمة، أما `indexed_videos` فما فُهرس فعلاً هنا.
- المرحلة 3 وما بعدها (أحدث الفيديوهات) لم تُفهرس بعد.
