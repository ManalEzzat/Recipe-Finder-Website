/* =====================================================================
   storage.js  —  طبقة التخزين (بديل قاعدة البيانات في المرحلة التانية)
   ---------------------------------------------------------------------
   الملف ده هو الوحيد اللي بيكلم localStorage. أي صفحة تانية لازم تستخدم
   الدوال اللي هنا بس (getAll / insert / update ...) ومتكلمش localStorage
   مباشرة أبداً.

   كل "جدول" = مفتاح واحد في localStorage فيه Array من الـ objects (JSON).
   الجداول: users, recipes, favorites
   كل سجل ليه id رقمي فريد بيتولد من عدّاد (counter) ومبيتكررش حتى بعد الحذف.

   ترتيب تحميل الملفات في كل صفحة:
   storage.js  ->  auth.js  ->  nav.js  ->  ملف الصفحة نفسها
   ===================================================================== */

/* ---------- 1) أسماء المفاتيح ---------- */

// بادئة لكل المفاتيح عشان ما يحصلش تعارض مع أي موقع تاني على نفس العنوان
const STORAGE_PREFIX = 'recipeFinder_';

// مفتاح الجدول، مثال: recipeFinder_recipes
function tableKey(table) {
  return STORAGE_PREFIX + table;
}

// مفتاح عدّاد الـ id للجدول، مثال: recipeFinder_recipes_nextId
function counterKey(table) {
  return STORAGE_PREFIX + table + '_nextId';
}

/* ---------- 2) القراءة ---------- */

/**
 * getAll(table)
 * بترجّع كل سجلات الجدول كـ Array.
 * لو مفيش بيانات متخزنة لسه، أو الـ JSON بايظ (parse فشل)، بترجّع [] بدل ما
 * الصفحة تقع. ده اللي بيخلي الموقع الفاضي يفتح عادي ويعرض رسالة Empty.
 */
function getAll(table) {
  try {
    const raw = localStorage.getItem(tableKey(table));
    if (!raw) return [];
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch (err) {
    return [];
  }
}

/**
 * getById(table, id)
 * بترجّع السجل اللي الـ id بتاعه مطابق، أو null لو مش موجود.
 * الـ id بيتحول لرقم الأول لأن اللي بييجي من الـ URL (?id=4) بيكون نص "4".
 * استخدميها في صفحات التفاصيل وفي التعديل، ولو رجّعت null اعرضي "Not found".
 */
function getById(table, id) {
  const numericId = Number(id);
  const found = getAll(table).find(function (record) {
    return Number(record.id) === numericId;
  });
  return found || null;
}

/**
 * find(table, predicate)
 * بترجّع السجلات اللي بتحقق الشرط (predicate = دالة بترجّع true/false).
 * البحث والفلاتر كلها بتتبني عليها، مثال:
 *   find('favorites', function (f) { return f.userId === session.id; })
 */
function find(table, predicate) {
  return getAll(table).filter(predicate);
}

/* ---------- 3) الكتابة (دوال داخلية) ---------- */

/**
 * saveAll(table, records)
 * بتحفظ الـ Array كله للجدول. بترجّع true لو نجح و false لو فشل
 * (مثلاً المساحة امتلت). مش المفروض الصفحات تناديها، هي للملف ده بس.
 */
function saveAll(table, records) {
  try {
    localStorage.setItem(tableKey(table), JSON.stringify(records));
    return true;
  } catch (err) {
    return false;
  }
}

/**
 * getNextId(table)
 * بتطلّع الـ id الجديد من العدّاد وبتزوّد العدّاد.
 * لو العدّاد اتمسح أو بقى أقل من أكبر id موجود، بتصلّحه عشان ما يحصلش
 * id مكرر أبداً.
 */
function getNextId(table) {
  const maxId = getAll(table).reduce(function (max, record) {
    return Math.max(max, Number(record.id) || 0);
  }, 0);

  let next = parseInt(localStorage.getItem(counterKey(table)), 10);
  if (!Number.isInteger(next) || next <= maxId) {
    next = maxId + 1;
  }
  localStorage.setItem(counterKey(table), String(next + 1));
  return next;
}

/* ---------- 4) الإضافة / التعديل / الحذف ---------- */

/**
 * insert(table, record)
 * بتضيف سجل جديد وبتديله id من العدّاد (أي id مبعوت في record بيتتجاهل،
 * الـ id مبييجيش من فورم أبداً). بترجّع السجل الجديد بعد الحفظ، أو null لو الحفظ فشل.
 */
function insert(table, record) {
  const records = getAll(table);
  const newRecord = Object.assign({}, record, { id: getNextId(table) });
  records.push(newRecord);
  return saveAll(table, records) ? newRecord : null;
}

/**
 * update(table, id, changes)
 * بتعدّل السجل في مكانه بدمج الحقول اللي في changes.
 * - الـ id مبيتغيرش أبداً.
 * - createdBy (صاحب السجل) مبيتغيرش حتى لو اتبعت في changes.
 * بترجّع السجل بعد التعديل، أو null لو مش موجود.
 */
function update(table, id, changes) {
  const numericId = Number(id);
  const records = getAll(table);
  const index = records.findIndex(function (record) {
    return Number(record.id) === numericId;
  });
  if (index === -1) return null;

  const original = records[index];
  const updated = Object.assign({}, original, changes, { id: original.id });
  if ('createdBy' in original) {
    updated.createdBy = original.createdBy;
  }
  records[index] = updated;
  return saveAll(table, records) ? updated : null;
}

/**
 * remove(table, id)
 * بتمسح سجل واحد بالـ id. بترجّع true لو اتمسح و false لو مكانش موجود.
 * (الـ id المحذوف مبيتعادش استخدامه لأن العدّاد مبيرجعش لورا.)
 */
function remove(table, id) {
  const numericId = Number(id);
  const records = getAll(table);
  const remaining = records.filter(function (record) {
    return Number(record.id) !== numericId;
  });
  if (remaining.length === records.length) return false;
  return saveAll(table, remaining);
}

/**
 * removeWhere(table, predicate)
 * بتمسح كل السجلات اللي بتحقق الشرط وبترجّع عددهم.
 * مفيدة في الـ cascade، مثال: لما الأدمن يمسح وصفة، نمسح كل الـ favorites بتاعتها:
 *   removeWhere('favorites', function (f) { return f.recipeId === recipe.id; })
 */
function removeWhere(table, predicate) {
  const records = getAll(table);
  const remaining = records.filter(function (record) {
    return !predicate(record);
  });
  const removedCount = records.length - remaining.length;
  if (removedCount > 0) saveAll(table, remaining);
  return removedCount;
}