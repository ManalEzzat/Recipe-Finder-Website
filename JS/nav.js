

(function () {
  'use strict';

 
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
 
  function makeEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

   function currentPageName() {
    const name = window.location.pathname.split('/').pop();
    return name || 'index.html';
  }

   function makeButtonLink(text, href, className) {
    const a = makeEl('a', className, text);
    a.href = href;
    return a;
  }

 
  function buildNav() {
    const nav = document.getElementById('site-nav');
    if (!nav) return;  

    const session = getSession();
    const role = session ? session.role : 'guest';
    const links = LINKS_BY_ROLE[role] || LINKS_BY_ROLE.guest;

    nav.className = 'navbar';
    nav.setAttribute('aria-label', 'Main navigation');
    nav.textContent = ''; 

    const brand = makeEl('a', 'brand');
    brand.href = 'index.html';
    const logo = makeEl('img', 'brand-logo');
    logo.src = 'images/logo.png';
    logo.alt = '';
    brand.appendChild(logo);
    brand.appendChild(document.createTextNode('Recipe Finder'));
    nav.appendChild(brand);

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

    const actions = makeEl('div', 'nav-actions');
    if (session) {
      actions.appendChild(makeEl('span', 'nav-user', session.username));
      const logoutLink = makeButtonLink('Logout', 'login.html', 'btn btn-ghost btn-sm');
      logoutLink.addEventListener('click', function (event) {
        event.preventDefault(); 
        logout();
      });
      actions.appendChild(logoutLink);
    } else {
      actions.appendChild(makeButtonLink('Login', 'login.html', 'btn btn-ghost btn-sm'));
      actions.appendChild(makeButtonLink('Sign up', 'signup.html', 'btn btn-primary btn-sm'));
    }
    nav.appendChild(actions);
  }
ا
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildNav);
  } else {
    buildNav();
  }
})();
