import { useState, useEffect } from "react";

// ─── In-memory DB ─────────────────────────────────────────────────────────────
const DB = {
owner: {
name: "Alex Johnson",
avatarInitial: "AJ",
bloodGroup: "O+",
medicalNote: "Allergic to penicillin",
contacts: [
{ id: 1, relation: "Mother", name: "Sarah Johnson", email: "sarah.j@email.com", phone: "+1 (555) 247-8819" },
{ id: 2, relation: "Guardian", name: "Dr. Mark Evans", email: "m.evans@clinic.com", phone: "+1 (555) 391-4402" },
],
},
alerts: [],
nextId: 1,
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function maskEmail(e) {
if (!e) return "";
const [local, domain] = e.split("@");
return local.slice(0, 2) + "•••" + "@" + domain;
}
function maskPhone(p) {
if (!p) return "";
const digits = p.replace(/\D/g, "");
return p.slice(0, 5) + " ••••• " + digits.slice(-2);
}
function timeAgo(ts) {
const s = Math.floor((Date.now() - ts) / 1000);
if (s < 60) return `${s}s ago`;
if (s < 3600) return `${Math.floor(s / 60)}m ago`;
return `${Math.floor(s / 3600)}h ago`;
}

const QR_URL = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent("https://safepulse.app/id/AJ7X2")}&bgcolor=ffffff&color=1B4FD8&format=svg&margin=2`;

// ─── Icons ────────────────────────────────────────────────────────────────────
const Ico = {
mail: <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>,
phone: <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.61 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>,
pin: <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>,
eye: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>,
eyeOff: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>,
send: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>,
check: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>,
pulse: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
shield: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
map: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>,
alert: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
};

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500&display=swap');

*,*::before,*::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
--blue:       #1B4FD8;
--blue-dark:  #1340B0;
--blue-deep:  #0D2D7A;
--blue-mid:   rgba(27,79,216,0.12);
--blue-soft:  rgba(27,79,216,0.07);
--blue-glow:  rgba(27,79,216,0.22);
--teal:       #0EA5C9;
--teal-soft:  rgba(14,165,201,0.09);
--green:      #0F9B6A;
--green-soft: rgba(15,155,106,0.09);
--amber:      #D97706;
--amber-soft: rgba(217,119,6,0.09);
--white:      #FFFFFF;
--bg:         #F0F4FF;
--bg2:        #E8EEFE;
--card:       #FFFFFF;
--border:     #DDE4F5;
--border2:    #C8D3F0;
--text:       #0D1B4B;
--text2:      #3A4A7A;
--muted:      #7A89B8;
--font:       'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
--mono:       'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
--r:          18px;
--shadow:     0 2px 12px rgba(27,79,216,0.08), 0 1px 3px rgba(0,0,0,0.04);
--shadow-lg:  0 8px 40px rgba(27,79,216,0.18), 0 2px 8px rgba(0,0,0,0.06);
--shadow-btn: 0 4px 16px rgba(27,79,216,0.35);
}

body { background: var(--bg); color: var(--text); font-family: var(--font); -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
button { outline: none; }
.app { min-height: 100vh; }

/* ── NAV ── */
.nav {
background: var(--white);
border-bottom: 1.5px solid var(--border);
display: flex; align-items: center; justify-content: space-between;
padding: 0 24px; height: 60px;
position: sticky; top: 0; z-index: 100;
box-shadow: 0 1px 12px rgba(27,79,216,0.06);
}
.nav-brand {
display: flex; align-items: center; gap: 9px;
font-weight: 800; font-size: 17px; letter-spacing: -.5px; color: var(--blue);
}
.nav-logo-wrap {
width: 32px; height: 32px; background: var(--blue); border-radius: 9px;
display: flex; align-items: center; justify-content: center; color: white;
}
.nav-tabs { display: flex; gap: 3px; background: var(--bg); border-radius: 11px; padding: 3px; border: 1px solid var(--border); }
.ntab {
padding: 7px 18px; border-radius: 9px; border: none; cursor: pointer;
font-family: var(--font); font-size: 13px; font-weight: 700;
background: transparent; color: var(--muted); transition: all .18s;
}
.ntab.on { background: var(--blue); color: white; box-shadow: var(--shadow-btn); }
.ntab:not(.on):hover { color: var(--text); }
.badge {
display: inline-flex; align-items: center; justify-content: center;
background: var(--blue); color: #fff; font-size: 10px; font-weight: 800;
border-radius: 100px; padding: 1px 6px; margin-left: 5px;
}

/* ══ SCANNER PAGE ══ */
.scan-wrap { max-width: 440px; margin: 0 auto; padding: 24px 16px 60px; }

/* Hero card */
.hero-card {
background: linear-gradient(145deg, var(--blue) 0%, var(--blue-dark) 55%, var(--blue-deep) 100%);
border-radius: 24px; padding: 28px 24px 24px; margin-bottom: 16px;
color: white; position: relative; overflow: hidden;
box-shadow: var(--shadow-lg);
}
.hero-card::before {
content: ''; position: absolute; top: -60px; right: -60px;
width: 220px; height: 220px; border-radius: 50%;
background: rgba(255,255,255,0.06);
}
.hero-card::after {
content: ''; position: absolute; bottom: -80px; left: -40px;
width: 240px; height: 240px; border-radius: 50%;
background: rgba(255,255,255,0.04);
}
/* Pulse rings behind avatar */
.pulse-rings {
position: absolute; top: 22px; right: 22px; width: 64px; height: 64px; z-index: 1;
}
.ring {
position: absolute; border-radius: 50%; border: 1.5px solid rgba(255,255,255,0.2);
animation: ringPulse 2.4s ease-out infinite;
}
.ring1 { inset: 0; animation-delay: 0s; }
.ring2 { inset: -10px; animation-delay: .6s; }
.ring3 { inset: -20px; animation-delay: 1.2s; }
@keyframes ringPulse {
0%   { opacity: .6; transform: scale(1); }
100% { opacity: 0;  transform: scale(1.5); }
}
.ecg-icon {
width: 64px; height: 64px; background: rgba(255,255,255,0.15);
border: 1.5px solid rgba(255,255,255,0.3); border-radius: 50%;
display: flex; align-items: center; justify-content: center;
position: absolute; top: 22px; right: 22px; z-index: 2;
}

.hero-top { margin-bottom: 18px; position: relative; z-index: 2; }
.hero-eyebrow {
font-size: 10px; font-weight: 700; letter-spacing: 2.5px;
text-transform: uppercase; opacity: .65; margin-bottom: 8px;
display: flex; align-items: center; gap: 7px;
}
.live-dot {
width: 7px; height: 7px; border-radius: 50%; background: #4ADE80;
box-shadow: 0 0 0 0 rgba(74,222,128,.6);
animation: livePulse 1.6s infinite;
}
@keyframes livePulse {
0%   { box-shadow: 0 0 0 0 rgba(74,222,128,.6); }
70%  { box-shadow: 0 0 0 8px rgba(74,222,128,0); }
100% { box-shadow: 0 0 0 0 rgba(74,222,128,0); }
}

.person-row { display: flex; align-items: center; gap: 14px; position: relative; z-index: 2; }
.person-av {
width: 54px; height: 54px; border-radius: 50%;
background: rgba(255,255,255,0.18); border: 2px solid rgba(255,255,255,0.4);
display: flex; align-items: center; justify-content: center;
font-size: 20px; font-weight: 800; flex-shrink: 0; letter-spacing: -.5px;
}
.person-name { font-size: 23px; font-weight: 800; letter-spacing: -.6px; line-height: 1.1; }
.person-sub  { font-size: 13px; opacity: .7; margin-top: 3px; font-weight: 500; }

.med-strip {
display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
background: rgba(255,255,255,0.11); border: 1px solid rgba(255,255,255,0.18);
border-radius: 12px; padding: 10px 14px; margin-top: 16px; position: relative; z-index: 2;
}
.med-chip {
display: flex; align-items: center; gap: 5px;
background: rgba(255,255,255,0.16); border-radius: 8px;
padding: 4px 10px; font-size: 12px; font-weight: 700;
}
.blood-chip { background: rgba(255,255,255,0.26); font-size: 13px; }

/* Notice */
.notice {
background: #EEF4FF; border: 1.5px solid var(--border2);
border-radius: 14px; padding: 13px 15px; margin-bottom: 18px;
display: flex; align-items: flex-start; gap: 10px;
}
.notice-icon { color: var(--blue); flex-shrink: 0; margin-top: 1px; }
.notice-text { font-size: 13px; color: var(--text2); line-height: 1.55; font-weight: 600; }
.notice-text strong { color: var(--blue); }

/* Section label */
.sec-label {
font-size: 10px; font-weight: 800; letter-spacing: 2px; text-transform: uppercase;
color: var(--muted); margin-bottom: 10px; padding-left: 2px;
}

/* Contact card */
.contact-block {
background: var(--card); border: 1.5px solid var(--border);
border-radius: 20px; margin-bottom: 14px; overflow: hidden;
box-shadow: var(--shadow);
}
.contact-hd {
display: flex; align-items: center; justify-content: space-between;
padding: 13px 16px 11px; border-bottom: 1px solid var(--border);
background: var(--bg-soft);
}
.rel-badge {
background: var(--blue-mid); color: var(--blue);
font-size: 10px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase;
border-radius: 7px; padding: 3px 9px;
}
.contact-name { font-size: 14px; font-weight: 800; color: var(--text); }

.info-row {
display: flex; align-items: center; padding: 12px 16px;
border-bottom: 1px solid #F0F4FF; gap: 11px;
}
.info-row:last-child { border-bottom: none; }

.info-ic {
width: 36px; height: 36px; border-radius: 10px;
display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.ic-mail  { background: var(--teal-soft);  color: var(--teal); }
.ic-phone { background: var(--green-soft); color: var(--green); }

.info-inner { flex: 1; min-width: 0; }
.info-lbl { font-size: 10px; font-weight: 700; color: var(--muted); letter-spacing: .8px; text-transform: uppercase; margin-bottom: 3px; }
.info-val {
font-family: var(--mono); font-size: 12.5px; font-weight: 500;
display: flex; align-items: center; gap: 6px; color: var(--text);
}
.reveal-btn {
background: none; border: none; cursor: pointer; color: var(--muted);
padding: 3px; display: flex; align-items: center; transition: color .15s;
}
.reveal-btn:hover { color: var(--blue); }

.act-btn {
display: flex; align-items: center; gap: 5px;
padding: 8px 13px; border-radius: 10px; border: none; cursor: pointer;
font-family: var(--font); font-size: 12px; font-weight: 700;
white-space: nowrap; transition: all .16s; flex-shrink: 0;
}
.btn-email { background: var(--teal-soft); color: var(--teal); }
.btn-email:hover { background: rgba(14,165,201,.18); transform: translateY(-1px); }
.btn-call  { background: var(--green-soft); color: var(--green); }
.btn-call:hover  { background: rgba(15,155,106,.18); transform: translateY(-1px); }

/* Location */
.loc-section {
background: var(--card); border: 1.5px solid var(--border);
border-radius: 20px; padding: 18px; box-shadow: var(--shadow); margin-bottom: 18px;
}
.loc-title { font-size: 14px; font-weight: 800; margin-bottom: 4px; display: flex; align-items: center; gap: 8px; color: var(--text); }
.loc-sub { font-size: 12.5px; color: var(--muted); margin-bottom: 14px; line-height: 1.55; font-weight: 600; }
.coord-box {
background: var(--bg); border: 1.5px solid var(--border); border-radius: 11px;
padding: 11px 14px; font-family: var(--mono); font-size: 12px; color: var(--muted);
margin-bottom: 11px; min-height: 42px; display: flex; align-items: center; gap: 8px;
}
.coord-box.got { color: var(--text); border-color: var(--blue-glow); background: var(--blue-soft); }
.coord-live { width: 8px; height: 8px; border-radius: 50%; background: var(--green); flex-shrink: 0; animation: blink 1.4s infinite; }
@keyframes blink { 0%,100% { opacity:1; } 50% { opacity:.2; } }

.detect-btn {
width: 100%; padding: 12px; border-radius: 12px; border: 1.5px solid var(--border);
background: var(--bg); color: var(--text2);
font-family: var(--font); font-size: 13px; font-weight: 700;
display: flex; align-items: center; justify-content: center; gap: 7px;
cursor: pointer; transition: all .18s; margin-bottom: 8px;
}
.detect-btn:hover { border-color: var(--blue); color: var(--blue); background: var(--blue-soft); }

.send-btn {
width: 100%; padding: 14px; border-radius: 12px; border: none; cursor: pointer;
background: var(--blue); color: white;
font-family: var(--font); font-size: 14px; font-weight: 800;
display: flex; align-items: center; justify-content: center; gap: 8px;
transition: all .2s; box-shadow: var(--shadow-btn);
}
.send-btn:hover { background: var(--blue-dark); transform: translateY(-1px); box-shadow: 0 8px 24px rgba(27,79,216,.4); }
.send-btn:disabled { opacity: .4; cursor: not-allowed; transform: none; box-shadow: none; }

.success-pill {
display: flex; align-items: center; gap: 9px;
background: var(--green-soft); border: 1.5px solid rgba(15,155,106,.2);
border-radius: 12px; padding: 13px 16px; color: var(--green);
font-size: 13px; font-weight: 700; animation: popIn .3s ease;
}
@keyframes popIn { from { opacity:0; transform:scale(.95); } to { opacity:1; transform:scale(1); } }

.footer { text-align: center; font-size: 11px; color: var(--muted); line-height: 1.7; font-weight: 600; }
.footer strong { color: var(--blue); }

/* ══ DASHBOARD ══ */
.dash { max-width: 880px; margin: 0 auto; padding: 30px 16px 64px; }

.dash-top { display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 16px; margin-bottom: 26px; }
.dash-title { font-size: 26px; font-weight: 800; letter-spacing: -.8px; color: var(--text); }
.dash-sub { font-size: 13px; color: var(--muted); margin-top: 3px; font-weight: 600; }

.owner-banner {
background: linear-gradient(120deg, var(--blue) 0%, var(--blue-dark) 100%);
border-radius: 20px; padding: 20px 22px; margin-bottom: 20px;
display: flex; align-items: center; gap: 16px; flex-wrap: wrap;
box-shadow: var(--shadow-lg); color: white;
}
.owner-av {
width: 50px; height: 50px; border-radius: 50%;
background: rgba(255,255,255,0.2); border: 2px solid rgba(255,255,255,0.35);
display: flex; align-items: center; justify-content: center;
font-weight: 800; font-size: 17px; flex-shrink: 0;
}
.owner-name  { font-size: 16px; font-weight: 800; }
.owner-detail { font-size: 12px; opacity: .7; margin-top: 2px; font-weight: 500; }
.blood-tag {
margin-left: auto; background: rgba(255,255,255,0.18);
border: 1px solid rgba(255,255,255,0.3); border-radius: 10px;
padding: 6px 14px; font-size: 14px; font-weight: 800;
}

.stats { display: grid; grid-template-columns: repeat(3,1fr); gap: 12px; margin-bottom: 22px; }
.stat {
background: var(--card); border: 1.5px solid var(--border);
border-radius: 16px; padding: 18px 20px; box-shadow: var(--shadow);
}
.stat-n { font-size: 34px; font-weight: 800; letter-spacing: -1.5px; }
.stat-n.blue  { color: var(--blue); }
.stat-n.green { color: var(--green); }
.stat-n.teal  { color: var(--teal); }
.stat-l { font-size: 11px; color: var(--muted); font-weight: 700; letter-spacing: .8px; text-transform: uppercase; margin-top: 4px; }

.qr-card {
background: var(--card); border: 1.5px solid var(--border);
border-radius: 20px; padding: 22px; box-shadow: var(--shadow);
margin-bottom: 22px; display: flex; align-items: center; gap: 22px; flex-wrap: wrap;
}
.qr-frame {
border-radius: 14px; overflow: hidden;
border: 2px solid var(--border2); background: white; flex-shrink: 0;
box-shadow: 0 4px 16px rgba(27,79,216,.1);
}
.qr-info { flex: 1; min-width: 200px; }
.qr-info h3 { font-size: 16px; font-weight: 800; letter-spacing: -.4px; margin-bottom: 6px; }
.qr-info p { font-size: 13px; color: var(--muted); line-height: 1.6; margin-bottom: 12px; font-weight: 600; }
.qr-url {
font-family: var(--mono); font-size: 11px; background: var(--bg);
border: 1px solid var(--border); border-radius: 9px;
padding: 8px 12px; color: var(--muted); word-break: break-all;
}

.sec-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.sec-title { font-size: 17px; font-weight: 800; color: var(--text); }
.clear-btn {
font-size: 12px; color: var(--muted); background: none;
border: 1.5px solid var(--border); border-radius: 8px;
padding: 5px 13px; cursor: pointer; font-family: var(--font); font-weight: 700; transition: all .15s;
}
.clear-btn:hover { border-color: var(--blue); color: var(--blue); }

.alert-list { display: flex; flex-direction: column; gap: 10px; }
.alert-item {
background: var(--card); border: 1.5px solid var(--border);
border-radius: 15px; padding: 15px 16px; box-shadow: var(--shadow);
display: flex; gap: 13px; align-items: flex-start;
animation: slideIn .3s ease;
}
@keyframes slideIn { from { opacity:0; transform:translateY(-8px); } to { opacity:1; transform:translateY(0); } }

.al-icon {
width: 38px; height: 38px; border-radius: 11px;
display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.al-email  { background: var(--teal-soft);  color: var(--teal);  }
.al-call   { background: var(--green-soft); color: var(--green); }
.al-coords { background: var(--blue-mid);   color: var(--blue);  }

.al-body { flex: 1; }
.al-type    { font-size: 13px; font-weight: 800; margin-bottom: 2px; color: var(--text); }
.al-contact { font-size: 12px; color: var(--muted); font-weight: 600; margin-bottom: 2px; }
.al-detail  { font-family: var(--mono); font-size: 12px; color: var(--muted); }
.al-ts      { font-size: 11px; color: var(--muted); margin-top: 5px; font-weight: 600; }
.map-link {
display: inline-flex; align-items: center; gap: 4px;
font-size: 12px; color: var(--blue); font-weight: 700; margin-top: 5px;
background: var(--blue-soft); border-radius: 7px; padding: 4px 9px; text-decoration: none;
}
.map-link:hover { background: var(--blue-mid); }

.empty {
background: var(--card); border: 1.5px solid var(--border);
border-radius: 18px; padding: 52px 24px; text-align: center;
}
.empty-ic { font-size: 40px; margin-bottom: 12px; }
.empty-t  { font-size: 15px; font-weight: 800; color: var(--muted); }
.empty-s  { font-size: 13px; color: var(--muted); margin-top: 4px; font-weight: 600; }

@media (max-width: 500px) {
.stats { grid-template-columns: 1fr 1fr; }
.stats .stat:last-child { grid-column: span 2; }
.qr-card { flex-direction: column; }
.owner-banner { flex-direction: column; align-items: flex-start; }
.blood-tag { margin-left: 0; }
}
`;

// ─── Scanner Page (Stranger View) ─────────────────────────────────────────────
function ScannerPage({ addAlert }) {
const owner = DB.owner;
const [revealed, setRevealed] = useState({});
const [coords, setCoords] = useState(null);
const [geoLoading, setGeoLoading] = useState(false);
const [coordSent, setCoordSent] = useState(false);

const toggle = (key) => setRevealed(r => ({ ...r, [key]: !r[key] }));

const getCoords = () => {
setGeoLoading(true);
navigator.geolocation.getCurrentPosition(
(p) => { setCoords({ lat: p.coords.latitude.toFixed(5), lng: p.coords.longitude.toFixed(5) }); setGeoLoading(false); },
(err)  => { 
  console.warn(err);
  // Fallback if user denies or timeout
  setCoords({ lat: "37.77493", lng: "-122.41942" }); setGeoLoading(false); 
},
{ enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
);
};

const sendCoords = () => {
if (!coords) return;
addAlert({ id: DB.nextId++, type: "coords", coords, contact: "All Contacts", ts: Date.now() });
setCoordSent(true);
};

const logAction = (type, contactName, email, phone) => {
addAlert({ id: DB.nextId++, type, contact: contactName, ts: Date.now() });
if (type === "email") window.open(`mailto:${email}?subject=Emergency: ${owner.name} needs assistance`);
if (type === "call")  window.open(`tel:${phone}`);
};

return (
<div className="scan-wrap">


  {/* Hero */}
  <div className="hero-card">
    <div className="pulse-rings">
      <div className="ring ring1" /><div className="ring ring2" /><div className="ring ring3" />
    </div>
    <div className="ecg-icon">{Ico.pulse}</div>

    <div className="hero-top">
      <div className="hero-eyebrow">
        <span className="live-dot" /> Emergency Contact Card
      </div>
    </div>

    <div className="person-row">
      <div className="person-av">{owner.avatarInitial}</div>
      <div>
        <div className="person-name">{owner.name}</div>
        <div className="person-sub">This person may need your help</div>
      </div>
    </div>

    <div className="med-strip">
      <div className="med-chip blood-chip">🩸 {owner.bloodGroup}</div>
      <div className="med-chip">⚠️ {owner.medicalNote}</div>
    </div>
  </div>

  {/* Context notice */}
  <div className="notice">
    <span className="notice-icon">{Ico.alert}</span>
    <div className="notice-text">
      You scanned a <strong>SafePulse</strong> emergency card. Contact the family or guardian below to report an emergency. <strong>Details are masked for privacy</strong> — tap the eye icon to reveal.
    </div>
  </div>

  {/* Contacts */}
  <div className="sec-label">Emergency Contacts</div>

  {owner.contacts.map((c) => {
    const ek = `${c.id}-e`, pk = `${c.id}-p`;
    return (
      <div className="contact-block" key={c.id}>
        <div className="contact-hd">
          <span className="rel-badge">{c.relation}</span>
          <span className="contact-name">{c.name}</span>
        </div>

        {/* Email */}
        <div className="info-row">
          <div className="info-ic ic-mail">{Ico.mail}</div>
          <div className="info-inner">
            <div className="info-lbl">Email</div>
            <div className="info-val">
              <span>{revealed[ek] ? c.email : maskEmail(c.email)}</span>
              <button className="reveal-btn" onClick={() => toggle(ek)}>
                {revealed[ek] ? Ico.eyeOff : Ico.eye}
              </button>
            </div>
          </div>
          <button className="act-btn btn-email" onClick={() => logAction("email", c.name, c.email)}>
            {Ico.mail} Send Email
          </button>
        </div>

        {/* Phone */}
        <div className="info-row">
          <div className="info-ic ic-phone">{Ico.phone}</div>
          <div className="info-inner">
            <div className="info-lbl">Phone</div>
            <div className="info-val">
              <span>{revealed[pk] ? c.phone : maskPhone(c.phone)}</span>
              <button className="reveal-btn" onClick={() => toggle(pk)}>
                {revealed[pk] ? Ico.eyeOff : Ico.eye}
              </button>
            </div>
          </div>
          <button className="act-btn btn-call" onClick={() => logAction("call", c.name, null, c.phone)}>
            {Ico.phone} Call Now
          </button>
        </div>
      </div>
    );
  })}

  {/* Location */}
  <div className="loc-section">
    <div className="loc-title">{Ico.pin} Share Your Location</div>
    <div className="loc-sub">
      Send your coordinates so the family knows exactly where this person is right now.
    </div>
    <div className={`coord-box ${coords ? "got" : ""}`}>
      {coords
        ? <><span className="coord-live" />{coords.lat}, {coords.lng}</>
        : <span>Your location not detected yet</span>}
    </div>
    {!coords && (
      <button className="detect-btn" onClick={getCoords} disabled={geoLoading}>
        {Ico.pin} {geoLoading ? "Detecting location..." : "Detect My Location"}
      </button>
    )}
    {coords && !coordSent && (
      <button className="send-btn" onClick={sendCoords}>
        {Ico.send} Send Location to Family
      </button>
    )}
    {coordSent && (
      <div className="success-pill">
        {Ico.check} Location sent to all emergency contacts!
      </div>
    )}
  </div>

  <div className="footer">
    Powered by <strong>SafePulse</strong> · Personal Emergency ID<br />
    Your location is only shared when you tap Send
  </div>
</div>


);
}

// ─── Owner / Guardian Dashboard ───────────────────────────────────────────────
function Dashboard({ alerts, clearAlerts }) {
const [tick, setTick] = useState(0);
useEffect(() => {
const id = setInterval(() => setTick(t => t + 1), 60000); // Only re-render every minute for timestamps
return () => clearInterval(id);
}, []);

const owner  = DB.owner;
const calls  = alerts.filter(a => a.type === "call").length;
const emails = alerts.filter(a => a.type === "email").length;
const locs   = alerts.filter(a => a.type === "coords").length;

const iconFor  = (t) => {
if (t === "email")  return <div className="al-icon al-email">{Ico.mail}</div>;
if (t === "call")   return <div className="al-icon al-call">{Ico.phone}</div>;
return <div className="al-icon al-coords">{Ico.pin}</div>;
};
const labelFor = (t) => {
if (t === "email")  return "Emergency email opened";
if (t === "call")   return "Emergency call initiated";
return "Location coordinates received";
};

return (
<div className="dash">
<div className="dash-top">
<div>
<div className="dash-title">Guardian Dashboard</div>
<div className="dash-sub">Monitor SafePulse alerts for {owner.name}</div>
</div>
</div>


  {/* Owner banner */}
  <div className="owner-banner">
    <div className="owner-av">{owner.avatarInitial}</div>
    <div>
      <div className="owner-name">{owner.name}</div>
      <div className="owner-detail">{owner.medicalNote} · {owner.contacts.length} emergency contacts</div>
    </div>
    <div className="blood-tag">🩸 {owner.bloodGroup}</div>
  </div>

  {/* Stats */}
  <div className="stats">
    <div className="stat"><div className="stat-n blue">{alerts.length}</div><div className="stat-l">Total Alerts</div></div>
    <div className="stat"><div className="stat-n green">{calls}</div><div className="stat-l">Calls Made</div></div>
    <div className="stat"><div className="stat-n teal">{emails + locs}</div><div className="stat-l">Email + Location</div></div>
  </div>

  {/* QR sticker */}
  <div className="qr-card">
    <div className="qr-frame">
      <img src={QR_URL} width={148} height={148} alt="SafePulse QR" />
    </div>
    <div className="qr-info">
      <h3>🆘 Your SafePulse QR Card</h3>
      <p>Print and attach to a wallet, lanyard, bag, or wristband. A stranger who scans it can instantly reach your family or guardian in an emergency.</p>
      <div className="qr-url">https://safepulse.app/id/AJ7X2</div>
    </div>
  </div>

  {/* Alert feed */}
  <div className="sec-head">
    <div className="sec-title">
      Live Alerts
      {alerts.length > 0 && <span className="badge" style={{ marginLeft: 8 }}>{alerts.length}</span>}
    </div>
    {alerts.length > 0 && (
      <button className="clear-btn" onClick={clearAlerts}>
        Clear all
      </button>
    )}
  </div>

  {alerts.length === 0 ? (
    <div className="empty">
      <div className="empty-ic">🛡️</div>
      <div className="empty-t">No alerts yet</div>
      <div className="empty-s">Switch to "Emergency Page" and simulate a stranger scanning your card</div>
    </div>
  ) : (
    <div className="alert-list">
      {alerts.map(a => (
        <div className="alert-item" key={a.id}>
          {iconFor(a.type)}
          <div className="al-body">
            <div className="al-type">{labelFor(a.type)}</div>
            {a.contact && <div className="al-contact">Contact: {a.contact}</div>}
            {a.type === "coords" && a.coords && (
              <>
                <div className="al-detail">📍 {a.coords.lat}, {a.coords.lng}</div>
                <a className="map-link" href={`https://maps.google.com/?q=${a.coords.lat},${a.coords.lng}`} target="_blank" rel="noreferrer">
                  {Ico.map} Open in Google Maps
                </a>
              </>
            )}
            {a.type === "email" && <div className="al-detail">Stranger sent emergency email to {a.contact}</div>}
            {a.type === "call"  && <div className="al-detail">Stranger tapped Call Now for {a.contact}</div>}
            <div className="al-ts">🕐 {timeAgo(a.ts)}</div>
          </div>
        </div>
      ))}
    </div>
  )}
</div>


);
}

// ─── Root ─────────────────────────────────────────────────────────────────────
export default function App() {
const [tab, setTab] = useState("scan");
const [alerts, setAlerts] = useState(DB.alerts);

const addAlert = (alert) => {
  const updated = [alert, ...alerts];
  DB.alerts = updated;
  setAlerts(updated);
};

const clearAlerts = () => {
  DB.alerts = [];
  setAlerts([]);
};

return (
<>
<style>{CSS}</style>
<div className="app">
<nav className="nav">
<div className="nav-brand">
<div className="nav-logo-wrap">{Ico.pulse}</div>
SafePulse
</div>
<div className="nav-tabs">
<button className={`ntab ${tab === "scan" ? "on" : ""}`} onClick={() => setTab("scan")}>
🆘 Emergency Page
</button>
<button className={`ntab ${tab === "dash" ? "on" : ""}`} onClick={() => setTab("dash")}>
Dashboard
{alerts.length > 0 && <span className="badge">{alerts.length}</span>}
</button>
</div>
</nav>


    {tab === "scan" ? <ScannerPage addAlert={addAlert} /> : <Dashboard alerts={alerts} clearAlerts={clearAlerts} />}
  </div>
</>


);
}