<div align="center">

  <!-- Animated Logo -->
  <img src="public/favora-animated.svg" alt="Favora.pics" width="480" />

  <br/><br/>

  <!-- Typing effect tagline -->
  <a href="https://git.io/typing-svg"><img src="https://readme-typing-svg.herokuapp.com?font=Plus+Jakarta+Sans&weight=600&size=20&pause=1000&color=2CB0D4&center=true&vCenter=true&random=false&width=500&lines=Deliver+stunning+galleries+to+your+clients+%F0%9F%93%B8;Let+clients+pick+their+favorite+shots+%E2%9C%A8;Automated+payments+%26+subscription+management+%F0%9F%92%B3;Built+for+professional+photographers+%F0%9F%8E%AF" alt="Typing SVG" /></a>

  <br/><br/>

  <!-- Badges Row 1: Tech -->
  <img src="https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=next.js&logoColor=white" />
  <img src="https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Framer_Motion-0055FF?style=for-the-badge&logo=framer&logoColor=white" />

  <br/>

  <!-- Badges Row 2: Infra -->
  <img src="https://img.shields.io/badge/Turso_/_libSQL-00e5ff?style=for-the-badge&logo=sqlite&logoColor=black" />
  <img src="https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" />
  <img src="https://img.shields.io/badge/Google_OAuth-4285F4?style=for-the-badge&logo=google&logoColor=white" />
  <img src="https://img.shields.io/badge/Nodemailer-22B573?style=for-the-badge&logo=minutemailer&logoColor=white" />

  <br/><br/>

  <!-- Quick action links -->
  <a href="#-quick-start"><img src="https://img.shields.io/badge/🚀_Get_Started-2CB0D4?style=for-the-badge" /></a>
  <a href="#-features"><img src="https://img.shields.io/badge/✨_Features-0d3347?style=for-the-badge" /></a>
  <a href="#-project-structure"><img src="https://img.shields.io/badge/📁_Structure-1a3a4a?style=for-the-badge" /></a>
  <a href="#-env-variables"><img src="https://img.shields.io/badge/🔐_Env_Setup-333?style=for-the-badge" /></a>

</div>

<br/>

---

<br/>

## 📸 What is Favora.pics?

> **Favora.pics** is a premium **photo selection & delivery platform** built specifically for professional photographers and studios. It replaces the messy Google Drive link → WhatsApp chat workflow with a beautiful, PIN-protected client gallery where clients can browse, select, and approve photos in real-time.

<br/>

<div align="center">
  <table>
    <tr>
      <td align="center" width="33%">
        <img src="https://img.icons8.com/fluency/48/camera.png" width="36" /><br/>
        <strong>Client Galleries</strong><br/>
        <sub>Beautiful, responsive galleries<br/>with PIN-protected access</sub>
      </td>
      <td align="center" width="33%">
        <img src="https://img.icons8.com/fluency/48/checked-2.png" width="36" /><br/>
        <strong>Photo Selection</strong><br/>
        <sub>Clients pick favorites<br/>with real-time sync</sub>
      </td>
      <td align="center" width="33%">
        <img src="https://img.icons8.com/fluency/48/bank-card-back-side.png" width="36" /><br/>
        <strong>Auto Payments</strong><br/>
        <sub>QRIS & Virtual Account<br/>via Pakasir Gateway</sub>
      </td>
    </tr>
  </table>
</div>

<br/>

---

## ✨ Features

<table>
<tr>
<td>

### 🎨 Frontend
- ⚡ **Next.js 16** App Router + React 19
- 🎭 **Glassmorphism UI** — custom design system (no Tailwind)
- ✨ **Framer Motion** micro-animations
- 📱 **Mobile-first** responsive layout
- 🌗 **Dark / Light mode** toggle
- 🖼️ **Masonry grid** photo layout

</td>
<td>

### 🔧 Backend
- 🔐 **JWT Auth** + Google OAuth 2.0
- 📧 **Email OTP** verification (Nodemailer)
- 🛡️ **reCAPTCHA v2** bot protection
- 💳 **Pakasir** payment gateway integration
- 🗃️ **Turso / libSQL** database
- 📤 **Google Drive** cloud sync

</td>
</tr>
<tr>
<td>

### 📄 Pages & Routes
- 🏠 Landing page with hero video
- 📊 Dashboard (projects, analytics, clients)
- 👤 Profile management + avatar crop
- 📝 Blog & Documentation (CMS)
- 🏢 Enterprise portal
- ⚖️ Terms, Privacy, Cookies, Support

</td>
<td>

### 🛠️ Utilities
- 📸 Image crop & resize (react-easy-crop)
- 📊 QR Code generation
- 📑 PDF / ZIP export (jsPDF, JSZip)
- 🎯 Interactive onboarding (Driver.js)
- 🔄 Auto payment polling
- 🔒 ToS & Privacy consent on all auth flows

</td>
</tr>
</table>

---

## 📁 Project Structure

```
favora/
├── 📂 public/                    # Static assets (images, SVG icons, intro video)
├── 📂 src/
│   ├── 📂 app/
│   │   ├── 📂 api/               # API Routes (auth, user, admin, blog, payments)
│   │   ├── 📂 dashboard/         # Dashboard pages (projects, analytics, upgrade, profile)
│   │   ├── 📂 login/             # Login + forgot password flow
│   │   ├── 📂 register/          # Registration flow
│   │   ├── 📂 blog/              # Blog listing & detail pages
│   │   ├── 📂 docs/              # Documentation & interactive tutorial
│   │   ├── 📂 [slug]/            # Dynamic client gallery (PIN-protected)
│   │   ├── 📄 layout.tsx         # Root layout with providers
│   │   └── 📄 page.tsx           # Landing page entry
│   ├── 📂 components/            # Shared components (BrandLogo, PublicLayout)
│   ├── 📂 context/               # React contexts (Auth, Theme, Modal)
│   ├── 📂 lib/                   # Utilities (auth, db, turso client, cropImage)
│   └── 📄 index.css              # Global design system (glassmorphism tokens)
├── 📄 package.json
├── 📄 next.config.mjs
└── 📄 tsconfig.json
```

---

## 🚀 Quick Start

```bash
# 1. Clone the repo
git clone https://github.com/rfxvsl-lab/pickygraph.git
cd pickygraph

# 2. Install dependencies
npm install

# 3. Set up environment variables (see below)
cp .env.example .env.local

# 4. Run database migration
node migrate.js

# 5. Start dev server
npm run dev
```

> 🌐 Open **http://localhost:3000** and you're ready to go!

---

## 🔐 Env Variables

Create `.env.local` in the project root:

```env
# ──────────── Database ────────────
TURSO_CONNECTION_URL=libsql://your-db.turso.io
TURSO_AUTH_TOKEN=your-turso-auth-token

# ──────────── Auth & Security ────────────
JWT_SECRET=your-super-secret-jwt-key
NEXT_PUBLIC_RECAPTCHA_SITE_KEY=your-recaptcha-site-key
RECAPTCHA_SECRET_KEY=your-recaptcha-secret-key

# ──────────── Google OAuth ────────────
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback

# ──────────── Email (SMTP) ────────────
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# ──────────── Payment (Pakasir) ────────────
PAKASIR_API_KEY=your-pakasir-api-key
PAKASIR_MERCHANT_ID=your-merchant-id
```

---

## 🔒 Legal Compliance

Favora.pics enforces **Terms of Service** and **Privacy Policy** acceptance on every critical action:

| Action | Consent Required |
|---|---|
| 📝 New account registration | ✅ Mandatory checkbox |
| 🔑 User login | ✅ Mandatory checkbox |
| 💳 Payment / Upgrade | ✅ Mandatory checkbox |

Users **cannot proceed** without explicitly agreeing to the legal terms.

---

## 🧰 Tech Stack Deep Dive

<div align="center">

| Layer | Tech | Purpose |
|---|---|---|
| **Framework** | Next.js 16 (App Router) | SSR, API Routes, File-based routing |
| **UI** | React 19 + Custom CSS | Glassmorphism design system |
| **Animations** | Framer Motion 12 | Page transitions, micro-interactions |
| **Icons** | Lucide React | Consistent icon library |
| **Database** | Turso (libSQL) | Edge-compatible SQLite |
| **Auth** | JWT + Google OAuth | Secure token-based auth |
| **Email** | Nodemailer | OTP verification emails |
| **Payments** | Pakasir API | QRIS & Virtual Account |
| **Storage** | Google Drive API | Photo cloud sync |
| **Export** | jsPDF + JSZip | Invoice PDF & bulk download |
| **Deploy** | Vercel | Edge deployment |

</div>

---

## 📜 Available Scripts

```bash
npm run dev       # Start development server
npm run build     # Production build
npm run start     # Start production server
npm run lint      # Run ESLint
node migrate.js   # Run database migrations
```

---

<div align="center">

  <br/>

  <img src="https://img.shields.io/badge/Made_with_❤️_by-rfxvsl--lab-2CB0D4?style=for-the-badge" />

  <br/><br/>

  <sub>
    <strong>Favora.pics</strong> — Where photographers deliver, clients discover. 📸✨
  </sub>

  <br/><br/>

  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:040b10,50:0d3347,100:2CB0D4&height=80&section=footer" width="100%" />

</div>
