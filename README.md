# LivePair Studio v3.0 ◉

**Local-First iPhone Live Photo (`.HEIC + .MOV`) & Android Full-Library Photo / 4K Video Vault for Windows — Featuring Native Android `MediaStore` Client (`LivePair.apk`), Wireless/USB ADB Album Sync, NTFS Hardlink Multi-Views & Offline AI Search**

> **Zero 100-Item Browser Limit · 100% Bit-Exact Originals · Preview & Confirm Before Upload · Real-Time Percentage Progress · Zero Extra Disk Space NTFS Hardlink Albums**

---

## ✨ Why v3.0? (Breaking the Mobile Browser 100-Photo Ceiling)

Modern Android browsers cap `<input type="file" multiple>` at `100` items (`MediaStore.getPickImagesMaxLimit()` / Binder `1MB` IPC ceiling). **LivePair v3.0** solves full-library 10,000+ photo & 4K video synchronization permanently with **two commercial-grade pipelines**:

### 1. 🤖 Native Android Companion App (`LivePair.apk` — `android-app/`)
- **Direct `MediaStore` + `ContentResolver` Query**: Discovers 50,000+ photos & 4K videos and groups by exact phone albums (`BUCKET_DISPLAY_NAME`: `相机胶卷`, `微信相册`, `屏幕截图`, custom folders) in `< 200ms` with **zero 100-item limit**.
- **Automatic Home Wi-Fi Discovery**: Scans the `/24` LAN subnet on startup to connect to your Windows PC (`:4570`) automatically.
- **Visual Album & Thumbnail Preview + Explicit Confirmation**: Toggle albums, open any album's 3-column thumbnail grid to exclude individual shots, pre-check against PC to auto-skip already-archived files, and tap **Confirm** to start.
- **Foreground Anti-Kill Service (`FOREGROUND_SERVICE_DATA_SYNC`)**: Acquires `WakeLock` + `WifiLock` with a persistent notification bar showing real-time `0.0% -> 100.0%` byte progress, `MB/s` speed, ETA, and Pause/Cancel (never killed by OriginOS / MIUI / ColorOS when screen locks).
- **Ultra-Lightweight & Pure**: Built directly against Android SDK API 34 (`~60 KB` signed v1+v2+v3 APK, zero trackers, zero ads, 100% home LAN).

### 2. 📡 Desktop Wireless ADB & USB ADB Whole-Phone Album Pull (`src/adb-sync.js`)
- **Zero App Install, Zero Phone Tapping**: Pair once via Android 11–15 **Wireless Debugging 6-digit code** (or USB debugging) right inside the Desktop Web UI.
- **Whole-Phone Album Scan & Checklist Preview**: Scans `/sdcard/DCIM`, `/sdcard/Pictures`, `/sdcard/Movies`, and WeChat media folders, diffs against your Windows vault, lets you check which albums to pull, and streams originals with a live `0.0% -> 100.0%` percentage dashboard.

### 3. 🗂️ Zero-Extra-Space Windows NTFS Hardlink Multi-Views + Offline AI Search
- Stores every file once in `<vault>/YYYY/YYYY-MM/` while projecting zero-extra-space NTFS hardlinks (`fs.linkSync`) into `Albums/<Phone Album>/`, `Categories/<AI Smart Category>/`, and `Events/<GPS Trip & Holiday>/`.
- Offline EXIF GPS (`0x8825`) + QuickTime `ISO6709` 38-city resolver, `<= 4s` burst-shot folding (`⭐ 连拍最佳`), screenshot clutter isolation, and bilingual natural-language search (`2025 东京 实况`, `vivo -截图`, `证件`).

---

## 🚀 Quick Start

```bash
# Start LivePair Studio v3.0 Server (http://127.0.0.1:4570)
npm start

# Rebuild signed LivePair.apk from source (Windows PowerShell)
powershell -ExecutionPolicy Bypass -File android-app/build-apk.ps1

# Run automated test suite
npm test
```
