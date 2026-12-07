import type { Messages } from "./messages.js";

const plurals = new Intl.PluralRules("ar");
const rows = { zero: "لا توجد صفوف محددة", one: "تم تحديد صف واحد", two: "تم تحديد صفّين", few: "صفوف محددة", many: "صفًا محددًا", other: "صف محدد" };
const isolate = (value: string) => `\u2068${value}\u2069`;

export const ar: Messages = {
  common: { apply: "تطبيق", close: (title) => `إغلاق ${isolate(title)}`, clearSearch: "مسح البحث", noMatches: "لا توجد حقول مطابقة", noFields: "لا توجد حقول متاحة", remove: "إزالة", retry: "إعادة المحاولة" },
  pagination: { label: "صفحات الجدول", previous: "الصفحة السابقة", next: "الصفحة التالية", page: (n) => `الصفحة ${n}`, range: (first, last, total) => `${first === 0 ? "0" : isolate(`${first}–${last}`)} من ${total}`, empty: "لا توجد نتائج (0)" },
  settings: {
    label: "الإعدادات", columns: "الأعمدة الظاهرة", limit: "عدد الصفوف في الصفحة", layout: "التخطيط",
    singleLine: "عرض نص الخلايا في سطر واحد", verticalLines: "إظهار الخطوط العمودية",
    back: "العودة إلى الإعدادات", required: (field) => `${isolate(field)} · مطلوب`,
  },
  sorting: {
    label: "الترتيب", applied: (n) => `الترتيب، عدد القواعد المطبّقة: ${n}`, rules: "قواعد الترتيب", by: "الترتيب حسب", about: "حول الترتيب",
    multiHint: "تُطبّق قواعد الترتيب بحسب ترتيبها في القائمة. أزل الحقل وأعد إضافته لتغيير أولويته.", singleHint: "يمكن الترتيب حسب حقل واحد فقط في كل مرة.", fieldHint: "اختر حقلًا ثم حدّد اتجاه الترتيب.",
    back: "العودة إلى الترتيب", backRules: "العودة إلى قواعد الترتيب", search: "البحث في حقول الترتيب", fields: "حقول الترتيب", direction: "اتجاه الترتيب", ascending: "تصاعدي", descending: "تنازلي", order: "تسلسل قواعد الترتيب المطبّقة",
    directionFor: (field, direction) => `${isolate(field)}: ${direction}`, remove: (field) => `إزالة الترتيب حسب ${isolate(field)}`, priority: (rank, direction) => `أولوية الترتيب ${rank}، ${direction}`,
    add: "+ إضافة ترتيب", changeField: "تغيير الحقل", clear: "مسح الكل",
  },
  filters: {
    label: "عوامل التصفية", applied: (n) => `عوامل التصفية، عدد القواعد المطبّقة: ${n}`, builder: "منشئ عوامل التصفية", match: "مطابقة القواعد", all: "مطابقة جميع القواعد", any: "مطابقة أي قاعدة",
    rule: (n, field) => `القاعدة ${n}: ${isolate(field)}`, ruleOptions: (n) => `خيارات القاعدة ${n}`, options: "خيارات القاعدة", duplicate: "تكرار", negate: "عكس الشرط", add: "+ إضافة عامل تصفية", clear: "مسح",
    fieldLabel: (s) => `الحقل: ${isolate(s)}`, operatorLabel: (s) => `الشرط: ${isolate(s)}`, valueLabel: (s) => `القيمة: ${isolate(s)}`, title: (field, operator) => `${isolate(field)}: ${isolate(operator)}`,
    by: "التصفية حسب", operators: "شروط التصفية", value: "قيمة التصفية", backFields: "العودة إلى الحقول", backOperators: "العودة إلى الشروط", search: "البحث في الحقول", fields: "حقول التصفية",
    enterText: "أدخل نصًا", number: "الرقم المطلوب للتصفية", min: "الحد الأدنى", max: "الحد الأقصى", decrement: "تقليل القيمة", increment: "زيادة القيمة", choose: "اختيار قيمة", placeholder: "اختر قيمة", chooseMany: "اختر القيم",
    boolean: "القيمة المنطقية", true: "صحيح", false: "خطأ", relative: "تواريخ نسبية", presets: "عوامل تصفية مسبقة", clearPreset: (s) => `مسح ${isolate(s)}`,
    loadingOptions: "جارٍ تحميل الخيارات…", optionsFailed: "تعذّر تحميل الخيارات", searchOptions: "البحث في الخيارات", optionsList: "الخيارات", noOptions: "لا توجد خيارات مطابقة", loadMore: "تحميل المزيد", clearChoiceSelection: "إلغاء التحديد", unavailable: (s) => `${isolate(s)} · غير موجود في هذه النتائج`,
  },
  date: { range: "نطاق التاريخ", value: "التاريخ", openRange: "فتح تقويم نطاق التاريخ", open: "فتح التقويم", chooseRange: "اختر نطاقًا زمنيًا", choose: "اختر تاريخًا", previous: "الشهر السابق", next: "الشهر التالي" },
  selection: { all: "تحديد كل الصفوف", page: "تحديد كل صفوف هذه الصفحة", row: (s) => `تحديد ${isolate(s)}`, bulk: "تحديد عدة صفوف", clear: "إلغاء التحديد", selected: (count, badge) => [badge, ` ${rows[plurals.select(count)]}`] },
  details: { actions: "الإجراءات", label: "التفاصيل", close: "إغلاق التفاصيل", forRow: (s) => `تفاصيل ${isolate(s)}` },
  recovery: { loading: "جارٍ تحميل السجلات…", error: "تعذّر تحميل السجلات.", empty: "لا توجد سجلات في هذا العرض.", "no-results": "لا توجد سجلات مطابقة.", refreshing: "جارٍ تحديث السجلات. تُعرض النتائج السابقة.", "refresh-error": "تعذّر تحديث السجلات. تُعرض النتائج السابقة." },
  operators: {
    contains: "يحتوي على", "not-contains": "لا يحتوي على", is: "يساوي", "is-not": "لا يساوي", starts: "يبدأ بـ", "not-starts": "لا يبدأ بـ", ends: "ينتهي بـ", "not-ends": "لا ينتهي بـ",
    eq: "يساوي", neq: "لا يساوي", gt: "أكبر من", lte: "أصغر من أو يساوي", gte: "أكبر من أو يساوي", lt: "أصغر من", between: "بين", "not-between": "ليس بين",
    "any-of": "يطابق أيًا من", "none-of": "لا يطابق أيًا من", "contains-any": "يحتوي على أيٍ من", "contains-none": "لا يحتوي على أيٍ من", "all-of": "يحتوي على كلٍ من", "not-all": "لا يحتوي على كلٍ من",
    on: "في تاريخ", "not-on": "ليس في تاريخ", before: "قبل", "on-or-before": "في أو قبل", after: "بعد", "on-or-after": "في أو بعد", relative: "بالنسبة إلى اليوم",
    true: "صحيح", false: "خطأ", empty: "فارغ", "not-empty": "غير فارغ",
  },
  relativeDates: { today: "اليوم", yesterday: "أمس", tomorrow: "غدًا", "this-week": "هذا الأسبوع", "last-week": "الأسبوع الماضي", "this-month": "هذا الشهر", "last-month": "الشهر الماضي", "this-year": "هذا العام", "last-7-days": "آخر 7 أيام" },
};
