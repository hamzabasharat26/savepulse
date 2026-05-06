// ─── SafePulse Local Database ─────────────────────────────────────────────────
// Multi-user localStorage persistence with auth, security questions, and alerts

const USERS_KEY = 'safepulse_users';     // All registered accounts
const SESSION_KEY = 'safepulse_session'; // Currently logged-in email
const DB_KEY = 'safepulse_db';           // Active user data + alerts

// ─── Simple password hash (client-side only) ─────────────────────────────────
function hashPassword(password) {
  let hash = 0;
  const str = password + 'safepulse_salt_2026';
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  // Double-hash for slightly better security
  let hash2 = 0;
  const str2 = hash.toString() + 'sp_inner';
  for (let i = 0; i < str2.length; i++) {
    hash2 = ((hash2 << 5) - hash2) + str2.charCodeAt(i);
    hash2 = hash2 & hash2;
  }
  return 'sph_' + Math.abs(hash).toString(36) + Math.abs(hash2).toString(36);
}

// ─── UID & Barcode ───────────────────────────────────────────────────────────
function generateUID() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = 'SP-';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function generateBarcode(uid) {
  let num = '';
  for (let i = 0; i < uid.length; i++) {
    num += uid.charCodeAt(i).toString().slice(-2);
  }
  return num.padEnd(12, '0').slice(0, 12);
}

// ─── Users Registry ──────────────────────────────────────────────────────────
function loadUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function findUser(email) {
  return loadUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
}

// ─── Session ─────────────────────────────────────────────────────────────────
function getSession() {
  return localStorage.getItem(SESSION_KEY);
}

function setSession(email) {
  localStorage.setItem(SESSION_KEY, email);
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

// ─── Active User DB ──────────────────────────────────────────────────────────
const defaultDB = {
  user: null,
  alerts: [],
  nextAlertId: 1,
  isOnboarded: false,
};

export function loadDB() {
  try {
    const sessionEmail = getSession();
    if (!sessionEmail) return { ...defaultDB };
    
    const raw = localStorage.getItem(DB_KEY + '_' + sessionEmail.toLowerCase());
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...defaultDB, ...parsed };
    }
  } catch (e) {
    console.warn('Failed to load DB:', e);
  }
  return { ...defaultDB };
}

export function saveDB(db) {
  try {
    const sessionEmail = getSession();
    if (!sessionEmail) return;
    localStorage.setItem(DB_KEY + '_' + sessionEmail.toLowerCase(), JSON.stringify(db));
  } catch (e) {
    console.warn('Failed to save DB:', e);
  }
}

// ─── Auth Functions ──────────────────────────────────────────────────────────

/** Register a new user. Returns { success, error, user } */
export function registerUser(data) {
  const email = data.email.trim().toLowerCase();
  
  // Check if email already exists
  if (findUser(email)) {
    return { success: false, error: 'An account with this email already exists. Please login instead.' };
  }

  const uid = generateUID();
  const barcode = generateBarcode(uid);
  const passwordHash = hashPassword(data.password);
  const securityAnswer = data.securityAnswer.trim().toLowerCase();

  const user = {
    uid,
    barcode,
    name: data.name,
    email: data.email.trim(),
    phone: data.phone || '',
    bloodGroup: data.bloodGroup,
    medicalNote: data.medicalNote || '',
    profilePhoto: data.profilePhoto || null,
    avatarInitial: data.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
    emergencyContacts: data.emergencyContacts || [],
    createdAt: Date.now(),
  };

  // Save to users registry
  const users = loadUsers();
  users.push({
    email: email,
    passwordHash,
    securityAnswer,
    name: data.name,
    uid,
    createdAt: Date.now(),
  });
  saveUsers(users);

  // Set session and save user DB
  setSession(email);
  const db = { ...defaultDB, user, isOnboarded: true };
  saveDB(db);

  return { success: true, user };
}

/** Login with email and password. Returns { success, error } */
export function loginUser(email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  const account = findUser(normalizedEmail);
  
  if (!account) {
    return { success: false, error: 'No account found with this email address.' };
  }

  const passwordHash = hashPassword(password);
  if (account.passwordHash !== passwordHash) {
    return { success: false, error: 'Incorrect password. Please try again.' };
  }

  // Set session
  setSession(normalizedEmail);
  return { success: true };
}

/** Verify security answer for password reset. Returns { success, error } */
export function verifySecurityAnswer(email, answer) {
  const account = findUser(email.trim().toLowerCase());
  if (!account) {
    return { success: false, error: 'No account found with this email.' };
  }

  if (account.securityAnswer !== answer.trim().toLowerCase()) {
    return { success: false, error: 'Incorrect answer. Please try again.' };
  }

  return { success: true };
}

/** Reset password after security verification. Returns { success, error } */
export function resetPassword(email, newPassword) {
  const normalizedEmail = email.trim().toLowerCase();
  const users = loadUsers();
  const idx = users.findIndex(u => u.email === normalizedEmail);
  
  if (idx === -1) {
    return { success: false, error: 'Account not found.' };
  }

  users[idx].passwordHash = hashPassword(newPassword);
  saveUsers(users);
  return { success: true };
}

/** Logout current user */
export function logoutUser() {
  clearSession();
}

/** Check if a session exists and is valid */
export function checkSession() {
  const email = getSession();
  if (!email) return { loggedIn: false };
  
  const account = findUser(email);
  if (!account) {
    clearSession();
    return { loggedIn: false };
  }

  const db = loadDB();
  if (!db.user) return { loggedIn: false };

  return { loggedIn: true, user: db.user, db };
}

// ─── Data Functions (same as before) ─────────────────────────────────────────

export function createUser(data) {
  return registerUser(data);
}

export function updateUser(updates) {
  const db = loadDB();
  if (db.user) {
    db.user = { ...db.user, ...updates };
    if (updates.name) {
      db.user.avatarInitial = updates.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
    saveDB(db);

    // Also update users registry name if changed
    if (updates.name) {
      const users = loadUsers();
      const idx = users.findIndex(u => u.email === db.user.email.toLowerCase());
      if (idx !== -1) {
        users[idx].name = updates.name;
        saveUsers(users);
      }
    }
  }
  return db.user;
}

export function addAlert(alert) {
  const db = loadDB();
  const newAlert = { ...alert, id: db.nextAlertId++, ts: Date.now() };
  db.alerts = [newAlert, ...db.alerts];
  saveDB(db);
  return { alerts: db.alerts, id: newAlert.id };
}

export function clearAlerts() {
  const db = loadDB();
  db.alerts = [];
  saveDB(db);
}

export function deleteAccount() {
  const email = getSession();
  if (!email) return;
  
  // Remove from users registry
  const users = loadUsers();
  const filtered = users.filter(u => u.email !== email);
  saveUsers(filtered);
  
  // Remove user DB
  localStorage.removeItem(DB_KEY + '_' + email);
  
  // Clear session
  clearSession();
}

export { generateUID, generateBarcode, hashPassword };
