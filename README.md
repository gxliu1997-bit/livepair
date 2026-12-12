# LivePair Studio ◉

**Local-First iPhone Live Photo (`.HEIC + .MOV`) & Android Motion Photo Lossless Year/Month Archiver for Windows**

> **100% Offline · Zero Cloud Upload · Zero Native Binary Dependencies · Atomic Live Photo Pairing · SHA-256 Deduplication**

Backing up a cross-ecosystem family photo library (**iPhone + Android + Windows PC / NAS**) is notoriously painful:
- Windows Explorer splits every iPhone Live Photo into messy `100APPLE` `.HEIC` + `.MOV` files and often hangs on large `DCIM` folders;
- Android Motion Photos hide an embedded MP4 clip inside `.jpg` files that Windows photo viewers ignore;
- Chat-exported photos (e.g. WeChat `mmexport1716186730000.jpg`) lose EXIF metadata and get misfiled under the download date instead of the real capture year.

**LivePair** solves all three cleanly on Windows (and macOS/Linux) using pure Node.js binary container parsers (`JPEG TIFF EXIF`, `HEIC ISO-BMFF meta/iinf/iloc`, `QuickTime MOV moov/mvhd/keys/ilst`, and `XMP GCamera:MicroVideo`).

---

## ✨ Key Features

1. **Atomic iPhone Live Photo Pairing (`.HEIC`/`.JPG` + `.MOV`)**
   - Pairs photo + companion `.MOV` via Apple `com.apple.quicktime.content.identifier` and `DCIM` stem matching, filing both side-by-side into `YYYY/YYYY-MM/` so iOS/macOS re-imports and LivePair playback remain 100% intact.
2. **Android Motion Photo Detection & Zero-Copy Streaming**
   - Detects `GCamera:MotionPhoto` / `MicroVideoOffset` XMP metadata and streams the embedded MP4 byte slice directly on hover without duplicating bytes on disk.
3. **True Capture Date Recovery**
   - Priority chain: `EXIF DateTimeOriginal` $\rightarrow$ `QuickTime CreationDate` $\rightarrow$ `13-digit Epoch / Camera Filename` (`mmexport...`, `PXL_YYYYMMDD_...`, `IMG_YYYYMMDD_...`) $\rightarrow$ earliest file timestamp.
4. **SHA-256 Exact Deduplication**
   - Maintains `<vault>/.livepair/index.json` to skip duplicate backups across `100APPLE`, `101APPLE`, and repeated USB or Wi-Fi imports. Non-destructive copy (`copyFile`) never deletes source files.
5. **Phone Wi-Fi Direct Original Upload (`/mobile`)**
   - Built-in offline SVG QR code lets iPhones and Android phones on home Wi-Fi upload uncompressed originals directly to your Windows hard drive.
6. **Hover-to-Play Desktop Web Gallery**
   - Browse by year (`2026`, `2025`, `2024`...) and media type (`◉ LIVE`, `▶ MOTION`, `🎬 VIDEO`, `📷 PHOTO`) with instant hover motion playback and `中文 / English` UI toggle.

---

## 🚀 Quick Start (Windows / macOS / Linux)

Requires **Node.js 20+** (zero `npm install` packages required!).

### Option A: One-Click Windows Launcher
Double-click **`Start-LivePair-Windows.bat`** (opens `http://127.0.0.1:4570`).

### Option B: Terminal / CLI
```bash
# Start Desktop Web Studio + LAN Mobile Uploader
npm start

# Dry-run scan from CLI
node src/cli.js scan --src "D:\iPhone_DCIM" --vault "E:\FamilyPhotoVault"

# Execute lossless year/month archive from CLI
node src/cli.js archive --src "D:\iPhone_DCIM" --vault "E:\FamilyPhotoVault" --layout year-month

# Run automated binary test suite
npm test
```

---

## 📄 License

MIT
