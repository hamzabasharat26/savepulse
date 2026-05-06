# SafePulse — Personal Emergency ID 🆘

**SafePulse** is a mobile-first emergency identity app. Each user gets a unique **barcode** and **QR code** that a stranger can scan during an emergency to instantly reach family or guardians.

## 🔗 Live Demo

**[https://hamzabasharat26.github.io/savepulse/](https://hamzabasharat26.github.io/savepulse/)**

## ✨ Features

- **Multi-step Signup** — Name, email, phone, blood group, medical notes, emergency contacts
- **Unique Barcode & QR** — Every user gets a unique SafePulse ID with printable barcode
- **Emergency Scanner Page** — Strangers scan the code and can call/email family directly
- **Guardian Dashboard** — Live alert feed for calls, emails, and location shares
- **Profile Photo** — Optional profile photo upload with auto-resize
- **Privacy Masking** — Contact details are masked with reveal toggle
- **Location Sharing** — Share GPS coordinates with the user's emergency contacts
- **Offline-First** — All data persisted to localStorage

## 📱 Pages

| Tab | Description |
|-----|-------------|
| **Emergency** | What strangers see — hero card, masked contacts, location sharing |
| **Dashboard** | Guardian view — alert stats, QR code, live alert feed |
| **My Card** | User profile with photo, ID card with barcode + QR, medical info |

## 🛠 Tech Stack

- **React 19** + **Vite 8**
- **Vanilla CSS** — Mobile-first design system
- **Canvas API** — Pure barcode rendering (zero dependencies)
- **localStorage** — Client-side data persistence
- **GitHub Pages** — Automated deployment via GitHub Actions

## 🚀 Local Development

```bash
npm install
npm run dev
```

## 📦 Build & Deploy

```bash
npm run build
```

Deployment is automatic via GitHub Actions on push to `main` branch.

## 📁 Project Structure

```
src/
├── main.jsx          # Entry point
├── index.css         # Global design system
├── App.jsx           # Root + all page components
├── App.css           # Page styles
├── SignupPage.jsx    # Multi-step onboarding
├── SignupPage.css    # Signup styles
├── Icons.jsx         # SVG icon library
├── BarcodeCanvas.jsx # Canvas barcode renderer
└── db.js             # localStorage database
```

## 📄 License

MIT
