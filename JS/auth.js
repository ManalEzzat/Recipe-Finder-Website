

const SESSION_KEY = 'recipeFinder_session'; 
const LOGIN_PAGE = 'login.html';

const HOME_BY_ROLE = {
  user: 'recipes.html',
  admin: 'admin-dashboard.html'
};


function setSession(user) {
  const session = { id: user.id, username: user.username, role: user.role };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}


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


function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}


function logout() {
  clearSession();
  window.location.href = LOGIN_PAGE;
}


function homePageFor(role) {
  return HOME_BY_ROLE[role] || 'index.html';
}


function redirectIfLoggedIn() {
  const session = getSession();
  if (!session) return false;
  window.location.replace(homePageFor(session.role));
  return true;
}


function requireLogin() {
  const session = getSession();
  if (!session) {
    window.location.replace(LOGIN_PAGE);
    return null;
  }
  return session;
}


function requireRole(role) {
  const session = requireLogin();
  if (!session) return null;
  if (session.role !== role) {
    window.location.replace(homePageFor(session.role));
    return null;
  }
  return session;
}


function guardPage(role) {
  const session = role ? requireRole(role) : requireLogin();
  if (session) {
    const content = document.querySelector('main[hidden]');
    if (content) content.hidden = false;
  }
  return session;
}


async function hashPassword(plainText) {
  const bytes = new TextEncoder().encode(plainText);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map(function (b) { return b.toString(16).padStart(2, '0'); })
    .join('');
}
