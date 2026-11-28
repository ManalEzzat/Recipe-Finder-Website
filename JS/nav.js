/* =====================================================================
   nav.js  —  الـ navbar المشترك (بيتبني بالـ JavaScript حسب الـ role)
   ---------------------------------------------------------------------
   بدل 3 نسخ ثابتة (Guest / User / Admin) في كل صفحة، كل صفحة فيها مكان فاضي
   وهذا الملف بيملاه:

     <header class="site-header">
       <nav id="site-nav" class="navbar" aria-label="Main navigation"></nav>
     </header>

   - Guest : Home + Login + Sign up
   - User  : Home + Browse recipes + My favorites + اسم المستخدم + Logout
   - Admin : Home + Admin Dashboard + Add recipe + اسم المستخدم + Logout

   بيعتمد على auth.js (getSession و logout)، فلازم يتحمّل بعده.
   الـ HTML بيتبني بـ createElement و textContent (مش innerHTML) عشان اسم
   المستخدم لو فيه <script> ما يتنفذش.
   ===================================================================== */

(function () {
  'use strict';

  /* ---------- 1) الروابط لكل role ---------- */

  const LINKS_BY_ROLE = {
    guest: [
      { text: 'Home', href: 'index.html' }
    ],
    user: [
      { text: 'Home', href: 'index.html' },
      { text: 'Browse recipes', href: 'recipes.html' },
      { text: 'My favorites', href: 'favorites.html' }
    ],
    admin: [
      { text: 'Home', href: 'index.html' },
      { text: 'Admin Dashboard', href: 'admin-dashboard.html' },
      { text: 'Add recipe', href: 'recipe-form.html' }
    ]
  };

  /* ---------- 2) دوال مساعدة ---------- */

  // بتعمل عنصر HTML بنص وخصائص (النص بـ textContent دايماً)
  function makeEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  // اسم الصفحة الحالية (مثلاً recipes.html) عشان نعلّم اللينك بتاعها
  function currentPageName() {
    const name = window.location.pathname.split('/').pop();
    return name || 'index.html';
  }

  // بتعمل <a> بكلاس زرار (للـ Login / Sign up / Logout)
  function makeButtonLink(text, href, className) {
    const a = makeEl('a', className, text);
    a.href = href;
    return a;
  }

  /* ---------- 3) بناء الـ navbar ---------- */

  function buildNav() {
    const nav = document.getElementById('site-nav');
    if (!nav) return; // الصفحة مفيهاش navbar placeholder

    const session = getSession();
    const role = session ? session.role : 'guest';
    const links = LINKS_BY_ROLE[role] || LINKS_BY_ROLE.guest;

    nav.className = 'navbar';
    nav.setAttribute('aria-label', 'Main navigation');
    nav.textContent = ''; // نفضّي أي محتوى قديم قبل ما نبني

    // (أ) اللوجو واسم الموقع
    const brand = makeEl('a', 'brand');
    brand.href = 'index.html';
    const logo = makeEl('img', 'brand-logo');
    logo.src = 'images/logo.png';
    logo.alt = '';
    brand.appendChild(logo);
    brand.appendChild(document.createTextNode('Recipe Finder'));
    nav.appendChild(brand);

    // (ب) زرار القايمة للموبايل (checkbox + label بدون JavaScript إضافي)
    const toggleInput = makeEl('input', 'nav-toggle-input');
    toggleInput.type = 'checkbox';
    toggleInput.id = 'nav-main';
    const toggleLabel = makeEl('label', 'nav-toggle');
    toggleLabel.htmlFor = 'nav-main';
    toggleLabel.appendChild(makeEl('span', 'sr-only', 'Toggle menu'));
    const burger = makeEl('span', '', '\u2630'); // رمز ☰
    burger.setAttribute('aria-hidden', 'true');
    toggleLabel.appendChild(burger);
    nav.appendChild(toggleInput);
    nav.appendChild(toggleLabel);

    // (ج) روابط الصفحات الخاصة بالـ role، مع تعليم الصفحة الحالية
    const list = makeEl('ul', 'nav-links');
    const here = currentPageName();
    links.forEach(function (link) {
      const li = document.createElement('li');
      const a = makeEl('a', '', link.text);
      a.href = link.href;
      if (link.href === here) a.setAttribute('aria-current', 'page');
      li.appendChild(a);
      list.appendChild(li);
    });
    nav.appendChild(list);

    // (د) الجزء اللي على اليمين: Login/Sign up للـ Guest، أو الاسم + Logout
    const actions = makeEl('div', 'nav-actions');
    if (session) {
      actions.appendChild(makeEl('span', 'nav-user', session.username));
      const logoutLink = makeButtonLink('Logout', 'login.html', 'btn btn-ghost btn-sm');
      logoutLink.addEventListener('click', function (event) {
        event.preventDefault(); // نمنع الانتقال العادي ونعمل logout الأول
        logout();
      });
      actions.appendChild(logoutLink);
    } else {
      actions.appendChild(makeButtonLink('Login', 'login.html', 'btn btn-ghost btn-sm'));
      actions.appendChild(makeButtonLink('Sign up', 'signup.html', 'btn btn-primary btn-sm'));
    }
    nav.appendChild(actions);
  }

  /* ---------- 4) التشغيل ---------- */

  // لو الصفحة لسه بتتحمّل نستنى، وإلا نبني فوراً
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildNav);
  } else {
    buildNav();
  }
})();