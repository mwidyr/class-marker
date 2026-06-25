/* Session/auth helpers. Demo-only: plaintext passwords in localStorage. */
const Auth = {
  getSession() {
    try {
      const raw = localStorage.getItem(DB_KEYS.session);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  },
  login(email, password) {
    const user = DB.findUserByEmail(email);
    if (!user || user.password !== password) return { ok: false, error: 'Invalid email or password.' };
    localStorage.setItem(DB_KEYS.session, JSON.stringify({ userId: user.id }));
    return { ok: true, user };
  },
  logout() {
    localStorage.removeItem(DB_KEYS.session);
  },
  currentUser() {
    const session = this.getSession();
    if (!session) return null;
    return DB.getUsers().find(u => u.id === session.userId) || null;
  },
  registerStudent(name, email, password) {
    if (DB.findUserByEmail(email)) return { ok: false, error: 'An account with that email already exists.' };
    const user = { id: uid('u'), name, email, password, role: 'student' };
    DB.addUser(user);
    localStorage.setItem(DB_KEYS.session, JSON.stringify({ userId: user.id }));
    return { ok: true, user };
  },
  requireRole(role) {
    const user = this.currentUser();
    if (!user) {
      window.location.href = computeLoginPath();
      return null;
    }
    if (role && user.role !== role) {
      window.location.href = user.role === 'admin' ? computePath('admin/dashboard.html') : computePath('student/dashboard.html');
      return null;
    }
    return user;
  }
};

function computeLoginPath() {
  return computePath('login.html');
}
function computePath(target) {
  const depth = window.location.pathname.includes('/admin/') || window.location.pathname.includes('/student/') ? '../' : '';
  return depth + target;
}
