# MD CV Studio — Mobile App (React Native / Android APK)

A **100% offline-first** React Native (Expo) mobile resume builder by **MitchDev**.  
All CV drafts, 1×1 square ID photos, and exports live strictly on the user's device — zero login, zero cloud servers, works even on Airplane Mode.

## Features
- **100% Offline Local Vault**: Multi-CV draft storage via `AsyncStorage` (auto-saved locally on-device).
- **5 Career Tracks**: Tech & IT, Corporate, Creative, Fresh Grad / OJT, and Service / Operations.
- **5-Step Grouped Mobile Editor**: Profile & 1×1 Square Photo, Experience & Projects, Education & Certifications, Skills & Languages, Custom & References.
- **4 HR-Friendly A4 Layouts**: Classic, 2-Column, Executive, and Minimal with Live WebView Preview (zero external CDN dependencies).
- **Offline Exact A4 PDF & Word (`.docx`) Export**: Native selectable vector A4 PDF (`expo-print`) and editable `.docx` export + Android share sheet.
- **Cross-Platform JSON Backup**: Export/Import JSON drafts compatible with **MD CV Studio Web** (`https://cvbuildermd.vercel.app/`).

## Run Locally (Expo Go)
```bash
npm install
npx expo start
```
Scan the QR code with **Expo Go** on Android.

## Build Direct Installable Android `.apk`

### Option A — Free Automatic GitHub Actions Build
Every push to `main` (or manual run in **Actions → Build Android APK**) automatically builds `MD-CV-Studio-Android-APK` and makes `app-release.apk` downloadable directly from the GitHub Actions run.

### Option B — Expo EAS Cloud Build
```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```
