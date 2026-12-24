# Umuryango Connect — Global Multi-Space Community Platform

A modern, offline-first, end-to-end encrypted (**AES-256-GCM**) community & family Progressive Web App (PWA) and Android APK built with React, TypeScript, Vite, Tailwind CSS, Leaflet, WebRTC, Jitsi Meet, Capacitor, and Firebase.

## Features
- **6 Languages with Arabic RTL**:
  1. **Kinyarwanda** (`rw`)
  2. **English** (`en`)
  3. **Français** (`fr`)
  4. **Kiswahili** (`sw`)
  5. **Español** (`es`)
  6. **العربية** (`ar` — full RTL layout)
  - Language Selection is the first screen on launch and always accessible from the globe icon in the header or Settings.
- **Multi-Space Lobby (Create or Join Any Private Space)**:
  - **Create a Space**: Set a Space Name (e.g., `Umuryango wa Karan`), Space Password, choose whether **Admin Approval** is required for new joiners, and set up your Name & Avatar.
  - **Join a Space**: Enter the Space Name + Password, or open a **1-Click Magic Invite Link** (`?space=...&pass=...`) that auto-fills both. If Admin Approval is enabled, joiners see a live **Waiting for Admin Approval** screen until approved.
  - **Space Switcher Drawer**: Belong to multiple Spaces saved locally and switch between them anytime with one tap.
- **Per-Space Isolation, Encryption & Admin Controls**:
  - Each Space derives a unique isolated Firestore ID (`fam_<24 hex chars>`) and 256-bit **AES-GCM** key from `SpaceName + SpacePassword`.
  - **Admin Controls Panel** lets creators copy/share the Magic Invite Link, toggle Admin Approval, approve/reject pending requests, and remove members.
- **Modern Chat, Calls & Safety Map**:
  - Main Lobby, private 1-on-1 DMs, custom sub-groups, emoji reactions, reply-to-message, encrypted voice notes, Dark/Light mode, offline-first IndexedDB persistence.
  - 1-on-1 WebRTC voice & video calls via Firestore signaling + private Jitsi Meet group video room per Space.
  - Silent foreground GPS safety updates + interactive Leaflet/OpenStreetMap mini-map on every member's profile drawer + full Space Safety Map tab.
- **Cross-Platform (Android APK + PWA)**:
  - Relative `base: './'` in `vite.config.ts` and `./` paths across `index.html`, `manifest.json`, and `sw.js` so Capacitor Android WebView, GitHub Pages, Netlify, and Vercel load cleanly with zero white screens.
  - Service Worker is skipped inside native Capacitor WebView to avoid stale asset caching issues.

## Firebase Setup
1. In **Firebase Console → Authentication → Sign-in method**, enable **Anonymous**.
2. In **Firebase Console → Firestore Database → Rules**, paste [`firestore.rules`](./firestore.rules) and click **Publish**. *(Updated to permit member removal by Space admins.)*

## Local Development & Android Sync
```bash
npm install
npm run build
npx cap add android   # first time only
npx cap sync android
```

## Automated Builds (GitHub Actions)
- **GitHub Pages**: Push to `main` triggers `.github/workflows/deploy-pages.yml`.
- **Android APK**: Push to `main` triggers `.github/workflows/build-apk.yml` and uploads the `umuryango-connect-debug-apk` artifact.
