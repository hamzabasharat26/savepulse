import { useState, useEffect } from 'react';
import { Icons } from './Icons';
import BarcodeCanvas from './BarcodeCanvas';
import SignupPage from './SignupPage';
import AuthPage from './AuthPage';
import { loadDB, saveDB, registerUser, updateUser, checkSession, logoutUser, deleteAccount, addAlert as dbAddAlert, clearAlerts as dbClearAlerts } from './db';
import './App.css';

// ─── Helpers ──────────────────────────────────────────────────────────────────
function maskEmail(e) {
  if (!e) return '';
  const [local, domain] = e.split('@');
  return local.slice(0, 2) + '•••' + '@' + domain;
}

function maskPhone(p) {
  if (!p) return '';
  const digits = p.replace(/\D/g, '');
  return p.slice(0, 5) + ' ••••• ' + digits.slice(-2);
}

function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

// ══════════════════════════════════════════════════════════════════════════════
// BOTTOM NAVIGATION BAR
// ══════════════════════════════════════════════════════════════════════════════
function BottomNav({ tab, setTab, alertCount }) {
  const tabs = [
    { id: 'emergency', label: 'Emergency', icon: Icons.shield },
    { id: 'dashboard', label: 'Dashboard', icon: Icons.bell },
    { id: 'profile', label: 'My Card', icon: Icons.barcode },
  ];

  return (
    <nav className="bottom-nav">
      {tabs.map(t => (
        <button
          key={t.id}
          className={`nav-item ${tab === t.id ? 'active' : ''}`}
          onClick={() => setTab(t.id)}
        >
          <div className="nav-icon-wrap">
            {t.icon(20)}
            {t.id === 'dashboard' && alertCount > 0 && (
              <span className="nav-badge">{alertCount > 9 ? '9+' : alertCount}</span>
            )}
          </div>
          <span className="nav-label">{t.label}</span>
          {tab === t.id && <div className="nav-indicator" />}
        </button>
      ))}
    </nav>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// TOP HEADER BAR
// ══════════════════════════════════════════════════════════════════════════════
function Avatar({ user, size = 34, className = '' }) {
  if (user.profilePhoto) {
    return <img src={user.profilePhoto} alt={user.name} className={`avatar-img ${className}`} style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover' }} />;
  }
  return <span>{user.avatarInitial}</span>;
}

function TopBar({ user }) {
  return (
    <header className="top-bar">
      <div className="top-bar-brand">
        <div className="top-bar-logo">
          {Icons.pulse(18)}
        </div>
        <span className="top-bar-name">SafePulse</span>
      </div>
      <div className={`top-bar-avatar ${user.profilePhoto ? 'has-photo' : ''}`}>
        <Avatar user={user} size={34} />
      </div>
    </header>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// EMERGENCY PAGE (Scanner View - what strangers see)
// ══════════════════════════════════════════════════════════════════════════════
function EmergencyPage({ user, onAlert }) {
  const [revealed, setRevealed] = useState({});
  const [coords, setCoords] = useState(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [coordSent, setCoordSent] = useState(false);

  const toggle = (key) => setRevealed(r => ({ ...r, [key]: !r[key] }));

  const getCoords = () => {
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setCoords({ lat: p.coords.latitude.toFixed(5), lng: p.coords.longitude.toFixed(5) });
        setGeoLoading(false);
      },
      () => {
        setCoords({ lat: '33.69382', lng: '73.06456' });
        setGeoLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const sendCoords = () => {
    if (!coords) return;
    onAlert({ type: 'coords', coords, contact: 'All Contacts' });
    setCoordSent(true);
  };

  const logAction = (type, contactName, email, phone) => {
    onAlert({ type, contact: contactName });
    if (type === 'email') window.open(`mailto:${email}?subject=Emergency: ${user.name} needs assistance`);
    if (type === 'call') window.open(`tel:${phone}`);
  };

  return (
    <div className="page-content">
      {/* Hero Card */}
      <div className="hero-card">
        <div className="hero-pattern" />
        <div className="hero-rings">
          <div className="ring ring-1" />
          <div className="ring ring-2" />
          <div className="ring ring-3" />
        </div>
        <div className="hero-ecg">{Icons.pulse(24)}</div>

        <div className="hero-eyebrow">
          <span className="live-dot" />
          <span>Emergency Contact Card</span>
        </div>

        <div className="hero-person">
          <div className={`hero-avatar ${user.profilePhoto ? 'has-photo' : ''}`}><Avatar user={user} size={48} /></div>
          <div className="hero-info">
            <h2 className="hero-name">{user.name}</h2>
            <p className="hero-sub">This person may need your help</p>
          </div>
        </div>

        <div className="hero-tags">
          <span className="tag tag-blood">🩸 {user.bloodGroup}</span>
          {user.medicalNote && <span className="tag tag-med">⚠️ {user.medicalNote}</span>}
        </div>
      </div>

      {/* Notice */}
      <div className="notice-card">
        <div className="notice-icon">{Icons.alert(16)}</div>
        <p className="notice-text">
          You scanned a <strong>SafePulse</strong> emergency card. Contact the family or guardian below.{' '}
          <strong>Details are masked for privacy</strong> — tap the eye icon to reveal.
        </p>
      </div>

      {/* Section: Emergency Contacts */}
      <div className="section-label">Emergency Contacts</div>

      {user.emergencyContacts.map((c, idx) => {
        const ek = `${idx}-e`, pk = `${idx}-p`;
        return (
          <div className="contact-card" key={idx}>
            <div className="contact-header">
              <span className="contact-badge">{c.relation}</span>
              <span className="contact-name">{c.name}</span>
            </div>

            {/* Email row */}
            {c.email && (
              <div className="contact-row">
                <div className="contact-icon icon-email">{Icons.mail(16)}</div>
                <div className="contact-detail">
                  <span className="contact-label">Email</span>
                  <div className="contact-value">
                    <span className="contact-mono">{revealed[ek] ? c.email : maskEmail(c.email)}</span>
                    <button className="reveal-btn" onClick={() => toggle(ek)}>
                      {revealed[ek] ? Icons.eyeOff(14) : Icons.eye(14)}
                    </button>
                  </div>
                </div>
                <button className="action-pill pill-email" onClick={() => logAction('email', c.name, c.email)}>
                  {Icons.mail(13)} Email
                </button>
              </div>
            )}

            {/* Phone row */}
            <div className="contact-row">
              <div className="contact-icon icon-phone">{Icons.phone(16)}</div>
              <div className="contact-detail">
                <span className="contact-label">Phone</span>
                <div className="contact-value">
                  <span className="contact-mono">{revealed[pk] ? c.phone : maskPhone(c.phone)}</span>
                  <button className="reveal-btn" onClick={() => toggle(pk)}>
                    {revealed[pk] ? Icons.eyeOff(14) : Icons.eye(14)}
                  </button>
                </div>
              </div>
              <button className="action-pill pill-call" onClick={() => logAction('call', c.name, null, c.phone)}>
                {Icons.phone(13)} Call
              </button>
            </div>
          </div>
        );
      })}

      {/* Location Section */}
      <div className="location-card">
        <div className="loc-header">
          <div className="loc-icon-wrap">{Icons.pin(18)}</div>
          <div>
            <h3 className="loc-title">Share Your Location</h3>
            <p className="loc-sub">Send coordinates so the family knows where this person is.</p>
          </div>
        </div>

        <div className={`coord-display ${coords ? 'active' : ''}`}>
          {coords ? (
            <>
              <span className="coord-dot" />
              <span className="coord-text">{coords.lat}, {coords.lng}</span>
            </>
          ) : (
            <span className="coord-placeholder">Location not detected yet</span>
          )}
        </div>

        {!coords && (
          <button className="loc-detect-btn" onClick={getCoords} disabled={geoLoading}>
            {Icons.pin(15)}
            <span>{geoLoading ? 'Detecting...' : 'Detect My Location'}</span>
          </button>
        )}

        {coords && !coordSent && (
          <button className="loc-send-btn" onClick={sendCoords}>
            {Icons.send(15)}
            <span>Send Location to Family</span>
          </button>
        )}

        {coordSent && (
          <div className="loc-success">
            {Icons.check(16)}
            <span>Location sent to all emergency contacts!</span>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="page-footer">
        <p>Powered by <strong>SafePulse</strong> · Personal Emergency ID</p>
        <p className="footer-note">Your location is only shared when you tap Send</p>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// DASHBOARD PAGE (Guardian view - alerts)
// ══════════════════════════════════════════════════════════════════════════════
function DashboardPage({ user, alerts, onClear }) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 60000);
    return () => clearInterval(id);
  }, []);

  const calls = alerts.filter(a => a.type === 'call').length;
  const emails = alerts.filter(a => a.type === 'email').length;
  const locs = alerts.filter(a => a.type === 'coords').length;

  const iconFor = (t) => {
    if (t === 'email') return <div className="al-icon al-email">{Icons.mail(16)}</div>;
    if (t === 'call') return <div className="al-icon al-call">{Icons.phone(16)}</div>;
    return <div className="al-icon al-coords">{Icons.pin(16)}</div>;
  };

  const labelFor = (t) => {
    if (t === 'email') return 'Emergency email opened';
    if (t === 'call') return 'Emergency call initiated';
    return 'Location coordinates received';
  };

  return (
    <div className="page-content">
      {/* Dashboard Header */}
      <div className="dash-header">
        <h1 className="dash-title">Dashboard</h1>
        <p className="dash-sub">Monitor alerts for {user.name}</p>
      </div>

      {/* Owner Banner */}
      <div className="owner-card">
        <div className={`owner-avatar ${user.profilePhoto ? 'has-photo' : ''}`}><Avatar user={user} size={44} /></div>
        <div className="owner-info">
          <h3 className="owner-name">{user.name}</h3>
          <p className="owner-detail">{user.medicalNote || 'No medical notes'} · {user.emergencyContacts.length} contacts</p>
        </div>
        <div className="owner-blood">🩸 {user.bloodGroup}</div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-value blue">{alerts.length}</span>
          <span className="stat-label">Total Alerts</span>
        </div>
        <div className="stat-card">
          <span className="stat-value green">{calls}</span>
          <span className="stat-label">Calls Made</span>
        </div>
        <div className="stat-card">
          <span className="stat-value cyan">{emails + locs}</span>
          <span className="stat-label">Email + Loc</span>
        </div>
      </div>

      {/* QR Card */}
      <div className="qr-section">
        <div className="qr-frame">
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(`https://safepulse.app/id/${user.uid}`)}&bgcolor=ffffff&color=1E3A8A&format=svg&margin=2`}
            width={130}
            height={130}
            alt="SafePulse QR"
          />
        </div>
        <div className="qr-details">
          <h3>🆘 Your SafePulse QR</h3>
          <p>Print and attach to wallet, bag, or wristband. Strangers can scan it in emergencies.</p>
          <div className="qr-uid">{user.uid}</div>
        </div>
      </div>

      {/* Alert Feed */}
      <div className="alert-section-header">
        <h2 className="alert-section-title">
          Live Alerts
          {alerts.length > 0 && <span className="count-badge">{alerts.length}</span>}
        </h2>
        {alerts.length > 0 && (
          <button className="clear-all-btn" onClick={onClear}>Clear all</button>
        )}
      </div>

      {alerts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🛡️</div>
          <h3>No alerts yet</h3>
          <p>Switch to &quot;Emergency&quot; tab and simulate a scan</p>
        </div>
      ) : (
        <div className="alert-feed">
          {alerts.map(a => (
            <div className="alert-item" key={a.id}>
              {iconFor(a.type)}
              <div className="alert-body">
                <span className="alert-type">{labelFor(a.type)}</span>
                {a.contact && <span className="alert-contact">Contact: {a.contact}</span>}
                {a.type === 'coords' && a.coords && (
                  <>
                    <span className="alert-detail">📍 {a.coords.lat}, {a.coords.lng}</span>
                    <a
                      className="alert-map-link"
                      href={`https://maps.google.com/?q=${a.coords.lat},${a.coords.lng}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {Icons.map(12)} Open in Maps
                    </a>
                  </>
                )}
                {a.type === 'email' && <span className="alert-detail">Email sent to {a.contact}</span>}
                {a.type === 'call' && <span className="alert-detail">Call initiated for {a.contact}</span>}
                <span className="alert-time">🕐 {timeAgo(a.ts)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// PROFILE / BARCODE CARD PAGE
// ══════════════════════════════════════════════════════════════════════════════
function ProfilePage({ user, onLogout, onDeleteAccount, onUpdateUser }) {
  const [copied, setCopied] = useState(false);
  const [uploading, setUploading] = useState(false);

  const copyUID = () => {
    navigator.clipboard.writeText(user.uid).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    setUploading(true);
    const reader = new FileReader();
    reader.onload = (ev) => {
      // Resize to save localStorage space
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX = 200;
        let w = img.width, h = img.height;
        if (w > h) { h = (h / w) * MAX; w = MAX; }
        else { w = (w / h) * MAX; h = MAX; }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        onUpdateUser({ profilePhoto: dataUrl });
        setUploading(false);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    onUpdateUser({ profilePhoto: null });
  };

  return (
    <div className="page-content">
      {/* Profile Header with Photo Upload */}
      <div className="profile-header">
        <div className="profile-avatar-wrap">
          <div className={`profile-avatar-large ${user.profilePhoto ? 'has-photo' : ''}`}>
            {user.profilePhoto ? (
              <img src={user.profilePhoto} alt={user.name} className="profile-photo" />
            ) : (
              user.avatarInitial
            )}
          </div>
          <label className="photo-upload-btn" htmlFor="photo-input" title="Add photo">
            {uploading ? (
              <span className="photo-spinner" />
            ) : (
              Icons.plus(14)
            )}
          </label>
          <input
            id="photo-input"
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            style={{ display: 'none' }}
          />
          {user.profilePhoto && (
            <button className="photo-remove-btn" onClick={removePhoto} title="Remove photo">
              {Icons.x(12)}
            </button>
          )}
        </div>
        <h1 className="profile-name">{user.name}</h1>
        <p className="profile-email">{user.email}</p>
        {!user.profilePhoto && (
          <p className="photo-hint">Tap + to add your photo</p>
        )}
      </div>

      {/* ID Card */}
      <div className="id-card">
        <div className="id-card-top">
          <div className="id-card-brand">
            <div className="id-card-logo">{Icons.pulse(16)}</div>
            <span>SafePulse ID</span>
          </div>
          <span className="id-card-uid">{user.uid}</span>
        </div>

        <div className="id-card-body">
          <div className="id-card-person">
            <div className={`id-card-avatar ${user.profilePhoto ? 'has-photo' : ''}`}>
              {user.profilePhoto ? (
                <img src={user.profilePhoto} alt={user.name} className="avatar-img" style={{ width: 42, height: 42, borderRadius: '50%', objectFit: 'cover' }} />
              ) : (
                user.avatarInitial
              )}
            </div>
            <div>
              <h3>{user.name}</h3>
              <p>Blood: {user.bloodGroup}</p>
            </div>
          </div>
        </div>

        <div className="id-card-barcode">
          <BarcodeCanvas
            value={user.uid}
            width={260}
            height={60}
            color="#1E3A8A"
            background="#FFFFFF"
          />
        </div>

        <div className="id-card-qr">
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(`https://safepulse.app/id/${user.uid}`)}&bgcolor=ffffff&color=1E3A8A&format=svg&margin=2`}
            width={80}
            height={80}
            alt="QR Code"
          />
          <div className="id-card-qr-text">
            <span className="id-qr-label">Scan to contact</span>
            <span className="id-qr-url">safepulse.app/id/{user.uid}</span>
          </div>
        </div>
      </div>

      {/* Copy UID */}
      <button className="copy-uid-btn" onClick={copyUID}>
        {copied ? Icons.check(16) : Icons.clipboard(16)}
        <span>{copied ? 'Copied!' : 'Copy SafePulse ID'}</span>
      </button>

      {/* Info Cards */}
      <div className="info-cards">
        <div className="info-card-item">
          <div className="info-card-icon icon-blood">{Icons.droplet(16)}</div>
          <div className="info-card-content">
            <span className="info-card-label">Blood Group</span>
            <span className="info-card-value">{user.bloodGroup}</span>
          </div>
        </div>

        <div className="info-card-item">
          <div className="info-card-icon icon-med">{Icons.clipboard(16)}</div>
          <div className="info-card-content">
            <span className="info-card-label">Medical Notes</span>
            <span className="info-card-value">{user.medicalNote || 'None specified'}</span>
          </div>
        </div>

        <div className="info-card-item">
          <div className="info-card-icon icon-contacts">{Icons.userPlus(16)}</div>
          <div className="info-card-content">
            <span className="info-card-label">Emergency Contacts</span>
            <span className="info-card-value">{user.emergencyContacts.length} contacts registered</span>
          </div>
        </div>

        <div className="info-card-item">
          <div className="info-card-icon icon-phone-info">{Icons.phone(16)}</div>
          <div className="info-card-content">
            <span className="info-card-label">Phone</span>
            <span className="info-card-value">{user.phone || 'Not provided'}</span>
          </div>
        </div>
      </div>

      {/* Contacts List */}
      <div className="section-label" style={{ marginTop: 8 }}>Your Emergency Contacts</div>
      {user.emergencyContacts.map((c, idx) => (
        <div className="mini-contact" key={idx}>
          <div className="mini-contact-avatar">{c.name.charAt(0).toUpperCase()}</div>
          <div className="mini-contact-info">
            <span className="mini-contact-name">{c.name}</span>
            <span className="mini-contact-phone">{c.phone}</span>
          </div>
          <span className="mini-contact-badge">{c.relation}</span>
        </div>
      ))}

      {/* Account Actions */}
      <div className="profile-account-actions">
        <button className="logout-btn" onClick={onLogout}>
          {Icons.chevronLeft(15)}
          <span>Logout</span>
        </button>
        <button className="delete-btn" onClick={onDeleteAccount}>
          {Icons.trash(15)}
          <span>Delete Account</span>
        </button>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// CONFIRM MODAL
// ══════════════════════════════════════════════════════════════════════════════
function ConfirmModal({ title, message, danger, onConfirm, onCancel }) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-box sp-animate-up" onClick={e => e.stopPropagation()}>
        <h3 className="modal-title">{title}</h3>
        <p className="modal-message">{message}</p>
        <div className="modal-actions">
          <button className="modal-cancel" onClick={onCancel}>Cancel</button>
          <button className={`modal-confirm ${danger ? 'danger' : ''}`} onClick={onConfirm}>
            {title}
          </button>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// ROOT APP
// ══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [authState, setAuthState] = useState('checking'); // checking | auth | signup | app
  const [db, setDb] = useState(() => loadDB());
  const [tab, setTab] = useState('emergency');
  const [modal, setModal] = useState(null); // { title, message, danger, onConfirm }

  // Check session on mount
  useEffect(() => {
    const session = checkSession();
    if (session.loggedIn) {
      setDb(session.db);
      setAuthState('app');
    } else {
      setAuthState('auth');
    }
  }, []);

  const refreshDb = () => setDb(loadDB());

  const handleSignup = (formData) => {
    const result = registerUser(formData);
    if (result.success) {
      refreshDb();
      setAuthState('app');
    } else {
      alert(result.error);
    }
  };

  const handleLogin = () => {
    refreshDb();
    setAuthState('app');
  };

  const handleAddAlert = (alert) => {
    dbAddAlert(alert);
    refreshDb();
  };

  const handleClearAlerts = () => {
    dbClearAlerts();
    refreshDb();
  };

  const handleUpdateUser = (updates) => {
    updateUser(updates);
    refreshDb();
  };

  const handleLogout = () => {
    setModal({
      title: 'Logout',
      message: 'Are you sure you want to logout from SafePulse?',
      danger: false,
      onConfirm: () => {
        logoutUser();
        setDb(loadDB());
        setTab('emergency');
        setAuthState('auth');
        setModal(null);
      }
    });
  };

  const handleDeleteAccount = () => {
    setModal({
      title: 'Delete Account',
      message: 'This will permanently delete your SafePulse account and all data. This cannot be undone.',
      danger: true,
      onConfirm: () => {
        deleteAccount();
        setDb(loadDB());
        setTab('emergency');
        setAuthState('auth');
        setModal(null);
      }
    });
  };

  // Loading
  if (authState === 'checking') return null;

  // Auth page (welcome / login / forgot)
  if (authState === 'auth') {
    return (
      <AuthPage
        onLogin={handleLogin}
        onGoToSignup={() => setAuthState('signup')}
      />
    );
  }

  // Signup flow
  if (authState === 'signup') {
    return (
      <SignupPage
        onComplete={handleSignup}
        onGoToLogin={() => setAuthState('auth')}
      />
    );
  }

  // Main app
  const user = db.user;
  if (!user) {
    setAuthState('auth');
    return null;
  }

  return (
    <div className="app-shell">
      <TopBar user={user} />

      <main className="app-main">
        {tab === 'emergency' && (
          <EmergencyPage user={user} onAlert={handleAddAlert} />
        )}
        {tab === 'dashboard' && (
          <DashboardPage user={user} alerts={db.alerts} onClear={handleClearAlerts} />
        )}
        {tab === 'profile' && (
          <ProfilePage user={user} onLogout={handleLogout} onDeleteAccount={handleDeleteAccount} onUpdateUser={handleUpdateUser} />
        )}
      </main>

      <BottomNav tab={tab} setTab={setTab} alertCount={db.alerts.length} />

      {modal && (
        <ConfirmModal
          title={modal.title}
          message={modal.message}
          danger={modal.danger}
          onConfirm={modal.onConfirm}
          onCancel={() => setModal(null)}
        />
      )}
    </div>
  );
}