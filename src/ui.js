export const DESKTOP_HTML = String.raw`<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>LivePair Studio v2.0 — 全量原画归档 · 相册硬链接 · 本地 AI 智能检索</title>
  <style>
    :root {
      --bg: #0b1120;
      --panel: #111827;
      --panel-2: #1e293b;
      --border: #283548;
      --text: #f8fafc;
      --muted: #94a3b8;
      --brand: #38bdf8;
      --brand-dark: #0284c7;
      --gold: #f59e0b;
      --emerald: #10b981;
      --purple: #a855f7;
      --rose: #f43f5e;
      --radius: 14px;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: radial-gradient(circle at 15% 0%, #172554 0%, var(--bg) 45%);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
      min-height: 100vh;
    }
    .topbar {
      position: sticky;
      top: 0;
      z-index: 30;
      background: rgba(11, 17, 32, 0.9);
      backdrop-filter: blur(14px);
      border-bottom: 1px solid var(--border);
      padding: 12px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 14px;
    }
    .logo {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 800;
      font-size: 18px;
      letter-spacing: -0.3px;
    }
    .live-ring {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 2px dotted var(--gold);
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .live-ring::after {
      content: "";
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--gold);
    }
    .nav-tabs {
      display: flex;
      gap: 6px;
      background: var(--panel);
      padding: 4px;
      border-radius: 11px;
      border: 1px solid var(--border);
    }
    .tab-btn {
      border: none;
      background: transparent;
      color: var(--muted);
      font-weight: 600;
      font-size: 13.5px;
      padding: 7px 14px;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.15s;
    }
    .tab-btn.active {
      background: var(--panel-2);
      color: var(--text);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
    }
    .lang-btn {
      border: 1px solid var(--border);
      background: var(--panel);
      color: var(--text);
      padding: 6px 12px;
      border-radius: 9px;
      font-size: 12.5px;
      font-weight: 700;
      cursor: pointer;
    }
    .sys-strip {
      max-width: 1260px;
      margin: 14px auto 0;
      padding: 0 24px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .disk-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    .disk-chip {
      font-size: 12px;
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(17, 24, 39, 0.9);
      border: 1px solid var(--border);
      color: #cbd5e1;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .disk-chip.good {
      border-color: rgba(16, 185, 129, 0.45);
      color: #6ee7b7;
    }
    .disk-chip.warn {
      border-color: rgba(244, 63, 94, 0.55);
      color: #fda4af;
    }
    .warn-banner {
      max-width: 1260px;
      margin: 10px auto 0;
      padding: 0 24px;
      display: none;
    }
    .warn-banner-inner {
      background: rgba(244, 63, 94, 0.14);
      border: 1px solid rgba(244, 63, 94, 0.55);
      color: #fecdd3;
      padding: 10px 14px;
      border-radius: 11px;
      font-size: 12.8px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .container {
      max-width: 1260px;
      margin: 0 auto;
      padding: 16px 24px 56px;
    }
    .pane { display: none; }
    .pane.active { display: block; }
    .grid-2 {
      display: grid;
      grid-template-columns: 1.12fr 0.88fr;
      gap: 18px;
    }
    @media (max-width: 940px) {
      .grid-2 { grid-template-columns: 1fr; }
    }
    .card {
      background: rgba(17, 24, 39, 0.92);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 18px 20px;
      margin-bottom: 16px;
    }
    .card-title {
      margin: 0 0 4px;
      font-size: 16px;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .card-sub {
      font-size: 12.6px;
      color: var(--muted);
      margin-bottom: 14px;
      line-height: 1.5;
    }
    .field { margin-bottom: 13px; }
    .label {
      display: block;
      font-size: 12.3px;
      font-weight: 600;
      color: #cbd5e1;
      margin-bottom: 5px;
    }
    .input-row {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
    .input, .select {
      flex: 1;
      min-width: 180px;
      background: #0f172a;
      border: 1px solid var(--border);
      color: var(--text);
      padding: 9px 12px;
      border-radius: 10px;
      font-size: 13.5px;
      font-family: inherit;
      outline: none;
    }
    .input:focus, .select:focus { border-color: var(--brand); }
    .btn {
      border: 1px solid var(--border);
      background: var(--panel-2);
      color: var(--text);
      padding: 9px 14px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      white-space: nowrap;
      transition: filter 0.15s;
    }
    .btn:hover { filter: brightness(1.1); }
    .btn:disabled { opacity: 0.55; cursor: wait; }
    .btn-sm { padding: 6px 11px; font-size: 12.2px; border-radius: 8px; }
    .btn-brand {
      background: linear-gradient(135deg, #0284c7, #2563eb);
      border-color: #0284c7;
      color: #ffffff;
    }
    .btn-emerald {
      background: linear-gradient(135deg, #059669, #0d9488);
      border-color: #059669;
      color: #ffffff;
    }
    .btn-purple {
      background: linear-gradient(135deg, #7c3aed, #9333ea);
      border-color: #7c3aed;
      color: #ffffff;
    }
    .btn-rose {
      background: rgba(244, 63, 94, 0.16);
      border-color: rgba(244, 63, 94, 0.5);
      color: #fda4af;
    }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin-top: 10px;
    }
    .kpi {
      background: #0f172a;
      border: 1px solid var(--border);
      border-radius: 11px;
      padding: 11px;
    }
    .kpi-label { font-size: 11.5px; color: var(--muted); }
    .kpi-val {
      font-size: 20px;
      font-weight: 800;
      margin-top: 3px;
      font-variant-numeric: tabular-nums;
    }
    .facet-row {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      margin-bottom: 9px;
    }
    .facet-lbl {
      font-size: 12px;
      font-weight: 700;
      color: #94a3b8;
      min-width: 78px;
      padding-top: 5px;
    }
    .pill-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      flex: 1;
    }
    .pill {
      border: 1px solid var(--border);
      background: var(--panel);
      color: var(--muted);
      padding: 4px 11px;
      border-radius: 999px;
      font-size: 12.2px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .pill:hover { border-color: #475569; color: #e2e8f0; }
    .pill.active {
      background: rgba(56, 189, 248, 0.16);
      border-color: var(--brand);
      color: var(--brand);
    }
    .pill.clean-on {
      background: rgba(16, 185, 129, 0.18);
      border-color: var(--emerald);
      color: #34d399;
    }
    .pill.quar-on {
      background: rgba(244, 63, 94, 0.18);
      border-color: var(--rose);
      color: #fda4af;
    }
    .search-box {
      background: #090e1a;
      border: 1px solid #334155;
      border-radius: 13px;
      padding: 12px 14px;
      margin-bottom: 14px;
    }
    .toolbar-strip {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      padding: 10px 12px;
      background: rgba(15, 23, 42, 0.85);
      border: 1px solid var(--border);
      border-radius: 11px;
      margin: 10px 0 14px;
    }
    .gallery-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(232px, 1fr));
      gap: 14px;
    }
    .media-card {
      position: relative;
      background: #0f172a;
      border: 1px solid var(--border);
      border-radius: 13px;
      overflow: hidden;
      cursor: pointer;
      transition: transform 0.16s ease, border-color 0.16s ease;
    }
    .media-card:hover {
      transform: translateY(-2px);
      border-color: var(--brand);
    }
    .media-stage {
      position: relative;
      width: 100%;
      aspect-ratio: 4 / 3;
      background: #060913;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .media-stage img, .media-stage video {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .media-stage video.hover-vid {
      position: absolute;
      inset: 0;
      opacity: 0;
      transition: opacity 0.18s ease;
      pointer-events: none;
    }
    .media-card.playing video.hover-vid { opacity: 1; }
    .badge-tl {
      position: absolute;
      top: 8px;
      left: 8px;
      z-index: 4;
      background: rgba(15, 23, 42, 0.82);
      backdrop-filter: blur(6px);
      font-size: 10.5px;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 999px;
      letter-spacing: 0.3px;
    }
    .badge-live { border: 1px solid rgba(245, 158, 11, 0.65); color: #fbbf24; }
    .badge-motion { border: 1px solid rgba(16, 185, 129, 0.65); color: #34d399; }
    .badge-video { border: 1px solid rgba(56, 189, 248, 0.65); color: #38bdf8; }
    .badge-tr {
      position: absolute;
      top: 8px;
      right: 8px;
      z-index: 4;
      background: rgba(15, 23, 42, 0.84);
      font-size: 10.5px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 999px;
    }
    .badge-best { border: 1px solid rgba(250, 204, 21, 0.7); color: #fde047; }
    .badge-clutter { border: 1px solid rgba(244, 63, 94, 0.6); color: #fda4af; }
    .media-meta { padding: 10px 12px; }
    .media-title {
      font-size: 12.8px;
      font-weight: 700;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .media-sub {
      font-size: 11.4px;
      color: var(--muted);
      margin-top: 3px;
      display: flex;
      justify-content: space-between;
      gap: 6px;
    }
    .tag-mini-row {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      margin-top: 6px;
    }
    .tag-mini {
      font-size: 10.5px;
      padding: 1px 6px;
      border-radius: 5px;
      background: rgba(30, 41, 59, 0.9);
      color: #cbd5e1;
      border: 1px solid rgba(51, 65, 85, 0.75);
    }
    .heic-fallback {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: #cbd5e1;
      font-size: 12px;
      gap: 4px;
      padding: 12px;
      text-align: center;
    }
    .step-box {
      background: #0f172a;
      border: 1px solid var(--border);
      border-radius: 11px;
      padding: 12px 14px;
      margin-bottom: 10px;
      font-size: 12.6px;
      line-height: 1.6;
      text-align: left;
    }
    .code-inline {
      font-family: Consolas, Monaco, monospace;
      background: #1e293b;
      color: #38bdf8;
      padding: 2px 6px;
      border-radius: 5px;
      font-size: 12px;
    }
    .modal-bg {
      position: fixed;
      inset: 0;
      z-index: 60;
      background: rgba(3, 7, 18, 0.8);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .modal-bg.open { display: flex; }
    .modal-box {
      width: 100%;
      max-width: 660px;
      max-height: 86vh;
      overflow-y: auto;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 20px;
    }
    .dir-item {
      padding: 8px 11px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 13.5px;
      display: flex;
      align-items: center;
      gap: 8px;
      border-bottom: 1px solid rgba(40, 53, 72, 0.45);
    }
    .dir-item:hover { background: var(--panel-2); }
    .qr-wrap {
      background: #ffffff;
      padding: 14px;
      border-radius: 14px;
      display: inline-block;
    }
    .toast {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 90;
      background: #0284c7;
      color: #fff;
      padding: 11px 18px;
      border-radius: 10px;
      font-size: 13.5px;
      font-weight: 600;
      display: none;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.45);
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="logo">
      <span class="live-ring"></span>
      <span>LivePair Studio <small style="font-size:12px;color:var(--brand);">v2.0</small></span>
      <span style="font-size:11.5px;font-weight:600;color:var(--emerald);background:rgba(16,185,129,0.14);padding:2px 8px;border-radius:999px;">100% 原画无损 · 零额外空间相册硬链接 · 本地 AI</span>
    </div>
    <div class="nav-tabs">
      <button class="tab-btn active" data-pane="archive" onclick="switchPane('archive')" id="tabArchiveBtn">🗂️ 全量导入与 USB 直连</button>
      <button class="tab-btn" data-pane="gallery" onclick="switchPane('gallery')" id="tabGalleryBtn">🧠 AI 智能相册与查询</button>
      <button class="tab-btn" data-pane="mobile" onclick="switchPane('mobile')" id="tabMobileBtn">📱 局域网全量直传 & 快捷指令</button>
    </div>
    <button class="lang-btn" onclick="toggleLang()" id="langBtn">EN / 中文</button>
  </header>

  <div class="sys-strip">
    <div id="diskStatusRow" class="disk-pills"></div>
    <div id="aiEnginePill" class="disk-chip good">⚡ 本地离线 EXIF+GPS+连拍选优+自然语言检索引擎已就绪</div>
  </div>

  <div id="lowDiskBanner" class="warn-banner">
    <div class="warn-banner-inner">
      <span id="lowDiskText">⚠️ 当前归档目标盘剩余空间不足 20 GB，全量备份手机原图与 4K 视频建议切换到大容量磁盘（如 E:\ 盘）！</span>
      <button class="btn btn-sm btn-emerald" onclick="switchVaultToBestDisk()">一键切至最大空闲盘</button>
    </div>
  </div>

  <main class="container">
    <!-- PANE 1: FULL SYNC, USB MTP/PTP & LOSSLESS ARCHIVE -->
    <section id="pane-archive" class="pane active">
      <div class="grid-2">
        <div>
          <!-- Card A: USB Direct Plug & Incremental Full Sync -->
          <div class="card">
            <h2 class="card-title">🔌 插入手机 / U盘 一键全量增量同步（支持 MTP 无盘符直连）</h2>
            <div class="card-sub">插入 iPhone 或 Android 数据线（手机解锁并点「信任/允许访问」），自动遍历全部照片与 4K 视频、保留子文件夹相册名、秒跳过已备份文件</div>
            <div class="input-row" style="margin-bottom:10px;">
              <select id="usbDeviceSelect" class="select">
                <option value="">点击右侧「检测设备」扫描已插入的 iPhone / Android / 移动盘...</option>
              </select>
              <button class="btn" id="usbScanBtn" onclick="scanUsbDevices()">🔄 检测设备</button>
              <button class="btn btn-brand" id="usbSyncBtn" onclick="syncUsbDevice()">⚡ 一键增量拉取并归档</button>
            </div>
            <div id="usbHintText" style="font-size:12px;color:var(--muted);">
              💡 提示：iPhone USB 线缆协议（PTP）仅开放 DCIM 原片流；若需连同 iPhone 内自定义的虚拟相册分组一并免勾选全量同步，推荐配合第 3 页「iPhone 快捷指令一键无线推流」。
            </div>
          </div>

          <!-- Card B: Local Folder / Full Backup Lossless Archive -->
          <div class="card">
            <h2 class="card-title" id="t_arch_title">📥 本机全量原图 + 4K 视频无损归档（含 NTFS 零空间相册硬链接）</h2>
            <div class="card-sub" id="t_arch_sub">100% 字节级原文件保存（HEIC / RAW / DNG / JPG / MOV / 4K MP4） · 自动配对实况双文件 · SHA-256 防重</div>

            <div class="field">
              <label class="label" id="t_src_lbl">源照片目录（手机整机导出目录 / DCIM / 微信文件夹 / SD 卡）</label>
              <div class="input-row">
                <input id="srcInput" class="input" placeholder="例如 E:\PhoneBackup\DCIM" />
                <button class="btn" onclick="openFolderPicker('srcInput')">📂 浏览</button>
              </div>
            </div>

            <div class="field">
              <label class="label" id="t_vault_lbl">Windows 本地全量归档库目录（所有原图与视频将永久无损保存在此硬盘目录）</label>
              <div class="input-row">
                <input id="vaultInput" class="input" placeholder="例如 E:\FamilyPhotoVault" oninput="checkSelectedVaultDisk()" />
                <button class="btn" onclick="openFolderPicker('vaultInput')">📂 浏览</button>
              </div>
            </div>

            <div class="field">
              <label class="label" id="t_layout_lbl">主库年份目录规范（同时自动生成 Albums / Categories / Events 硬链接视图，0 额外占空间）</label>
              <select id="layoutSelect" class="select" style="width:100%;">
                <option value="year-month">YYYY / YYYY-MM（推荐：如 2025/2025-10/IMG_2048.HEIC + .MOV）</option>
                <option value="year">YYYY（按年份单层归档：如 2025/IMG_2048.HEIC + .MOV）</option>
              </select>
            </div>

            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;">
              <button class="btn" id="scanBtn" onclick="runScan()">🔍 预扫描分析</button>
              <button class="btn btn-emerald" id="execBtn" onclick="runExecute()">🚀 开始全量无损归档</button>
              <button class="btn btn-purple" onclick="runDemoSeed()">🧪 一键生成 11 文件跨生态全场景体验库</button>
            </div>
          </div>
        </div>

        <!-- Right Column: Report & NTFS Multi-View Architecture -->
        <div>
          <div class="card">
            <h2 class="card-title" id="t_rep_title">📊 全量扫描、相册分组与去重报告</h2>
            <div class="card-sub">自动配对实况照片、提取 GPS 城市足迹、折叠连拍并生成多维硬链接目录</div>
            <div id="reportBox">
              <div style="padding:26px 14px;text-align:center;color:var(--muted);border:1px dashed var(--border);border-radius:12px;font-size:13px;">
                选择目录点击「预扫描分析」，或点击左侧紫色按钮「🧪 一键生成 11 文件跨生态全场景体验库」实测完整 AI 分类与硬链接相册效果
              </div>
            </div>
          </div>

          <div class="card">
            <h2 class="card-title">🗂️ 电脑硬盘上的 4 重无损目录结构（0 额外冗余空间）</h2>
            <div class="card-sub" style="margin-bottom:8px;">利用 Windows NTFS 硬链接技术，同一份原图只占 1 份硬盘容量，同时可在资源管理器直接按 4 种维度打开：</div>
            <div style="font-size:12.4px;color:#cbd5e1;line-height:1.75;background:#0f172a;padding:12px 14px;border-radius:11px;border:1px solid var(--border);">
              <div>1️⃣ <span class="code-inline">YYYY/YYYY-MM/</span> —— 按真实拍摄年月存放 100% 原始文件与实况 <span class="code-inline">.MOV</span></div>
              <div>2️⃣ <span class="code-inline">Albums/&lt;手机相册名&gt;/</span> —— 完整保留手机原有相册分组（如 <span class="code-inline">家庭证件</span>、<span class="code-inline">微信相册</span>）</div>
              <div>3️⃣ <span class="code-inline">Categories/&lt;AI智能分类&gt;/</span> —— 自动分入实况动态、旅行足迹、证件票据、4K 视频、待筛截图</div>
              <div>4️⃣ <span class="code-inline">Events/&lt;时空旅行事件&gt;/</span> —— 基于 GPS 经纬度与节假日自动成册（如 <span class="code-inline">2025-10 东京足迹</span>）</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- PANE 2: AI SMART GALLERY, CURATION & ACTIONABLE SEARCH -->
    <section id="pane-gallery" class="pane">
      <div class="card">
        <!-- Natural-Language AI Search Box -->
        <div class="search-box">
          <div class="input-row">
            <input
              id="aiSearchInput"
              class="input"
              style="font-size:14px;background:#0f172a;"
              placeholder="🧠 自然语言智能查询（支持多词组合与 -排除，如：2025 东京 实况 / 老婆 精选 -截图 / 证件 / 微信）"
              onkeydown="if(event.key==='Enter')loadGallery()"
            />
            <button class="btn btn-brand" onclick="loadGallery()">🔍 智能查询</button>
            <button class="btn" id="cleanModeBtn" onclick="toggleCleanMode()" title="一键隐藏截图表情包并自动折叠连拍多余照片，只看最佳成片">✨ 精选纯净模式: 关</button>
            <button class="btn btn-purple" onclick="saveCurrentAsSmartAlbum()">➕ 存为智能相册</button>
          </div>
          <div class="pill-row" style="margin-top:9px;align-items:center;">
            <span style="font-size:11.5px;color:var(--muted);">⚡ 一键试搜：</span>
            <button class="pill" onclick="quickQuery('')">全部原片</button>
            <button class="pill" onclick="quickQuery('2025 东京')">📍 2025 东京</button>
            <button class="pill" onclick="quickQuery('老婆 实况 -截图')">◉ 老婆实况 (排除截图)</button>
            <button class="pill" onclick="quickQuery('精选')">⭐ 连拍最佳精选</button>
            <button class="pill" onclick="quickQuery('证件')">🪪 家庭证件票据</button>
            <button class="pill" onclick="quickQuery('微信')">💬 微信历史老图</button>
            <button class="pill" onclick="quickQuery('截图')">🧹 待筛截图杂图</button>
          </div>
        </div>

        <!-- Multi-Dimensional AI & Album Facet Rows -->
        <div id="smartAlbumRow" class="facet-row" style="display:none;">
          <div class="facet-lbl">⭐ 智能相册</div>
          <div id="smartAlbumPills" class="pill-row"></div>
        </div>
        <div id="eventFacetRow" class="facet-row" style="display:none;">
          <div class="facet-lbl">✈️ 旅行事件</div>
          <div id="eventPills" class="pill-row"></div>
        </div>
        <div class="facet-row">
          <div class="facet-lbl">🗂️ 手机相册</div>
          <div id="albumPills" class="pill-row"></div>
        </div>
        <div class="facet-row">
          <div class="facet-lbl">🏷️ AI 分类</div>
          <div id="catPills" class="pill-row"></div>
        </div>
        <div class="facet-row">
          <div class="facet-lbl">📅 拍摄年份</div>
          <div id="yearPills" class="pill-row"></div>
        </div>
        <div class="facet-row" style="margin-bottom:4px;">
          <div class="facet-lbl">🎞️ 媒体类型</div>
          <div id="typePills" class="pill-row"></div>
        </div>

        <!-- Actionable Curation Toolbar -->
        <div class="toolbar-strip">
          <div style="font-size:12.8px;color:#cbd5e1;">
            当前命中 <strong id="matchedCountLabel" style="color:var(--brand);font-size:15px;">0</strong> 组原画
            <span id="vaultStatSub" style="color:var(--muted);margin-left:8px;"></span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button class="btn btn-sm btn-rose" id="autoQuarantineBtn" onclick="quarantineAutoClutter()">🧹 一键安全隔离杂图与连拍副片</button>
            <button class="btn btn-sm btn-emerald" id="restoreAllBtn" style="display:none;" onclick="restoreQuarantined(null)">♻️ 一键恢复隔离区全部照片</button>
            <button class="btn btn-sm" onclick="exportCurrentMatched()">📦 批量无损导出当前结果</button>
            <button class="btn btn-sm btn-purple" onclick="openDeepAiModal()">🧠 AI 深度视觉识图 / OCR 打标</button>
          </div>
        </div>

        <!-- Media Grid -->
        <div id="galleryGrid" class="gallery-grid"></div>
      </div>
    </section>

    <!-- PANE 3: LAN FULL-LIBRARY UPLOAD & IPHONE SHORTCUTS AUTO-SYNC -->
    <section id="pane-mobile" class="pane">
      <div class="grid-2">
        <div class="card" style="text-align:center;">
          <h2 class="card-title" style="justify-content:center;">📱 手机局域网全量原画直传（免逐张勾选 + 秒级防重预检）</h2>
          <div class="card-sub">家庭千兆 Wi-Fi 直写 Windows 硬盘 · 100% 原始字节流（支持几十 GB 的 4K 60帧长视频与 HEIC+MOV 实况）</div>

          <div id="lanIpPills" class="pill-row" style="justify-content:center;margin-bottom:10px;"></div>
          <div id="qrBox" class="qr-wrap" style="margin:6px auto 12px;"></div>
          <div id="mobileUrlText" style="font-family:Consolas,monospace;font-size:14px;color:var(--brand);margin-bottom:12px;"></div>

          <div class="step-box">
            <div>✅ <strong>Android / 电脑浏览器</strong>：点击手机页「<strong>📂 选整个相册文件夹一键全量上传</strong>」，无需一张张勾选，自动读取子目录名作为相册分组！</div>
            <div style="margin-top:6px;">✅ <strong>iPhone Safari 批量全选</strong>：进入照片选择器后<strong>手指滑动拖选整屏/整月</strong>（或从「文件」App 全选目录），且上传前<strong>自动预检跳过已存照片</strong>，随时中断续传不重传！</div>
            <div style="margin-top:6px;color:var(--muted);">当前落盘归档库：<strong id="mobileVaultLabel" style="color:var(--text);"></strong></div>
          </div>
        </div>

        <div class="card">
          <h2 class="card-title">🍏 老婆 iPhone「快捷指令」零勾选 · 全量相册自动同步方案</h2>
          <div class="card-sub">彻底绕过 iOS 浏览器手动选图限制，连同 iPhone 里建好的「宝宝/旅行/证件」虚拟相册名一起全自动原画推流到这台电脑！</div>

          <div class="step-box">
            <strong>第 1 步</strong>：在 iPhone 打开系统自带「<strong>快捷指令 (Shortcuts)</strong>」App，新建快捷指令，添加动作 <strong>「查找照片 (Find Photos)」</strong>（不设数量上限，可按相册筛选或选全部照片）。
          </div>
          <div class="step-box">
            <strong>第 2 步</strong>：添加 <strong>「重复每一项 (Repeat with Each)」</strong>，在循环内添加 <strong>「获取 URL 内容 (Get Contents of URL)」</strong>：
            <div style="margin-top:6px;">
              • 接口地址：<span id="shortcutPushUrl" class="code-inline">http://127.0.0.1:4570/api/sync/push</span><br/>
              • 方法：<span class="code-inline">POST</span> ，请求体选 <span class="code-inline">文件 (File)</span> → 填入变量 <span class="code-inline">重复项目 (Repeat Item)</span><br/>
              • 请求头 (Headers) 添加 3 项：<br/>
              &nbsp;&nbsp;1. <span class="code-inline">X-Filename</span> = <span class="code-inline">重复项目的名称.扩展名</span><br/>
              &nbsp;&nbsp;2. <span class="code-inline">X-Album-Name</span> = <span class="code-inline">重复项目的相册 (Album)</span><br/>
              &nbsp;&nbsp;3. <span class="code-inline">X-Is-Favorite</span> = <span class="code-inline">重复项目的是否个人收藏 (1/0)</span>
            </div>
          </div>
          <div class="step-box" style="margin-bottom:0;">
            <strong>第 3 步（全自动无感备份）</strong>：在快捷指令「自动化」里设为<strong>「当 iPhone 连接家里 Wi-Fi 且充上电时自动运行」</strong> —— 每天晚上插电自动把新拍的原片 + 相册分组同步进你的 Windows E 盘，SHA-256 自动跳过旧图！
          </div>
        </div>
      </div>
    </section>
  </main>

  <!-- Folder Picker Modal -->
  <div id="pickerModal" class="modal-bg" onclick="if(event.target===this)closePicker()">
    <div class="modal-box">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <strong style="font-size:15.5px;">📂 选择本机磁盘或文件夹（留意各盘剩余可用容量）</strong>
        <button class="btn btn-sm" onclick="closePicker()">✕</button>
      </div>
      <div class="input-row" style="margin-bottom:10px;">
        <input id="pickerCurPath" class="input" readonly />
        <button class="btn btn-emerald" onclick="confirmPickedFolder()">选用此目录</button>
      </div>
      <div id="pickerList" style="max-height:360px;overflow-y:auto;"></div>
    </div>
  </div>

  <!-- Deep AI Vision / OCR Modal -->
  <div id="deepAiModal" class="modal-bg" onclick="if(event.target===this)closeDeepAiModal()">
    <div class="modal-box" style="max-width:540px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <strong style="font-size:15.5px;">🧠 深度多模态像素识图 & 图中文字 OCR 提取</strong>
        <button class="btn btn-sm" onclick="closeDeepAiModal()">✕</button>
      </div>
      <div style="font-size:12.6px;color:var(--muted);line-height:1.6;margin-bottom:14px;">
        LivePair 默认已内置<strong>毫秒级离线 EXIF GPS 城市 + 连拍选优 + 截图识别引擎</strong>。<br/>
        若需识别画面具体内容（如“海边夕阳”、“猫咪”）或提取发票/证件图片上的文字以供搜索，可使用<strong>本机 NVIDIA 显卡 Ollama 离线视觉模型（0 费用）</strong>或选填 Gemini API Key：
      </div>
      <div id="ollamaModalStatus" class="step-box">正在检测本机 Ollama 视觉服务...</div>
      <div class="field">
        <label class="label">可选：Google Gemini API Key（若本机未开 Ollama Vision，可自填 Key 调用 gemini-2.5-flash）</label>
        <input id="geminiKeyInput" type="password" class="input" style="width:100%;" placeholder="AIzaSy...（仅在本次扫描内存中使用，不上传第三方）" />
      </div>
      <div class="field">
        <label class="label">单批深度识图张数上限</label>
        <select id="deepScanLimit" class="select" style="width:100%;">
          <option value="10">每次扫描最新 10 张未打标照片（推荐）</option>
          <option value="25">每次扫描最新 25 张未打标照片</option>
        </select>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
        <button class="btn" onclick="closeDeepAiModal()">取消</button>
        <button class="btn btn-purple" id="runDeepAiBtn" onclick="runDeepVisionScan()">🚀 立即执行 AI 深度打标并刷新索引</button>
      </div>
    </div>
  </div>

  <!-- Lightbox Modal -->
  <div id="lightboxModal" class="modal-bg" onclick="if(event.target===this)closeLightbox()">
    <div class="modal-box" style="max-width:900px;text-align:center;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:10px;">
        <strong id="lbTitle" style="font-size:14.5px;text-align:left;word-break:break-all;">预览</strong>
        <div style="display:flex;gap:6px;">
          <button class="btn btn-sm btn-rose" id="lbQuarBtn" onclick="toggleLightboxItemQuarantine()">🧹 移入隔离区</button>
          <button class="btn btn-sm" onclick="closeLightbox()">✕</button>
        </div>
      </div>
      <div id="lbStage" style="background:#000;border-radius:12px;overflow:hidden;max-height:66vh;display:flex;align-items:center;justify-content:center;"></div>
      <div id="lbMeta" style="margin-top:10px;font-size:12.5px;color:var(--muted);line-height:1.6;"></div>
      <div id="lbTags" class="pill-row" style="justify-content:center;margin-top:8px;"></div>
    </div>
  </div>

  <div id="toast" class="toast"></div>

  <script>
    var LANG = "zh";
    var STATE = {
      defaultSrc: "",
      defaultVault: "",
      lanUrls: [],
      selectedLanUrl: "",
      disks: [],
      ollama: { available: false, models: [], visionModel: "" },
      usbDevices: [],
      pickerDirs: [],
      pickerParent: null,
      items: [],
      facets: null,
      filterYear: "all",
      filterType: "all",
      filterAlbum: "all",
      filterCat: "all",
      filterEvent: "all",
      cleanMode: false,
      onlyQuarantined: false,
      activeLightboxId: "",
      pickerTargetId: ""
    };

    var I18N = {
      zh: {
        tabArchive: "🗂️ 全量导入与 USB 直连",
        tabGallery: "🧠 AI 智能相册与查询",
        tabMobile: "📱 局域网全量直传 & 快捷指令",
        archTitle: "📥 本机全量原图 + 4K 视频无损归档（含 NTFS 零空间相册硬链接）",
        archSub: "100% 字节级原文件保存（HEIC / RAW / DNG / JPG / MOV / 4K MP4） · 自动配对实况双文件 · SHA-256 防重",
        scanBtn: "🔍 预扫描分析",
        execBtn: "🚀 开始全量无损归档"
      },
      en: {
        tabArchive: "🗂️ Full Sync & USB Direct",
        tabGallery: "🧠 AI Smart Gallery & Search",
        tabMobile: "📱 Wi-Fi Full Sync & iOS Shortcuts",
        archTitle: "📥 100% Lossless Originals & 4K Video Vault (with Zero-Space NTFS Album Hardlinks)",
        archSub: "Bit-exact HEIC / RAW / JPG / MOV / 4K MP4 preservation · Atomic Live Photo pairing · SHA-256 dedup",
        scanBtn: "🔍 Dry-Run Scan",
        execBtn: "🚀 Run Lossless Full Archive"
      }
    };

    function toggleLang() {
      LANG = LANG === "zh" ? "en" : "zh";
      var t = I18N[LANG];
      document.getElementById("tabArchiveBtn").textContent = t.tabArchive;
      document.getElementById("tabGalleryBtn").textContent = t.tabGallery;
      document.getElementById("tabMobileBtn").textContent = t.tabMobile;
      document.getElementById("t_arch_title").textContent = t.archTitle;
      document.getElementById("t_arch_sub").textContent = t.archSub;
      document.getElementById("scanBtn").textContent = t.scanBtn;
      document.getElementById("execBtn").textContent = t.execBtn;
    }

    function toast(msg) {
      var el = document.getElementById("toast");
      el.textContent = msg;
      el.style.display = "block";
      clearTimeout(window.__tt);
      window.__tt = setTimeout(function() { el.style.display = "none"; }, 3200);
    }

    function fmtBytes(b) {
      var n = Number(b || 0);
      if (n >= 1073741824) return (n / 1073741824).toFixed(2) + " GB";
      if (n >= 1048576) return (n / 1048576).toFixed(1) + " MB";
      if (n >= 1024) return (n / 1024).toFixed(1) + " KB";
      return n + " B";
    }

    function esc(s) {
      return String(s == null ? "" : s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    async function api(url, opts) {
      var res = await fetch(url, opts || {});
      var j = await res.json().catch(function() { return {}; });
      if (!res.ok || j.ok === false) throw new Error(j.error || "HTTP " + res.status);
      return j;
    }

    function switchPane(name) {
      var panes = document.querySelectorAll(".pane");
      for (var i = 0; i < panes.length; i++) panes[i].classList.remove("active");
      document.getElementById("pane-" + name).classList.add("active");
      var btns = document.querySelectorAll(".tab-btn");
      for (var k = 0; k < btns.length; k++) {
        btns[k].classList.toggle("active", btns[k].getAttribute("data-pane") === name);
      }
      if (name === "gallery") loadGallery();
      if (name === "mobile") refreshQr();
    }

    function renderDiskStrip() {
      var row = document.getElementById("diskStatusRow");
      if (!STATE.disks || !STATE.disks.length) {
        row.innerHTML = "";
        return;
      }
      var maxFree = 0;
      for (var i = 0; i < STATE.disks.length; i++) {
        if (STATE.disks[i].freeGB > maxFree) maxFree = STATE.disks[i].freeGB;
      }
      var html = "";
      for (var d = 0; d < STATE.disks.length; d++) {
        var dk = STATE.disks[d];
        var cls = dk.lowSpace ? "warn" : (dk.freeGB === maxFree ? "good" : "");
        var tag = dk.lowSpace ? "⚠️ 空间紧张" : (dk.freeGB === maxFree ? "✅ 推荐全量库" : "");
        html += '<span class="disk-chip ' + cls + '">💾 ' + esc(dk.drive) + ' 可用 <strong>' + dk.freeGB + ' GB</strong> / ' + dk.totalGB + ' GB ' + tag + '</span>';
      }
      row.innerHTML = html;
      checkSelectedVaultDisk();
    }

    function checkSelectedVaultDisk() {
      var vaultVal = String(document.getElementById("vaultInput").value || "").trim();
      var banner = document.getElementById("lowDiskBanner");
      if (!vaultVal || !STATE.disks.length) {
        banner.style.display = "none";
        return;
      }
      var drivePrefix = vaultVal.slice(0, 2).toUpperCase();
      var matched = null;
      var best = STATE.disks[0];
      for (var i = 0; i < STATE.disks.length; i++) {
        var d = STATE.disks[i];
        if (d.freeGB > best.freeGB) best = d;
        if (String(d.drive || "").toUpperCase() === drivePrefix) matched = d;
      }
      if (matched && matched.lowSpace && best && best.freeGB > matched.freeGB) {
        document.getElementById("lowDiskText").textContent =
          "⚠️ 当前归档库位于 " + matched.drive + " 盘（仅剩 " + matched.freeGB + " GB），手机全量原图与 4K 视频体积较大，强烈建议切到 " + best.drive + " 盘（可用 " + best.freeGB + " GB）！";
        banner.style.display = "block";
      } else {
        banner.style.display = "none";
      }
    }

    function switchVaultToBestDisk() {
      if (!STATE.disks.length) return;
      var best = STATE.disks[0];
      for (var i = 0; i < STATE.disks.length; i++) {
        if (STATE.disks[i].freeGB > best.freeGB) best = STATE.disks[i];
      }
      var newVault = best.root + "FamilyPhotoVault";
      document.getElementById("vaultInput").value = newVault;
      document.getElementById("mobileVaultLabel").textContent = newVault;
      checkSelectedVaultDisk();
      toast("已切换全量归档库目录至 " + newVault);
    }

    async function initApp() {
      var info = await api("/api/info");
      STATE.defaultSrc = info.defaultSrc;
      STATE.defaultVault = info.defaultVault;
      STATE.lanUrls = info.lanUrls || [];
      STATE.selectedLanUrl = STATE.lanUrls[0] || (window.location.origin + "/mobile");
      STATE.disks = info.disks || [];
      STATE.ollama = info.ollama || { available: false, models: [], visionModel: "" };

      document.getElementById("srcInput").value = info.defaultSrc;
      document.getElementById("vaultInput").value = info.defaultVault;
      document.getElementById("mobileVaultLabel").textContent = info.defaultVault;

      renderDiskStrip();

      var aiPill = document.getElementById("aiEnginePill");
      if (STATE.ollama.visionModel) {
        aiPill.textContent = "🟢 本地离线 AI + NVIDIA Ollama 视觉模型 (" + STATE.ollama.visionModel + ") 已连接";
      } else {
        aiPill.textContent = "⚡ 本地离线 AI (GPS 城市 · 连拍选优 · 杂图筛除 · 语义检索) 已就绪";
      }
    }

    async function scanUsbDevices() {
      var btn = document.getElementById("usbScanBtn");
      btn.disabled = true;
      try {
        var res = await api("/api/usb/devices");
        STATE.usbDevices = res.devices || [];
        var sel = document.getElementById("usbDeviceSelect");
        if (!STATE.usbDevices.length) {
          sel.innerHTML = '<option value="">未检测到已插入的 USB 手机或移动盘（请确认数据线已连且手机已解锁点信任）</option>';
          toast("当前未检测到插入的 USB 手机或 U 盘");
        } else {
          var html = "";
          for (var i = 0; i < STATE.usbDevices.length; i++) {
            var d = STATE.usbDevices[i];
            var modeStr = d.isMtp ? "MTP/PTP 手机直连" : "可移动存储盘";
            html += '<option value="' + i + '">📱 ' + esc(d.name) + ' (' + modeStr + ')</option>';
          }
          sel.innerHTML = html;
          toast("已检测到 " + STATE.usbDevices.length + " 台 USB 设备！");
        }
      } catch (e) {
        toast("设备检测失败: " + e.message);
      } finally {
        btn.disabled = false;
      }
    }

    async function syncUsbDevice() {
      var sel = document.getElementById("usbDeviceSelect");
      var idx = sel.value;
      if (idx === "" || !STATE.usbDevices[Number(idx)]) {
        toast("请先插入手机/U盘并点击「检测设备」");
        return;
      }
      var dev = STATE.usbDevices[Number(idx)];
      var btn = document.getElementById("usbSyncBtn");
      btn.disabled = true;
      toast("正在从 " + dev.name + " 增量拉取全部新照片与视频...");
      try {
        var vault = document.getElementById("vaultInput").value;
        var res = await api("/api/usb/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            deviceName: dev.name,
            devicePath: dev.path,
            isMtp: dev.isMtp,
            vaultDir: vault,
            folderLayout: document.getElementById("layoutSelect").value
          })
        });
        var ar = res.archiveResult;
        document.getElementById("reportBox").innerHTML =
          renderSummaryHtml(ar.summary, "🔌 USB 设备「" + dev.name + "」全量/增量同步完成！新增归档 " + ar.archivedCount + " 组，库内共 " + ar.totalVaultItems + " 组")
          + '<button class="btn btn-brand" style="width:100%;margin-top:12px;" onclick="switchPane(\'gallery\')">🧠 打开 AI 智能相册查看归档结果 →</button>';
        toast("🎉 USB 同步完成！新增 " + ar.archivedCount + " 组原片");
      } catch (e) {
        toast("USB 同步出错: " + e.message);
      } finally {
        btn.disabled = false;
      }
    }

    function renderSummaryHtml(sum, modeLabel) {
      var years = Object.keys(sum.byYear || {}).sort().reverse();
      var yBadges = years.map(function(y) {
        return '<span class="pill active" style="cursor:default;">📅 ' + esc(y) + ' 年: ' + sum.byYear[y] + ' 组</span>';
      }).join(" ");

      var albums = Object.keys(sum.byAlbum || {});
      var aBadges = albums.map(function(a) {
        return '<span class="pill" style="cursor:default;color:#e2e8f0;border-color:#475569;">🗂️ ' + esc(a) + ': ' + sum.byAlbum[a] + ' 组</span>';
      }).join(" ");

      return '<div>'
        + '<div style="font-size:13px;font-weight:700;color:var(--emerald);margin-bottom:6px;">' + esc(modeLabel) + '</div>'
        + '<div class="kpi-grid">'
        + '<div class="kpi"><div class="kpi-label">◉ iPhone 实况照片</div><div class="kpi-val" style="color:var(--gold);">' + sum.livePhotoPairs + '</div></div>'
        + '<div class="kpi"><div class="kpi-label">▶ Android 动态照片</div><div class="kpi-val" style="color:var(--emerald);">' + sum.motionPhotos + '</div></div>'
        + '<div class="kpi"><div class="kpi-label">🧹 SHA-256 跳过重复</div><div class="kpi-val" style="color:var(--brand);">' + sum.duplicatesSkipped + '</div></div>'
        + '<div class="kpi"><div class="kpi-label">📷 原图照片 / RAW</div><div class="kpi-val">' + sum.standardPhotos + '</div></div>'
        + '<div class="kpi"><div class="kpi-label">🎬 独立原画视频</div><div class="kpi-val">' + sum.videos + '</div></div>'
        + '<div class="kpi"><div class="kpi-label">💾 新增原片体积</div><div class="kpi-val" style="font-size:16px;">' + fmtBytes(sum.bytesToCopy) + '</div></div>'
        + '</div>'
        + (yBadges ? '<div style="margin-top:12px;"><div class="label">按真实拍摄年份分布：</div><div class="pill-row">' + yBadges + '</div></div>' : '')
        + (aBadges ? '<div style="margin-top:10px;"><div class="label">保留手机原相册分组（已同步生成 Albums/ 硬链接）：</div><div class="pill-row">' + aBadges + '</div></div>' : '')
        + '</div>';
    }

    async function runScan() {
      var btn = document.getElementById("scanBtn");
      btn.disabled = true;
      try {
        var res = await api("/api/scan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sourceDir: document.getElementById("srcInput").value,
            vaultDir: document.getElementById("vaultInput").value,
            folderLayout: document.getElementById("layoutSelect").value
          })
        });
        document.getElementById("reportBox").innerHTML = renderSummaryHtml(
          res.summary,
          "✅ 预扫描完成（发现 " + res.summary.scannedFiles + " 个原始媒体文件，待新增归档 " + res.summary.readyUnits + " 组）"
        );
        toast("预扫描分析完成");
      } catch (e) {
        toast("扫描失败: " + e.message);
      } finally {
        btn.disabled = false;
      }
    }

    async function runExecute() {
      var btn = document.getElementById("execBtn");
      btn.disabled = true;
      try {
        var vault = document.getElementById("vaultInput").value;
        var res = await api("/api/archive", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sourceDir: document.getElementById("srcInput").value,
            vaultDir: vault,
            folderLayout: document.getElementById("layoutSelect").value
          })
        });
        document.getElementById("mobileVaultLabel").textContent = vault;
        document.getElementById("reportBox").innerHTML =
          renderSummaryHtml(res.summary, "🎉 全量无损归档完成！本次写入 " + res.archivedCount + " 组，库内有效原片共 " + res.totalVaultItems + " 组")
          + '<button class="btn btn-brand" style="width:100%;margin-top:12px;" onclick="switchPane(\'gallery\')">🧠 立即进入 AI 智能相册筛选与搜索 →</button>';
        toast("🎉 已无损归档 " + res.archivedCount + " 组原片并同步硬链接相册！");
      } catch (e) {
        toast("归档失败: " + e.message);
      } finally {
        btn.disabled = false;
      }
    }

    async function runDemoSeed() {
      try {
        var vault = document.getElementById("vaultInput").value;
        var res = await api("/api/demo-seed", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ vaultDir: vault })
        });
        document.getElementById("srcInput").value = res.inboxDir;
        document.getElementById("reportBox").innerHTML =
          renderSummaryHtml(
            res.archiveResult.summary,
            "🧪 已生成 11 文件跨生态样本并归档（含东京 GPS 实况、2秒连拍自动选优、家庭证件相册、微信历史图、屏幕截图识别与 101APPLE 重复去重）"
          )
          + '<button class="btn btn-brand" style="width:100%;margin-top:12px;" onclick="switchPane(\'gallery\')">🧠 去试搜「2025 东京」或「精选」体验 AI 分类 →</button>';
        toast("🧪 全场景体验库已生成并完成 AI 分类！");
      } catch (e) {
        toast(e.message);
      }
    }

    // ==================== PANE 2: AI GALLERY & ACTIONABLE CURATION ====================
    function toggleCleanMode() {
      STATE.cleanMode = !STATE.cleanMode;
      if (STATE.cleanMode) STATE.onlyQuarantined = false;
      var btn = document.getElementById("cleanModeBtn");
      btn.textContent = STATE.cleanMode ? "✨ 精选纯净模式: 开" : "✨ 精选纯净模式: 关";
      btn.classList.toggle("btn-emerald", STATE.cleanMode);
      loadGallery();
    }

    function quickQuery(q) {
      document.getElementById("aiSearchInput").value = q;
      STATE.filterYear = "all";
      STATE.filterType = "all";
      STATE.filterAlbum = "all";
      STATE.filterCat = "all";
      STATE.filterEvent = "all";
      STATE.onlyQuarantined = false;
      if (q === "截图") {
        STATE.cleanMode = false;
        var btn = document.getElementById("cleanModeBtn");
        btn.textContent = "✨ 精选纯净模式: 关";
        btn.classList.remove("btn-emerald");
      }
      loadGallery();
    }

    function setFacet(kind, val) {
      if (kind === "quarantined") {
        STATE.onlyQuarantined = !STATE.onlyQuarantined;
        if (STATE.onlyQuarantined) {
          STATE.cleanMode = false;
          var btn = document.getElementById("cleanModeBtn");
          btn.textContent = "✨ 精选纯净模式: 关";
          btn.classList.remove("btn-emerald");
        }
      } else {
        STATE.onlyQuarantined = false;
        if (kind === "year") STATE.filterYear = val;
        if (kind === "type") STATE.filterType = val;
        if (kind === "album") STATE.filterAlbum = val;
        if (kind === "cat") STATE.filterCat = val;
        if (kind === "event") STATE.filterEvent = val;
      }
      loadGallery();
    }

    async function loadGallery() {
      var vault = document.getElementById("vaultInput").value;
      var q = document.getElementById("aiSearchInput").value || "";
      var url = "/api/gallery?vault=" + encodeURIComponent(vault)
        + "&q=" + encodeURIComponent(q)
        + "&year=" + encodeURIComponent(STATE.filterYear)
        + "&type=" + encodeURIComponent(STATE.filterType)
        + "&album=" + encodeURIComponent(STATE.filterAlbum)
        + "&cat=" + encodeURIComponent(STATE.filterCat)
        + "&event=" + encodeURIComponent(STATE.filterEvent)
        + "&clean=" + (STATE.cleanMode ? "1" : "0")
        + "&quarantined=" + (STATE.onlyQuarantined ? "1" : "0");

      var res = await api(url);
      STATE.items = res.items || [];
      STATE.facets = res.facets || null;
      renderFacets();
      renderGalleryGrid();
    }

    function renderFacets() {
      var f = STATE.facets;
      if (!f) return;

      document.getElementById("matchedCountLabel").textContent = String(STATE.items.length);
      document.getElementById("vaultStatSub").textContent =
        "（库内有效原片 " + f.totalActive + " 组 · AI 最佳精选 " + f.featuredCount + " 组 · 待筛杂图/连拍副片 " + f.clutterAndBurstCount + " 组）";

      var autoQBtn = document.getElementById("autoQuarantineBtn");
      var restBtn = document.getElementById("restoreAllBtn");
      if (STATE.onlyQuarantined) {
        autoQBtn.style.display = "none";
        restBtn.style.display = f.quarantinedCount > 0 ? "inline-flex" : "none";
      } else {
        restBtn.style.display = "none";
        autoQBtn.style.display = "inline-flex";
        autoQBtn.textContent = "🧹 一键安全隔离杂图与连拍副片 (" + f.clutterAndBurstCount + ")";
      }

      // 1. Dynamic Smart Albums
      var saList = f.smartAlbums || [];
      var saRow = document.getElementById("smartAlbumRow");
      if (saList.length) {
        saRow.style.display = "flex";
        var saHtml = "";
        for (var s = 0; s < saList.length; s++) {
          var sa = saList[s];
          saHtml += '<span class="pill" data-sa-idx="' + s + '" onclick="applySmartAlbum(' + s + ')">⭐ ' + esc(sa.name)
            + ' <small style="opacity:0.7;">(' + esc(sa.query) + ')</small>'
            + ' <span style="margin-left:4px;color:#fda4af;" onclick="event.stopPropagation();deleteSmartAlbum(\'' + esc(sa.id) + '\')">×</span></span>';
        }
        document.getElementById("smartAlbumPills").innerHTML = saHtml;
      } else {
        saRow.style.display = "none";
      }

      // 2. Spatiotemporal Trip / Event Albums
      var evKeys = Object.keys(f.eventAlbums || {}).sort().reverse();
      var evRow = document.getElementById("eventFacetRow");
      if (evKeys.length) {
        evRow.style.display = "flex";
        var evHtml = '<button class="pill ' + (STATE.filterEvent === "all" ? "active" : "") + '" onclick="setFacet(\'event\',\'all\')">全部事件</button>';
        for (var e = 0; e < evKeys.length; e++) {
          var ek = evKeys[e];
          evHtml += '<button class="pill ' + (STATE.filterEvent === ek ? "active" : "") + '" data-ev="' + esc(ek) + '" onclick="setFacet(\'event\',this.getAttribute(\'data-ev\'))">📍 ' + esc(ek) + ' (' + f.eventAlbums[ek] + ')</button>';
        }
        document.getElementById("eventPills").innerHTML = evHtml;
      } else {
        evRow.style.display = "none";
      }

      // 3. Phone Source Albums
      var albKeys = Object.keys(f.albums || {});
      var albHtml = '<button class="pill ' + (STATE.filterAlbum === "all" ? "active" : "") + '" onclick="setFacet(\'album\',\'all\')">全部相册 (' + f.totalActive + ')</button>';
      for (var a = 0; a < albKeys.length; a++) {
        var ak = albKeys[a];
        albHtml += '<button class="pill ' + (STATE.filterAlbum === ak ? "active" : "") + '" data-alb="' + esc(ak) + '" onclick="setFacet(\'album\',this.getAttribute(\'data-alb\'))">' + esc(ak) + ' (' + f.albums[ak] + ')</button>';
      }
      document.getElementById("albumPills").innerHTML = albHtml;

      // 4. AI Categories
      var catMeta = f.aiCategoryMeta || {};
      var catKeys = Object.keys(catMeta);
      var catHtml = '<button class="pill ' + (STATE.filterCat === "all" ? "active" : "") + '" onclick="setFacet(\'cat\',\'all\')">全部分类</button>';
      for (var c = 0; c < catKeys.length; c++) {
        var ck = catKeys[c];
        var cnt = (f.aiCategories && f.aiCategories[ck]) || 0;
        if (cnt === 0 && STATE.filterCat !== ck) continue;
        catHtml += '<button class="pill ' + (STATE.filterCat === ck ? "active" : "") + '" onclick="setFacet(\'cat\',\'' + esc(ck) + '\')">' + esc(catMeta[ck].label) + ' (' + cnt + ')</button>';
      }
      document.getElementById("catPills").innerHTML = catHtml;

      // 5. Years + Quarantine Bin
      var yrKeys = Object.keys(f.years || {}).sort().reverse();
      var yrHtml = '<button class="pill ' + (!STATE.onlyQuarantined && STATE.filterYear === "all" ? "active" : "") + '" onclick="setFacet(\'year\',\'all\')">全部年份</button>';
      for (var y = 0; y < yrKeys.length; y++) {
        var yk = yrKeys[y];
        yrHtml += '<button class="pill ' + (!STATE.onlyQuarantined && STATE.filterYear === yk ? "active" : "") + '" onclick="setFacet(\'year\',\'' + esc(yk) + '\')">' + esc(yk) + ' 年 (' + f.years[yk] + ')</button>';
      }
      yrHtml += '<button class="pill ' + (STATE.onlyQuarantined ? "quar-on" : "") + '" onclick="setFacet(\'quarantined\',\'\')">🗑️ 待清理隔离区 (' + f.quarantinedCount + ')</button>';
      document.getElementById("yearPills").innerHTML = yrHtml;

      // 6. Media Types
      var types = [
        { k: "all", n: "全部类型" },
        { k: "live_photo", n: "◉ iPhone 实况" },
        { k: "motion_photo", n: "▶ Android 动态" },
        { k: "photo", n: "📷 原图照片" },
        { k: "video", n: "🎬 4K/原视频" }
      ];
      var tHtml = "";
      for (var t = 0; t < types.length; t++) {
        tHtml += '<button class="pill ' + (STATE.filterType === types[t].k ? "active" : "") + '" onclick="setFacet(\'type\',\'' + types[t].k + '\')">' + types[t].n + '</button>';
      }
      document.getElementById("typePills").innerHTML = tHtml;
    }

    function applySmartAlbum(idx) {
      var list = (STATE.facets && STATE.facets.smartAlbums) || [];
      if (!list[idx]) return;
      quickQuery(list[idx].query);
    }

    async function saveCurrentAsSmartAlbum() {
      var q = String(document.getElementById("aiSearchInput").value || "").trim();
      if (!q) {
        toast("请先在搜索框输入查询词（例如：2025 东京 或 老婆 实况 -截图）");
        return;
      }
      var name = window.prompt("给这个动态智能相册起个名字（以后有新照片符合条件会自动归入）：", q);
      if (!name) return;
      try {
        await api("/api/smart-albums", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            vaultDir: document.getElementById("vaultInput").value,
            name: name,
            query: q
          })
        });
        toast("⭐ 已保存动态智能相册：" + name);
        loadGallery();
      } catch (e) {
        toast(e.message);
      }
    }

    async function deleteSmartAlbum(id) {
      try {
        var vault = document.getElementById("vaultInput").value;
        await api("/api/smart-albums?vault=" + encodeURIComponent(vault) + "&id=" + encodeURIComponent(id), {
          method: "DELETE"
        });
        loadGallery();
      } catch (e) {
        toast(e.message);
      }
    }

    async function quarantineAutoClutter() {
      try {
        var res = await api("/api/curation/quarantine", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            vaultDir: document.getElementById("vaultInput").value,
            autoClutter: true
          })
        });
        toast("🧹 已安全移入隔离区 " + res.quarantinedCount + " 组杂图/连拍副片（未物理删除原文件，随时可恢复）");
        loadGallery();
      } catch (e) {
        toast(e.message);
      }
    }

    async function restoreQuarantined(ids) {
      try {
        var res = await api("/api/curation/restore", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            vaultDir: document.getElementById("vaultInput").value,
            ids: ids
          })
        });
        toast("♻️ 已无损恢复 " + res.restoredCount + " 组原片");
        loadGallery();
      } catch (e) {
        toast(e.message);
      }
    }

    async function exportCurrentMatched() {
      if (!STATE.items.length) {
        toast("当前筛选列表为空，无可导出照片");
        return;
      }
      var vault = document.getElementById("vaultInput").value;
      var stamp = new Date().toISOString().slice(0, 10);
      var defaultTarget = vault + "\\Exports\\精选导出_" + stamp;
      var target = window.prompt("将当前命中的 " + STATE.items.length + " 组原画（含配套实况 .MOV）无损导出到目录：", defaultTarget);
      if (!target) return;
      try {
        var ids = STATE.items.map(function(i) { return i.id; });
        var res = await api("/api/export", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ vaultDir: vault, exportDir: target, ids: ids })
        });
        toast("📦 已无损导出 " + res.exported + " 组原画至: " + res.exportDir);
      } catch (e) {
        toast("导出失败: " + e.message);
      }
    }

    function openDeepAiModal() {
      var st = document.getElementById("ollamaModalStatus");
      if (STATE.ollama && STATE.ollama.visionModel) {
        st.innerHTML = "🟢 <strong>已检测到本机 NVIDIA GPU Ollama 视觉模型：</strong> <span class='code-inline'>" + esc(STATE.ollama.visionModel) + "</span>（可直接免费离线识图与提取文字！）";
      } else {
        st.innerHTML = "⚪ 当前未检测到运行中的本地 Ollama 视觉模型（<span class='code-inline'>127.0.0.1:11434</span>）。<br/>• 方式 A：在本机终端运行 <span class='code-inline'>ollama run qwen2.5vl</span> 开启本地显卡零成本识图；<br/>• 方式 B：在下方填入 Google Gemini API Key 即可一键多模态打标与发票/证件 OCR。";
      }
      document.getElementById("deepAiModal").classList.add("open");
    }

    function closeDeepAiModal() {
      document.getElementById("deepAiModal").classList.remove("open");
    }

    async function runDeepVisionScan() {
      var btn = document.getElementById("runDeepAiBtn");
      btn.disabled = true;
      try {
        var res = await api("/api/ai/deep-scan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            vaultDir: document.getElementById("vaultInput").value,
            geminiApiKey: document.getElementById("geminiKeyInput").value.trim(),
            limit: Number(document.getElementById("deepScanLimit").value || 10)
          })
        });
        closeDeepAiModal();
        toast("🧠 AI 扫描完成 (" + res.model + ")：深度识图 " + res.visionAnalyzed + " 张，全库重整 " + res.totalIndexed + " 组！");
        loadGallery();
      } catch (e) {
        toast("AI 扫描失败: " + e.message);
      } finally {
        btn.disabled = false;
      }
    }

    function startHoverVideo(cardEl) {
      var vid = cardEl.querySelector("video.hover-vid");
      if (!vid) return;
      cardEl.classList.add("playing");
      vid.currentTime = 0;
      var p = vid.play();
      if (p && p.catch) p.catch(function() {});
    }

    function stopHoverVideo(cardEl) {
      var vid = cardEl.querySelector("video.hover-vid");
      if (!vid) return;
      cardEl.classList.remove("playing");
      vid.pause();
    }

    function renderGalleryGrid() {
      var grid = document.getElementById("galleryGrid");
      var list = STATE.items;
      if (!list.length) {
        grid.innerHTML = '<div style="grid-column:1/-1;padding:38px;text-align:center;color:var(--muted);border:1px dashed var(--border);border-radius:12px;">当前搜索/筛选条件下暂无照片。可清空搜索词，或回第 1 页点击「🧪 一键生成 11 文件跨生态全场景体验库」</div>';
        return;
      }

      var vaultParam = encodeURIComponent(document.getElementById("vaultInput").value);
      var html = "";
      for (var m = 0; m < list.length; m++) {
        var item = list[m];
        var primaryUrl = "/api/media/file?vault=" + vaultParam + "&rel=" + encodeURIComponent(item.primaryRelPath);
        var motionUrl = "";
        var badgeLeft = "";
        if (item.unitType === "live_photo" && item.companionRelPath) {
          motionUrl = "/api/media/file?vault=" + vaultParam + "&rel=" + encodeURIComponent(item.companionRelPath);
          badgeLeft = '<span class="badge-tl badge-live">◉ LIVE</span>';
        } else if (item.unitType === "motion_photo") {
          motionUrl = "/api/media/motion?vault=" + vaultParam + "&id=" + encodeURIComponent(item.id);
          badgeLeft = '<span class="badge-tl badge-motion">▶ MOTION</span>';
        } else if (item.unitType === "video") {
          badgeLeft = '<span class="badge-tl badge-video">🎬 VIDEO</span>';
        }

        var badgeRight = "";
        if (item.isBurstBest && item.burstSize > 1) {
          badgeRight = '<span class="badge-tr badge-best">⭐ 连拍最佳 (' + item.burstSize + '张)</span>';
        } else if (item.curationStatus === "burst_extra") {
          badgeRight = '<span class="badge-tr badge-clutter">连拍副片</span>';
        } else if (item.curationStatus === "clutter") {
          badgeRight = '<span class="badge-tr badge-clutter">🧹 截图/杂图</span>';
        } else if (item.curationStatus === "featured") {
          badgeRight = '<span class="badge-tr badge-best">✨ 精选 ' + (item.qualityScore || "") + '</span>';
        }

        var stageInner = "";
        if (item.unitType === "video") {
          stageInner = '<video src="' + primaryUrl + '" preload="metadata" muted playsinline></video>';
        } else if (item.ext === ".heic" || item.ext === ".heif") {
          stageInner = '<div class="heic-fallback"><span style="font-size:26px;">🍏</span><strong>' + esc(item.title + item.ext) + '</strong><span>Apple HEIC 无损原片' + (motionUrl ? ' · 悬停播实况' : '') + '</span></div>'
            + (motionUrl ? '<video class="hover-vid" src="' + motionUrl + '" preload="metadata" muted loop playsinline></video>' : '');
        } else {
          stageInner = '<img src="' + primaryUrl + '" alt="' + esc(item.title) + '" loading="lazy" />'
            + (motionUrl ? '<video class="hover-vid" src="' + motionUrl + '" preload="metadata" muted loop playsinline></video>' : '');
        }

        var miniTags = "";
        if (item.locationCity) miniTags += '<span class="tag-mini" style="color:#38bdf8;">📍 ' + esc(item.locationCity) + '</span>';
        if (item.album) miniTags += '<span class="tag-mini">🗂️ ' + esc(item.album) + '</span>';
        if (item.aiCategoryLabel) miniTags += '<span class="tag-mini">' + esc(item.aiCategoryLabel) + '</span>';

        html += '<div class="media-card" onmouseenter="startHoverVideo(this)" onmouseleave="stopHoverVideo(this)" onclick="openLightbox(\'' + esc(item.id) + '\')">'
          + '<div class="media-stage">' + badgeLeft + badgeRight + stageInner + '</div>'
          + '<div class="media-meta">'
          + '<div class="media-title">' + esc(item.primaryRelPath) + '</div>'
          + '<div class="media-sub"><span>' + esc((item.displayTime || "").slice(0, 16)) + '</span><span>' + esc(item.model || item.dateSource) + '</span></div>'
          + '<div class="tag-mini-row">' + miniTags + '</div>'
          + '</div></div>';
      }
      grid.innerHTML = html;
    }

    function openLightbox(id) {
      var item = null;
      for (var i = 0; i < STATE.items.length; i++) {
        if (STATE.items[i].id === id) item = STATE.items[i];
      }
      if (!item) return;
      STATE.activeLightboxId = item.id;
      var vaultParam = encodeURIComponent(document.getElementById("vaultInput").value);
      var primaryUrl = "/api/media/file?vault=" + vaultParam + "&rel=" + encodeURIComponent(item.primaryRelPath);
      document.getElementById("lbTitle").textContent = item.primaryRelPath + " [" + item.unitType.toUpperCase() + "]";

      var qBtn = document.getElementById("lbQuarBtn");
      qBtn.textContent = item.quarantined ? "♻️ 移出隔离区恢复" : "🧹 移入隔离区";
      qBtn.className = item.quarantined ? "btn btn-sm btn-emerald" : "btn btn-sm btn-rose";

      var stage = document.getElementById("lbStage");
      if (item.unitType === "live_photo" && item.companionRelPath) {
        var compUrl = "/api/media/file?vault=" + vaultParam + "&rel=" + encodeURIComponent(item.companionRelPath);
        stage.innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;padding:10px;align-items:center;">'
          + ((item.ext === ".heic" || item.ext === ".heif")
            ? '<div class="heic-fallback" style="padding:36px;">🍏 已归档 100% 无损 HEIC 原片<br/><code>' + esc(item.primaryRelPath) + '</code></div>'
            : '<img src="' + primaryUrl + '" style="max-width:100%;max-height:58vh;margin:0 auto;border-radius:8px;" />')
          + '<video src="' + compUrl + '" controls autoplay loop style="max-width:100%;max-height:58vh;margin:0 auto;border-radius:8px;"></video>'
          + '</div>';
      } else if (item.unitType === "motion_photo") {
        var mUrl = "/api/media/motion?vault=" + vaultParam + "&id=" + encodeURIComponent(item.id);
        stage.innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;padding:10px;align-items:center;">'
          + '<img src="' + primaryUrl + '" style="max-width:100%;max-height:58vh;margin:0 auto;border-radius:8px;" />'
          + '<video src="' + mUrl + '" controls autoplay loop style="max-width:100%;max-height:58vh;margin:0 auto;border-radius:8px;"></video>'
          + '</div>';
      } else if (item.unitType === "video") {
        stage.innerHTML = '<video src="' + primaryUrl + '" controls autoplay style="max-width:100%;max-height:62vh;"></video>';
      } else {
        stage.innerHTML = '<img src="' + primaryUrl + '" style="max-width:100%;max-height:62vh;" />';
      }

      var metaParts = [
        "拍摄时间: " + item.displayTime + " (" + item.dateSource + ")",
        "相册: " + (item.album || "相机胶卷"),
        "AI 评分: " + (item.qualityScore || "-")
      ];
      if (item.locationCity) metaParts.push("地点: 📍 " + item.locationCity);
      if (item.eventAlbum) metaParts.push("事件册: " + item.eventAlbum);
      if (item.make || item.model) metaParts.push("设备: " + ((item.make || "") + " " + (item.model || "")).trim());
      metaParts.push("原片体积: " + fmtBytes(item.totalBytes));
      if (item.aiCaption) metaParts.push("AI 画面描述: " + item.aiCaption);
      if (item.ocrText) metaParts.push("OCR 文字: " + item.ocrText);

      document.getElementById("lbMeta").textContent = metaParts.join(" · ");

      var tags = item.aiTags || [];
      var tHtml = "";
      for (var t = 0; t < tags.length; t++) {
        tHtml += '<span class="pill" data-tag="' + esc(tags[t]) + '" onclick="closeLightbox();quickQuery(this.getAttribute(\'data-tag\'))">#' + esc(tags[t]) + '</span>';
      }
      document.getElementById("lbTags").innerHTML = tHtml;
      document.getElementById("lightboxModal").classList.add("open");
    }

    async function toggleLightboxItemQuarantine() {
      if (!STATE.activeLightboxId) return;
      var item = null;
      for (var i = 0; i < STATE.items.length; i++) {
        if (STATE.items[i].id === STATE.activeLightboxId) item = STATE.items[i];
      }
      if (!item) return;
      if (item.quarantined) {
        await restoreQuarantined([item.id]);
      } else {
        await api("/api/curation/quarantine", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            vaultDir: document.getElementById("vaultInput").value,
            ids: [item.id]
          })
        });
        toast("🧹 已移入待清理隔离区");
      }
      closeLightbox();
      loadGallery();
    }

    function closeLightbox() {
      document.getElementById("lbStage").innerHTML = "";
      document.getElementById("lightboxModal").classList.remove("open");
    }

    // ==================== PANE 3: MOBILE QR & SHORTCUTS ====================
    async function refreshQr(selectedIdx) {
      if (typeof selectedIdx === "number" && STATE.lanUrls[selectedIdx]) {
        STATE.selectedLanUrl = STATE.lanUrls[selectedIdx];
      }
      var pillsHtml = "";
      for (var i = 0; i < STATE.lanUrls.length; i++) {
        var u = STATE.lanUrls[i];
        pillsHtml += '<button class="pill ' + (STATE.selectedLanUrl === u ? "active" : "") + '" onclick="refreshQr(' + i + ')">' + esc(u) + '</button>';
      }
      document.getElementById("lanIpPills").innerHTML = pillsHtml;
      var targetUrl = STATE.selectedLanUrl || (window.location.origin + "/mobile");
      document.getElementById("mobileUrlText").textContent = targetUrl;

      var baseOrigin = targetUrl.replace(/\/mobile\/?$/, "");
      document.getElementById("shortcutPushUrl").textContent = baseOrigin + "/api/sync/push";

      var res = await api("/api/qr?text=" + encodeURIComponent(targetUrl));
      document.getElementById("qrBox").innerHTML = res.svg;
    }

    // ==================== SAFE FOLDER PICKER ====================
    async function openFolderPicker(inputId) {
      STATE.pickerTargetId = inputId;
      var cur = document.getElementById(inputId).value || "";
      document.getElementById("pickerModal").classList.add("open");
      await loadPickerDir(cur);
    }

    function closePicker() {
      document.getElementById("pickerModal").classList.remove("open");
    }

    async function loadPickerDir(dirPath) {
      var res = await api("/api/fs/list?path=" + encodeURIComponent(dirPath || ""));
      document.getElementById("pickerCurPath").value = res.currentPath || "";
      STATE.pickerDirs = res.dirs || [];
      STATE.pickerParent = res.parentPath;

      var html = "";
      if (res.parentPath !== null && res.parentPath !== undefined) {
        html += '<div class="dir-item" onclick="loadPickerParent()">⬆️ 返回上级目录</div>';
      }
      for (var i = 0; i < STATE.pickerDirs.length; i++) {
        var d = STATE.pickerDirs[i];
        html += '<div class="dir-item" onclick="loadPickerIndex(' + i + ')">📁 ' + esc(d.name) + '</div>';
      }
      if (!STATE.pickerDirs.length) {
        html += '<div style="padding:16px;color:var(--muted);font-size:12.5px;">（该目录下无子文件夹，可直接点击右上角「选用此目录」）</div>';
      }
      document.getElementById("pickerList").innerHTML = html;
    }

    function loadPickerParent() {
      loadPickerDir(STATE.pickerParent || "");
    }

    function loadPickerIndex(idx) {
      if (STATE.pickerDirs[idx]) {
        loadPickerDir(STATE.pickerDirs[idx].path);
      }
    }

    function confirmPickedFolder() {
      var chosen = document.getElementById("pickerCurPath").value;
      if (chosen && STATE.pickerTargetId) {
        document.getElementById(STATE.pickerTargetId).value = chosen;
        if (STATE.pickerTargetId === "vaultInput") {
          document.getElementById("mobileVaultLabel").textContent = chosen;
          checkSelectedVaultDisk();
        }
      }
      closePicker();
    }

    initApp();
  </script>
</body>
</html>`;

export const MOBILE_UPLOAD_HTML = String.raw`<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>LivePair v2.0 手机全量原画无损直传</title>
  <style>
    body {
      margin: 0;
      padding: 18px 14px 36px;
      background: #0b1120;
      color: #f8fafc;
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
    }
    .box {
      max-width: 500px;
      margin: 0 auto;
      background: #111827;
      border: 1px solid #283548;
      border-radius: 18px;
      padding: 20px 18px;
      text-align: center;
    }
    .badge {
      display: inline-block;
      font-size: 11.5px;
      font-weight: 700;
      color: #34d399;
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(16, 185, 129, 0.4);
      padding: 3px 10px;
      border-radius: 999px;
      margin-bottom: 8px;
    }
    .album-input {
      width: 100%;
      box-sizing: border-box;
      background: #0f172a;
      border: 1px solid #334155;
      color: #f8fafc;
      padding: 11px 12px;
      border-radius: 11px;
      font-size: 14px;
      margin-top: 12px;
      outline: none;
    }
    .pick-label {
      display: block;
      color: #fff;
      font-weight: 700;
      font-size: 15.5px;
      padding: 15px 14px;
      border-radius: 13px;
      margin: 12px 0 0;
      cursor: pointer;
    }
    .pick-folder {
      background: linear-gradient(135deg, #059669, #0d9488);
    }
    .pick-files {
      background: linear-gradient(135deg, #0284c7, #2563eb);
    }
    .bar-bg {
      height: 11px;
      background: #1e293b;
      border-radius: 999px;
      overflow: hidden;
      margin: 16px 0 10px;
      display: none;
    }
    .bar-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #38bdf8, #10b981);
      transition: width 0.15s;
    }
    .status {
      font-size: 13.2px;
      color: #94a3b8;
      line-height: 1.55;
      margin-top: 8px;
    }
    .tip-card {
      margin-top: 16px;
      background: #0f172a;
      border: 1px solid #283548;
      border-radius: 12px;
      padding: 12px;
      text-align: left;
      font-size: 12.2px;
      color: #cbd5e1;
      line-height: 1.6;
    }
  </style>
</head>
<body>
  <div class="box">
    <span class="badge">100% 原始文件直写硬盘 · 0 压缩 · 智能秒跳已备份</span>
    <h2 style="margin:4px 0 6px;font-size:19px;">📲 家庭局域网全量原画直传</h2>
    <div class="status" style="margin-top:0;">支持所有格式照片 (HEIC/RAW/JPG/PNG) 与大体积 4K/HDR 原视频 (MOV/MP4)</div>

    <input
      id="albumNameInput"
      class="album-input"
      placeholder="可选：指定归入相册名（上传整个文件夹时自动取子目录名）"
    />

    <label class="pick-label pick-folder">
      📂 选整个相册文件夹一键全量上传（免逐张勾选）
      <input type="file" id="folderInput" webkitdirectory directory multiple style="display:none;" onchange="uploadSelected(event, true)" />
    </label>

    <label class="pick-label pick-files">
      📷 批量选择原图 / 实况 / 4K 原视频直传
      <input type="file" id="fileInput" multiple accept="image/*,video/*,.heic,.heif,.mov,.mp4,.dng,.cr3,.nef,.arw" style="display:none;" onchange="uploadSelected(event, false)" />
    </label>

    <div id="barBg" class="bar-bg"><div id="barFill" class="bar-fill"></div></div>
    <div id="statusText" class="status">上传前自动与电脑硬盘比对：已传过的照片 0 流量秒跳过，随时中断可续传</div>

    <div class="tip-card">
      💡 <strong>免单张点选技巧</strong>：<br/>
      • <strong>Android / 电脑</strong>：直接点绿色按钮选 <code style="color:#38bdf8;">DCIM</code> 或任意相册目录，自动把里面几千张照片+视频及子相册名一次性全量传上电脑！<br/>
      • <strong>iPhone</strong>：点蓝色按钮在相册界面手指滑动即可整屏全选；或按电脑端第 3 页配置一次「iPhone 快捷指令」，插电自动全量同步所有原片与相册！
    </div>
  </div>

  <script>
    function inferFolderAlbum(fileObj, manualAlbum) {
      if (manualAlbum) return manualAlbum;
      var rel = String(fileObj.webkitRelativePath || "");
      if (!rel) return "";
      var parts = rel.split("/").filter(Boolean);
      if (parts.length >= 2) {
        return parts[parts.length - 2];
      }
      return "";
    }

    async function uploadSelected(ev, isFolderMode) {
      var rawFiles = ev.target.files;
      if (!rawFiles || !rawFiles.length) return;

      var allFiles = [];
      for (var k = 0; k < rawFiles.length; k++) {
        var rf = rawFiles[k];
        if (rf.name && rf.name.charAt(0) !== "." && rf.size > 0) {
          allFiles.push(rf);
        }
      }
      if (!allFiles.length) return;

      var barBg = document.getElementById("barBg");
      var barFill = document.getElementById("barFill");
      var st = document.getElementById("statusText");
      var manualAlbum = String(document.getElementById("albumNameInput").value || "").trim();

      barBg.style.display = "block";
      barFill.style.width = "3%";

      try {
        // Step 1: Instant Incremental Pre-check so we never re-upload existing originals!
        st.textContent = "⚡ 正在与电脑归档库比对 " + allFiles.length + " 个文件（秒跳已备份原片）...";
        var metaPayload = allFiles.map(function(f) {
          return { name: f.name, size: f.size };
        });
        var preRes = await fetch("/api/mobile/precheck", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ files: metaPayload })
        });
        var preJson = await preRes.json();
        var indices = Array.isArray(preJson.needUploadIndices) ? preJson.needUploadIndices : [];
        var skippedPre = Number(preJson.skippedExisting || 0);

        if (!indices.length) {
          barFill.style.width = "100%";
          st.innerHTML = "✅ <strong>无需重复上传！</strong><br/>所选 <strong>" + allFiles.length + "</strong> 个原图/视频均已存在于电脑全量库中（秒跳过 " + skippedPre + " 个）。";
          ev.target.value = "";
          return;
        }

        var batchId = Date.now().toString(36);
        var uploaded = 0;
        var totalToUpload = indices.length;
        var bytesDone = 0;
        var t0 = Date.now();

        for (var idxPos = 0; idxPos < totalToUpload; idxPos++) {
          var f = allFiles[indices[idxPos]];
          var album = inferFolderAlbum(f, manualAlbum);
          var speedStr = "";
          var elapsedSec = (Date.now() - t0) / 1000;
          if (elapsedSec > 0.5 && bytesDone > 0) {
            speedStr = " · " + ((bytesDone / 1048576) / elapsedSec).toFixed(1) + " MB/s";
          }
          st.textContent =
            "正在无损直传 (" + (idxPos + 1) + "/" + totalToUpload + (skippedPre ? "，已秒跳 " + skippedPre + " 个旧文件" : "") + "): "
            + f.name + speedStr;

          var upUrl = "/api/mobile/upload?batch=" + batchId
            + "&name=" + encodeURIComponent(f.name)
            + "&album=" + encodeURIComponent(album)
            + "&mtime=" + (f.lastModified || Date.now());

          var res = await fetch(upUrl, { method: "POST", body: f });
          if (!res.ok) throw new Error("上传中断 HTTP " + res.status);

          uploaded++;
          bytesDone += f.size;
          barFill.style.width = Math.max(5, Math.round((uploaded / totalToUpload) * 90)) + "%";
        }

        st.textContent = "🧠 正在按真实拍摄年份配对实况、生成硬链接相册与 AI 智能分类...";
        var commitRes = await fetch("/api/mobile/commit?batch=" + batchId, { method: "POST" });
        var data = await commitRes.json();
        barFill.style.width = "100%";
        st.innerHTML =
          "✅ <strong>全量无损直传与 AI 归档完成！</strong><br/>"
          + "新增入库 <strong>" + data.archivedCount + "</strong> 组原画（实况配对 " + data.summary.livePhotoPairs + " 组，秒跳已存在 " + (skippedPre + data.summary.duplicatesSkipped) + " 个），电脑当前累计保存 <strong>" + data.totalVaultItems + "</strong> 组原片！";
      } catch (err) {
        st.textContent = "❌ 传输中断: " + err.message + "（重新选择即可从断点继续，已传文件会自动跳过）";
      }
      ev.target.value = "";
    }
  </script>
</body>
</html>`;
