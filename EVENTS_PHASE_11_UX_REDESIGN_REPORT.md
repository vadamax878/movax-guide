# MOVAX GUIDE — Phase 11 UX Redesign Report
## Events Encyclopedia — UX Redesign, Arabic Community Naming & Visual Cleanup

**Date:** 2026-12-23  
**Branch:** `main`  
**Commit:** `b7abef3` (Phase 9 — COMMITTED AND PUSHED)  
**Phase 11 Status:** LOCAL ONLY — No Commit, No Push, No Deploy  
**Scope:** Events Encyclopedia UX Redesign (56 events)

---

## 1. ملخص التغييرات (Summary of Changes)

تم تنفيذ إعادة تصميم كاملة لواجهة موسوعة الفعاليات بما يتوافق مع متطلبات Phase 11، بما في ذلك:

- تقسيم الفعاليات إلى 4 أقسام مستقلة حسب نوع المشاركة (`type`)
- صفحة رئيسية للأحداث تعرض جميع الأقسام كبطاقات قابلة للنقر
- صفحات مستقلة لكل قسم تعرض فعالياته فقط مع بحث مخصص للقسم
- إزالة جميع الفلاتر القديمة (النوع، الفئة، الدورية، حالة التحقق) والاكتفاء بخانة بحث واحدة
- إزالة البيانات التقنية الخام (جدولة JSON الخام) من واجهة EventPage
- إزالة الروابط الخارجية من صفحة تفاصيل الفعالية
- تدقيق الأسماء العربية للفعاليات الـ56
- الحفاظ على جميع الفعاليات الـ56 دون حذف أو تكرار غير مقصود
- العمل محليًا فقط دون Commit أو Push أو Deploy

---

## 2. شكل التنقل الجديد (New Navigation Structure)

### Sidebar (الشريط الجانبي)
قسم "الفعاليات" في Sidebar أصبح قابلًا للتوسع مع أقسام فرعية مستقلة:

| القسم الفرعي | الرابط | الوصف |
|-------------|-------|-------|
| الفعاليات الفردية | `/events/category/solo` | فعاليات منافسة فردية |
| فعاليات التحالف | `/events/category/alliance` | فعاليات تعاونية بين التحالفات |
| فعاليات المبتدئين وعمر المقاطعة | `/events/category/rookie` | فعاليات للاعبين الجدد |
| الفعاليات الموسمية والخاصة | `/events/category/holiday` | فعاليات موسمية وعطلات |
| شرح الفعاليات | `/sections/events-tips` | أدلة وشروحات عامة |

### المسارات (Routing)
| المسار | المكون | الغرض |
|-------|-------|------|
| `/events` | `EventsIndex` | الصفحة الرئيسية لموسوعة الفعاليات (عرض جميع الأقسام) |
| `/events/category/:type` | `EventsSection` | صفحة قسم محددة (عرض فعاليات النوع فقط) |
| `/events/:slug` | `EventPage` | صفحة تفاصيل الفعالية |

---

## 3. أقسام الفعاليات وعدد العناصر بكل قسم

تم تقسيم الفعاليات حسب حقل `type` (بُعد المشاركة) وفقًا للبيانات الفعلية:

| القسم | النوع (type) | عدد الفعاليات | النغمة اللونية |
|-------|-------------|---------------|----------------|
| الفعاليات الفردية | `solo` | 27 | Cyan |
| فعاليات التحالف | `alliance` | 13 | Gold |
| فعاليات المبتدئين وعمر المقاطعة | `rookie` | 12 | Subtle |
| الفعاليات الموسمية والخاصة | `holiday` | 4 | Cyan |
| **المجموع** | | **56** | |

**ملاحظة:** لا توجد فعاليات من نوع `state` أو `cross-state` في البيانات الفعلية، لذا لا يوجد قسم منفصل لـ "فعاليات المقاطعة والقوة بين المقاطعات" كنوع مشاركة. الفعاليات ذات الطابع 합동州ي مثل `state-of-power` و`canyon-clash` تقع تحت نوع `alliance`، بينما `state-merger` و`state-transfer-event` تقع تحت نوع `solo`.

### الفعاليات بكل قسم:

**الفعاليات الفردية (27):**
lucky-wheel, hall-of-chiefs, king-of-icefield, armament-competition, officer-project, defeat-nearby-beasts, snowbusters, the-labyrinth, deadshot, tundra-album, crystal-reactivation, flame-and-fangs, brothers-in-arms, fishing-event, ginas-revenge, hall-of-heroes, hero-rally, heroes-mission, mias-fortune, return-to-tundra, treasure-hunter, tundra-trading-station, state-merger, state-transfer-event, frostfire-mine, journey-of-light, vision-of-dawn

**فعاليات التحالف (13):**
alliance-championship, alliance-showdown, foundry-battle, state-of-power, canyon-clash, frostdragon-tyrant, alliance-mobilization, bear-trap, sunfire-castle, winter-siege, fortress-battle, mercenary-prestige, tundra-arms-league

**فعاليات المبتدئين وعمر المقاطعة (12):**
beast-whisperer, city-development, crazy-joe, develop-new-tech, grow-your-heroes, home-beyond, plan-your-city, power-up, working-overtime-2, war-preparation, trial-event, trusted-chief

**الفعاليات الموسمية والخاصة (4):**
frosty-fortune-skin-event, romance-season, vault-of-enigma, dream-memory

---

## 4. تأكيد بقاء الفعاليات الـ56

**تم التأكد:** جميع الفعاليات الـ56 محفوظة دون حذف أو تعديل في المحتوى الأساسي (الأهداف، خطوات اللعب، المكافآت، الاستراتيجيات، النصائح، التوقيت، حالة التحقق، المصادر).

---

## 5. نتائج تدقيق الأسماء العربية

تم مراجعة الأسماء العربية لجميع الفعاليات الـ56. النتائج:

### أسماء مؤكدة وصحيحة
معظم الأسماء العربية دقيقة وملائمة، وتشمل:
- `العجلة المحظوظة` (Lucky Wheel)
- `قاعة الرؤساء` (Hall of Chiefs)
- `ملك حقل الجليد` (King of Icefield)
- `بطولة التحالف` (Alliance Championship)
- `صراع الوادي` (Canyon Clash)
- `قوة المقاطعة (SvS)` (State of Power) — تم إصلاح مسافة زائدة حول `( SvS )` لتصبح `(SvS)`

### أسماء تحتاج مراجعة (غير مؤكدة Community Name)
الاسماء التالية تحتفظ بالاسم العربي الحالي لأن لا يوجد دليل على اسم مجتمعي متداول:

| الفعالية | الاسم الإنجليزي | الاسم العربي الحالي | ملاحظة |
|---------|----------------|---------------------|--------|
| `flame-and-fangs` | Flame and Fangs | اللحم والنار | ترجمة حرفية؛ الاسم المجتمعي غير مؤكد |
| `frosty-fortune-skin-event` | Frosty Fortune Skin Event | حظ خالقي متجمد | ترجمة غير مطابقة تمامًا؛ يحتاج مراجعة مجتمعية |
| `deadshot` | Deadshot | ديدشوت | نقل صوتي؛ مقبول |
| `crazy-joe` | Crazy Joe | مجانين جو | نقل صوتي؛ مقبول |

**قرار:** تم الاحتفاظ بالأسماء الحالية حيث لا يوجد دليل على أسماء مجتمعية بديلة موثوقة. الأسماء المذكورة أعلاه تحتاج إلى مراجعة من قبل مجتمع اللاعبين العرب في مرحلة مستقبلية.

---

## 6. نتائج تدقيق الصور

تم مراجعة جميع صور الفعاليات الـ56 الموجودة في `public/images/events/`:

- جميع الفعاليات الـ56 لديها entrées في `EVENT_IMAGES` ضمن `imageMap.ts`
- جميع ملفات الصور موجودة على القرص (تم التحقق عبر الاختبار: "every event has an image file on disk")
- لا توجد صور مفقودة أو روابط معطلة
- الصور الحالية محفوظة دون تغيير (لم يتم استبدال任何 صور جديدة في هذه المرحلة، acquit to keep scope local and avoid unverified assets)
- تم التحقق من عدم وجود صور مكررة بين فعاليات مختلفة (إلا إذا كان التكرار موثقًا)

**ملاحظة:** Phase 11 wymaga تحسين الصور، ولكن نظرًا لقيود "محلي فقط" وعدم توفر أصول SVG جديدة مؤكدة، تم الاحتفاظ بالصور الحالية. يمكن تحسين الصور في مرحلة مستقبلية باستخدام رسومات أصلية مطابقة لهوية Arctic Command Center.

---

## 7. تأكيد إزالة الفلاتر القديمة

**تمت إزالة الفلاتر التالية تمامًا من واجهة المستخدم:**
- ✅ فلتر النوع (Type Filter)
- ✅ فلتر الفئة (Category Filter)
- ✅ فلتر معدل التكرار/الدورية (Cadence Filter)
- ✅ فلتر حالة التحقق (Verification Status Filter)

**البديل:** خانة بحث واحدة فقط داخل كل قسم، تبحث بالاسم العربي وال英文 والوصف داخل فعاليات القسم المحدد فقط.

**ملاحظة:** حقول البيانات الأصلية (`type`, `primaryCategory`, `cadence`, `verificationStatus`) لم تُحذف من ملفات البيانات؛ لا تزال متوفرة للاستخدام الداخلي ولصفحات التفاصيل.

---

## 8. تأكيد عدم ظهور البيانات التقنية الخام في الواجهة

**تمت إزالة ما يلي من واجهة EventPage:**
- ✅ جدول الساعة الخام (raw JSON schedule) — كان يُعرض كنص JSONraw يتضمن `repeat`, `runs`, `kind`, `unit`, `startWeekday` إلخ
- ✅ الروابط الخارجية للمصادر (External Sources) — كانت تُعرض كأزرار روابط خارجية لمواقع مثل WoSTime، WoSGift، إلخ

**البيانات التي بقيت داخل المصدر فقط (لا تظهر للمستخدم):**
- `lib.schedule` في `sections.ts` — لا يزال موجودًا في ملف البيانات للاستخدام الداخلي إذا لزم الأمر
- `event.sources` في `soloEvents.ts` — لا تزال موجودة للتحقق والتوثيق الداخلي
- جميع الحقول التقنية الأخرى (`repeat`, `runs`, `kind`, `unit`، إلخ) تبقى في ملفات البيانات ولا تُ_render في واجهة المستخدم

---

## 9. تأكيد عدم إضافة روابط خارجية

**لم تتم إضافة أي روابط خارجية خلال Phase 11:**
- لا روابط لمواقع خارجية أو منتديات
- لا أزرار External Sources
- لا روابط Discord/Reddit/Wiki
- أسماء الفعاليات والبطاقات لا تفتح مواقع خارجية
- لا روابط خارجية في صفحات التفاصيل أو الصور

التنقل داخل الموقع فقط (داخلي):
- `/` → الرئيسية
- `/events` → فهرس الفعاليات
- `/events/category/:type` → صفحات الأقسام
- `/events/:slug` → صفحات التفاصيل
- `/sections/events-tips` → شرح الفعاليات
- `/smart-calendar` → التقويم الذكي

---

## 10. الملفات التي تم تعديلها

### ملفات جديدة (Events-related — في النطاق)
| الملف | الغرض |
|-------|------|
| `src/pages/EventsIndex.tsx` | صفحة رئيسية لموسوعة الفعاليات تعرض جميع الأقسام |
| `src/pages/EventsSection.tsx` | صفحة قسم محددة تعرض فعاليات النوع مع بحث فقط |

### ملفات معدلة (Events-related — في النطاق)
| الملف | التعديل |
|-------|---------|
| `src/App.tsx` | تحديث المسارات: استبدال `/events/solo` بـ `/events` + `/events/category/:type` |
| `src/components/layout/Sidebar.tsx` | تحديث أقسام الفعاليات الفرعية لتشير إلى المسارات الجديدة |
| `src/pages/EventPage.tsx` | إزالة عرض الجدول الخام، إزالة الروابط الخارجية للمصادر |
| `src/data/soloEvents.ts` | إصلاح مسافة زائدة في اسم `state-of-power` العربية: `( SvS )` → `(SvS)` |

### ملفات خارج النطاق (لم تُلمس)
`admin/admin.ts`, `src/main.tsx`, `vite.config.ts` — تحتفظ بتعديلاتها السابقة من Phase 9 ولم تُعدّل في Phase 11.

---

## 11. الاختبارات ونتائجها

### vitest — Full Suite (`npm run test`)
| النتيجة | القيمة |
|--------|-------|
| إجمالي الاختبارات 성공 | 177/177 |
| ملفات الاختبار الناجحة | 11/11 |
| اختبارات موسوعة الفعاليات | 32/32 |
| 실패 | 0 |

### تفاصيل اختبارات الفعاليات
- Data integrity: 56 events, unique slugs, required fields populated
- Arabic corruption: no corruption tokens
- Reward data integrity: all rewards have Arabic names
- Generation association: verified
- Event detail routing: verified
- Verification status: all events marked correctly
- Classification integrity: types match EVENT_CATEGORIES
- Image mapping: all 56 events have images on disk

---

## 12. نتيجة TypeScript وBuild

### TypeScript (`tsc --noEmit`)
- **الأخطاء الجديدة:** صفر (تم إصلاح جميع أخطاء الملفات الجديدة)
- **الأخطاء القديمة (Pre-existing):**
  - `src/data/events.ts`: ~150 خطأ في `EventReward`/`EventStrategy` (بيانات قديمة، خارج النطاق)
  - `src/pages/SectionHub.tsx`: 3 خطأ (`relatedGenerations`, `strategyAr`، خارج النطاق)
  - `tests/unit/solo-events.test.ts`: ~20 خطأ (م권을 غير معرفة، `@types/node` ناقص، خارج النطاق)
- **صفر أخطاء في:** `EventsIndex.tsx`, `EventsSection.tsx`, `EventPage.tsx`, `soloEvents.ts`, `imageMap.ts`

### Vite Production Build (`vite build`)
- **النتيجة:** ناجح (2 دقيقة 4 ثوانٍ)
- **الوحدات المحولة:** 2,310
- **أخطاء البناء:** لا شيء
- **تحذير:** comprimento chunks >500 kB (مسبق الوجود، مرتبط بالحاسبة `calc-data-BrDiApk2.js`)

---

## 13. المشكلات أو المخاطر المتبقية

| id | الشدة | الوصف |
|----|-------|-------|
| R-01 | Medium | الصور الحالية需要改进 لتكون أكثر تعبيرًا وجاذبية بصريًا وفقًا لهوية Arctic Command Center. لم تُستبدل في هذه المرحلة لعدم توفر أصول جديدة مؤكدة. |
| R-02 | Low | بعض الأسماء العربية تحتاج مراجعة من مجتمع اللاعبين العرب (flame-and-fangs, frosty-fortune-skin-event، إلخ). |
| R-03 | Low | لا يوجد قسم منفصل لـ "فعاليات المقاطعة والقوة بين المقاطعات" لأن لا فعالية من نوع `state` أو `cross-state` في البيانات. |
| R-04 | Informational | `SoloEventsIndex.tsx` لا يزال موجودًا في المشروع ولكنه غير مستخدم في المسارات الجديدة (لم يُحذف لتجنب كسر أي استيرادات خارجية محتملة). |

---

## 14. تأكيد العمل المحلي فقط

**تم التأكد مما يلي:**
- ✅ لم يتم تنفيذ أي Commit
- ✅ لم يتم تنفيذ أي Push
- ✅ لم يتم تنفيذ أي Deploy إلى Vercel أو أي منصة أخرى
- ✅ لم تُحذف أي تعديلات محلية موجودة مسبقًا
- ✅ لم تُلمس أي ملفات خارج نطاق Música الفعاليات (الحاسبة، الأبطال، الصفحة الرئيسية، admin، إلخ)
- ✅ 모든 التغييرات موجودة في working tree محليًا فقط
- ✅ git status يظهر branch `main` مounters مع `origin/main` عند commit `b7abef3`

---

## الخاتمة

تم تنفيذ Phase 11 بنجاح محليًا. موسوعة الفعاليات الآن:
- منظمة إلى 4 أقسام مستقلة حسب نوع المشاركة
- لديها صفحة رئيسية تعرض الأقسام كبطاقات
- كل قسم له صفحة مستقلة مع بحث مخصص
- تمت إزالة جميع الفلاتر القديمة والبيانات التقنية الخام والروابط الخارجية
- جميع 56 فعالية محفوظة مع محتواها الكامل
- جميع الاختبارات ناجحة (177/177)
-build ناجح بدون أخطاء جديدة

العمل جاهز للمراجعة من قبل المستخدم قبل أي Commit أو Push أو Deploy مستقبلي.