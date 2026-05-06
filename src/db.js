// ─── SafePulse Local Database ─────────────────────────────────────────────────
// Simple localStorage-based persistence for user data, contacts, and alerts

const STORAGE_KEY = 'safepulse_db';

function generateUID() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = 'SP-';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function generateBarcode(uid) {
  // Generate a numeric barcode from UID for visual representation
  let num = '';
  for (let i = 0; i < uid.length; i++) {
    num += uid.charCodeAt(i).toString().slice(-2);
  }
  return num.padEnd(12, '0').slice(0, 12);
}

const defaultDB = {
  user: null,
  alerts: [],
  nextAlertId: 1,
  isOnboarded: false,
};

export function loadDB() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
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
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (e) {
    console.warn('Failed to save DB:', e);
  }
}

export function createUser(data) {
  const uid = generateUID();
  const barcode = generateBarcode(uid);
  const user = {
    uid,
    barcode,
    name: data.name,
    email: data.email,
    phone: data.phone || '',
    bloodGroup: data.bloodGroup,
    medicalNote: data.medicalNote || '',
    profilePhoto: data.profilePhoto || null,
    avatarInitial: data.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
    emergencyContacts: data.emergencyContacts || [],
    createdAt: Date.now(),
  };

  const db = loadDB();
  db.user = user;
  db.isOnboarded = true;
  saveDB(db);
  return user;
}

export function updateUser(updates) {
  const db = loadDB();
  if (db.user) {
    db.user = { ...db.user, ...updates };
    if (updates.name) {
      db.user.avatarInitial = updates.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
    saveDB(db);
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

export function resetDB() {
  localStorage.removeItem(STORAGE_KEY);
}

export { generateUID, generateBarcode };
