# Umuryango Connect (Family Connect)

A modern, sleek, bilingual (**Kinyarwanda & English**), offline-first, end-to-end encrypted (**AES-256-GCM**) family community Progressive Web App built for 8 family members across Rwanda (Gasabo, Nyarugenge, Kanombe, Ruhango) and Texas.

## Features
- **Bilingual Onboarding & Dynamic Translation**: Instant switching between **Kinyarwanda** and **English** across every menu, button, chat header, incoming call popup (`Itaba / Accept`, `Anga / Decline`), safety drawer, and offline banner.
- **Family Secret Code + AES-256-GCM Encryption**: Client-side encryption via Web Crypto API (`PBKDF2-SHA256` → 256-bit `AES-GCM`). All messages, reply previews, voice notes, names, and GPS coordinates are encrypted before hitting Firestore.
- **Automatic Safety Location & Profile-Bar Inspection**:
  - Onboarding requests `navigator.geolocation` right away so safety sharing is active from day one.
  - Silent foreground updates (`getCurrentPosition` + `watchPosition`, throttled >50m or >5 min) with OpenStreetMap Nominatim reverse geocoding and offline fallback.
  - Tap **any profile bar** (1-on-1 chat header, group sender avatar, or Family tab) to open the **Member Safety & Profile Drawer** with an interactive Leaflet + OpenStreetMap mini-map, exact last-seen timestamp, and one-tap **Open in Google Maps / Fungura muri Maps**.
  - **Family Map / Ikarita y'Umuryango** tab shows all 8 pins at once with quick jumps for **Rwanda** and **Texas**.
- **Modern Family Chat**: Pinned `Umuryango Wose` / Family Public room, private 1-on-1 DMs, custom sub-groups (`Kora Itsinda`), Dark/Light mode, emoji reactions, reply-to-message, short voice notes, unread counters, and offline pending indicators.
- **Voice & Video Calls**:
  - 1-on-1 WebRTC Voice & Video calls via Firestore signaling (ringtone, Accept/Decline, mute mic, speaker toggle, camera off, front/back camera flip).
  - 8-person **Inama y'Umuryango / Family Video Room** powered by an embedded private Jitsi Meet room ID derived from your Family Secret Code.
- **Offline-First**: Firebase Firestore `persistentLocalCache` (IndexedDB, multi-tab) + Service Worker (`public/sw.js`).
- **Cross-Platform**: iPhone Safari PWA (`manifest.json` + Apple touch icon), Android Chrome PWA, plus Capacitor Android + GitHub Actions APK build workflow.

## 1. Firebase Console Setup (2 minutes)
1. Open your Firebase project (`family-connect-cfada`).
2. Go to **Authentication → Sign-in method** and enable **Anonymous**.
3. Go to **Firestore Database → Rules**, paste the contents of [`firestore.rules`](./firestore.rules), and click **Publish**.

## 2. Local Development
```bash
npm install
node scripts/generate-icons.mjs
npm run dev
```

## 3. Build for Production (PWA)
```bash
npm run build
npm run preview
```
Host `dist/` on Firebase Hosting, Vercel, or Netlify (HTTPS is required for GPS, mic, camera, and PWA install).

## 4. Install on Phones
- **iPhone (Safari)**: Open the HTTPS link → tap **Share** → **Add to Home Screen**.
- **Android (Chrome)**: Open the HTTPS link → tap **Install App** (or menu `⋮` → **Install app**).
- **Android APK via GitHub Actions**: Push this repository to GitHub, open the **Actions** tab, run **Build Android APK**, and download the `umuryango-connect-debug-apk` artifact.
