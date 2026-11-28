/* =====================================================================
   auth.js  —  الـ session (مين عامل login) + حراسة الصفحات
   ---------------------------------------------------------------------
   الـ session متخزنة في sessionStorage: بتفضل بعد الـ refresh، وبتختفي
   لما التاب يتقفل أو لما نعمل logout. بنخزن فيها id واسم المستخدم والـ role
   بس — الباسورد مبيتخزنش فيها أبداً.

   الـ roles المستخدمة في المشروع: 'user' و 'admin'
   (لازم قيم الـ select في فورم Sign-up تكون نفس الكلمتين بالظبط).
   ===================================================================== */

/* ---------- 1) ثوابت ---------- */

const SESSION_KEY = 'recipeFinder_session'; // مفتاح الـ session في sessionStorage
const LOGIN_PAGE = 'login.html';

// الصفحة الرئيسية لكل role (بيروحلها بعد الـ login أو لو دخل صفحة مش بتاعته)
const HOME_BY_ROLE = {
  user: 'recipes.html',
  admin: 'admin-dashboard.html'
};

/* ---------- 2) إدارة الـ session ---------- */

/**
 * setSession(user)
 * بتحفظ بيانات المستخدم الحالي بعد نجاح الـ login: id و username و role فقط.
 */
function setSession(user) {
  const session = { id: user.id, username: user.username, role: user.role };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

/**
 * getSession()
 * بترجّع { id, username, role } للمستخدم الحالي، أو null لو مفيش حد عامل login
 * (أو الـ session بايظة).
 */
function getSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    return session && session.id && session.role ? session : null;
  } catch (err) {
    return null;
  }
}

/**
 * clearSession()
 * بتمسح الـ session فوراً (بتتنادى عند الـ logout).
 */
function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

/**
 * logout()
 * بتمسح الـ session وبتودّي على صفحة الـ login.
 */
function logout() {
  clearSession();
  window.location.href = LOGIN_PAGE;
}

/* ---------- 3) التوجيه حسب الـ role ---------- */

/**
 * homePageFor(role)
 * بترجّع اسم الصفحة الرئيسية للـ role (user -> recipes.html، admin -> admin-dashboard.html).
 */
function homePageFor(role) {
  return HOME_BY_ROLE[role] || 'index.html';
}

/**
 * redirectIfLoggedIn()
 * تُستخدم في login.js و signup.js: لو المستخدم عامل login أصلاً يتبعت لصفحته
 * الرئيسية بدل ما يشوف الـ login/sign-up. بترجّع true لو عملت redirect.
 */
function redirectIfLoggedIn() {
  const session = getSession();
  if (!session) return false;
  window.location.replace(homePageFor(session.role));
  return true;
}

/* ---------- 4) حراسة الصفحات (Guards) ---------- */

/**
 * requireLogin()
 * للصفحات اللي محتاجة login. لو الزائر Guest بتبعته لصفحة الـ login وبترجّع null.
 * لو عامل login بترجّع الـ session.
 */
function requireLogin() {
  const session = getSession();
  if (!session) {
    window.location.replace(LOGIN_PAGE);
    return null;
  }
  return session;
}

/**
 * requireRole(role)
 * للصفحات الخاصة بـ role معين (مثلاً 'admin'):
 * - Guest -> صفحة الـ login.
 * - مستخدم بـ role تاني (مثلاً user فتح صفحة admin) -> يرجع لصفحته الرئيسية.
 * - الـ role مظبوط -> بترجّع الـ session.
 * بترجّع null لو عملت redirect، فاكتبي في ملف الصفحة:
 *   const session = guardPage('admin'); if (!session) return;
 */
function requireRole(role) {
  const session = requireLogin();
  if (!session) return null;
  if (session.role !== role) {
    window.location.replace(homePageFor(session.role));
    return null;
  }
  return session;
}

/**
 * guardPage(role)
 * الأسهل للاستخدام: بتشغّل الحراسة وبعدين بتظهّر محتوى الصفحة.
 * في الـ HTML اكتبي <main id="content" hidden> وكده المحتوى يفضل مخفي لحد ما الحراسة
 * تنجح. لو مفيش role بتتأكد من الـ login بس. بترجّع الـ session أو null.
 */
function guardPage(role) {
  const session = role ? requireRole(role) : requireLogin();
  if (session) {
    const content = document.querySelector('main[hidden]');
    if (content) content.hidden = false;
  }
  return session;
}

/* ---------- 5) تشفير الباسورد (Bonus) ---------- */

/**
 * hashPassword(plainText)
 * بتحوّل الباسورد لـ SHA-256 hex باستخدام Web Crypto API المدمج في المتصفح.
 * بترجّع Promise، فاستخدميها مع await أو .then:
 *   const hash = await hashPassword(passwordInput.value);
 * في signup خزّني الـ hash، وفي login قارني hash اللي كتبه المستخدم بالمخزّن.
 * ملاحظة: crypto.subtle بتشتغل في السياق الآمن (https أو localhost أو file://).
 */
async function hashPassword(plainText) {
  const bytes = new TextEncoder().encode(plainText);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map(function (b) { return b.toString(16).padStart(2, '0'); })
    .join('');
}
