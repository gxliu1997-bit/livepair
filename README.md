# LivePair Studio v2.0 ◉

**Local-First iPhone Live Photo (`.HEIC + .MOV`), 4K Video & Android Motion Photo Full-Library Sync, NTFS Hardlink Album Organizer & Offline AI Photo Search Engine for Windows**

> **100% Bit-Exact Originals · Zero Cloud Upload · Zero Extra Disk Space NTFS Hardlink Albums · USB MTP/PTP + Wi-Fi Precheck + iOS Shortcuts Full Sync · Offline EXIF GPS + Burst Best-Shot + Natural-Language Search**

---

## ✨ What's New in v2.0

1. **Zero-1-by-1-Selection Full-Library Sync (USB & Wi-Fi)**
   - **USB MTP/PTP Direct Phone Pull (`/api/usb/devices`, `/api/usb/sync`)**: Detects plugged-in iPhones & Android phones (even without a Windows drive letter via Windows `Shell.Application` WPD namespace) and incrementally pulls all new photos & 4K videos while preserving subfolder album names.
   - **One-Click Full Folder Upload (`/mobile`)**: Upload an entire `DCIM` or album folder via `webkitdirectory` without manually tapping individual photos, plus **millisecond pre-upload deduplication (`/api/mobile/precheck`)** that skips already-archived files before sending a single byte over Wi-Fi.
   - **iOS Shortcuts Auto-Push Endpoint (`POST /api/sync/push`)**: Accepts raw streaming files with `X-Filename`, `X-Album-Name`, and `X-Is-Favorite` headers so iPhones can push 10,000+ uncompressed originals + custom virtual albums automatically when charging on home Wi-Fi.

2. **100% Lossless All-Format Storage + Windows Disk Capacity Safeguard**
   - Streams all original photo/RAW formats (`.heic`, `.heif`, `.jpg`, `.png`, `.webp`, `.avif`, `.dng`, `.cr2`, `.cr3`, `.nef`, `.arw`) and multi-GB 4K/HDR videos (`.mov`, `.mp4`, `.m4v`, `.mkv`, `.avi`) directly to your local Windows hard drive (`0` compression, `0` transcoding).
   - Built-in real-time Windows drive space monitor (`fs.statfsSync`) warns if a low-space system drive (e.g. `C:\`) is selected and recommends switching to your largest data drive (e.g. `E:\`).

3. **Zero-Extra-Space Windows NTFS Hardlink Multi-Views**
   - Every original file is stored once in `<vault>/YYYY/YYYY-MM/` and simultaneously projected via NTFS Hardlinks (`fs.linkSync`, **0 extra bytes used**) into:
     - `<vault>/Albums/<Phone Album Name>/` (preserves phone albums like `家庭证件`, `微信相册`)
     - `<vault>/Categories/<AI Smart Category>/` (`实况与动态精选`, `旅行与异地足迹`, `证件票据与资料`, `影像与长视频`, `截图与待筛杂图`)
     - `<vault>/Events/<Trip & Event Album>/` (e.g. `2025-10 东京足迹`, `2026 纪念日精选`)

4. **Local AI Screening (`筛选`), Classification (`分类`), Grouping (`分组`) & Actionable Smart Search (`智能查询`)**
   - **Offline Layer (0ms, Zero GPU/Cloud Required)**: Binary EXIF GPS (`0x8825`) & QuickTime `ISO6709` coordinate parser + 38-city offline reverse geocoder, `<= 4s` burst-shot folding (`⭐ 连拍最佳`), screenshot/sticker clutter detection, and bilingual natural-language search with synonyms & negation (e.g. `2025 东京 实况`, `老婆 精选 -截图`, `证件`, `微信`).
   - **Deep Multimodal Vision + OCR Layer (`/api/ai/deep-scan`)**: Auto-discovers local NVIDIA GPU **Ollama Vision** (`127.0.0.1:11434`, e.g. `qwen2.5vl`) or accepts optional BYOK Gemini API key for pixel-level scene captioning and receipt/ID OCR text indexing.
   - **Actionable Results**: Save queries as **Dynamic Smart Albums**, **Batch Lossless Export** (including companion `.MOV` files), or **Safe Quarantine / Restore** clutter without deleting originals.

---

## 🚀 Quick Start (Windows / macOS / Linux)

Requires **Node.js 20+** (zero `npm install` packages required!).

```bash
# Start LivePair Studio v2.0 Desktop + LAN Mobile Sync Server (http://127.0.0.1:4570)
npm start

# Run full automated binary & AI test suite
npm test
```

Double-click **`Start-LivePair-Windows.bat`** on Windows to launch directly in your browser.
