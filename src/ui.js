export const DESKTOP_HTML = String.raw`<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>LivePair Studio v2.5 — 全量原画归档 · 预览确认 · 本地 AI 智能相册</title>
  <style>
    :root {
      --bg: #F7F8F5;
      --panel: #FFFFFF;
      --panel-2: #F0F2EC;
      --border: #E2E5DD;
      --text: #191C19;
      --muted: #6E756E;
      --brand: #1B6B50;
      --brand-dark: #14553F;
      --gold: #B4690E;
      --emerald: #1B6B50;
      --purple: #7A4B3A;
      --rose: #B83A2D;
      --radius: 18px;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--text);
      font-family: "Google Sans", "HarmonyOS Sans SC", "PingFang SC", "Microsoft YaHei UI", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      min-height: 100vh;
      -webkit-font-smoothing: antialiased;
    }
    .topbar {
      position: sticky;
      top: 0;
      z-index: 30;
      background: rgba(247, 248, 245, 0.9);
      backdrop-filter: blur(16px);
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
      background: var(--panel-2);
      padding: 4px;
      border-radius: 999px;
      border: 1px solid var(--border);
      flex-wrap: wrap;
    }
    .tab-btn {
      border: none;
      background: transparent;
      color: var(--muted);
      font-weight: 600;
      font-size: 13.5px;
      padding: 7px 15px;
      border-radius: 999px;
      cursor: pointer;
      transition: all 0.15s;
    }
    .tab-btn.active {
      background: var(--panel);
      color: var(--text);
      box-shadow: 0 1px 4px rgba(25, 28, 25, 0.08);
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
      max-width: 1280px;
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
      padding: 4px 11px;
      border-radius: 999px;
      background: var(--panel);
      border: 1px solid var(--border);
      color: #414842;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .disk-chip.good { background: #E2F1E8; border-color: #C7E2D2; color: #165640; }
    .disk-chip.warn { background: #FCE8E5; border-color: #F3C6BF; color: #A52E22; }
    .warn-banner {
      max-width: 1280px;
      margin: 10px auto 0;
      padding: 0 24px;
      display: none;
    }
    .warn-banner-inner {
      background: #FCE8E5;
      border: 1px solid #F3C6BF;
      color: #A52E22;
      padding: 10px 14px;
      border-radius: 12px;
      font-size: 12.8px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .container {
      max-width: 1280px;
      margin: 0 auto;
      padding: 16px 24px 56px;
    }
    .pane { display: none; }
    .pane.active { display: block; }
    .grid-2 {
      display: grid;
      grid-template-columns: 1.08fr 0.92fr;
      gap: 18px;
    }
    @media (max-width: 960px) {
      .grid-2 { grid-template-columns: 1fr; }
    }
    .card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 20px 22px;
      margin-bottom: 16px;
      box-shadow: 0 1px 3px rgba(25, 28, 25, 0.04);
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
      font-size: 12.8px;
      color: var(--muted);
      margin-bottom: 14px;
      line-height: 1.55;
    }
    .field { margin-bottom: 13px; }
    .label {
      display: block;
      font-size: 12.3px;
      font-weight: 600;
      color: #414842;
      margin-bottom: 5px;
    }
    .input-row {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .input, .select {
      flex: 1;
      min-width: 180px;
      background: #FFFFFF;
      border: 1px solid #CBD0C4;
      color: var(--text);
      padding: 9px 13px;
      border-radius: 11px;
      font-size: 13.5px;
      font-family: inherit;
      outline: none;
    }
    .input:focus, .select:focus { border-color: var(--brand); box-shadow: 0 0 0 3px rgba(27, 107, 80, 0.12); }
    .btn {
      border: 1px solid var(--border);
      background: var(--panel);
      color: #414842;
      padding: 9px 15px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      white-space: nowrap;
      transition: background 0.15s, border-color 0.15s;
    }
    .btn:hover { background: var(--panel-2); border-color: #CBD0C4; color: var(--text); }
    .btn:disabled { opacity: 0.55; cursor: wait; }
    .btn-sm { padding: 6px 12px; font-size: 12.2px; border-radius: 999px; }
    .btn-brand { background: #1B6B50; border-color: #1B6B50; color: #fff; }
    .btn-brand:hover { background: #14553F; border-color: #14553F; color: #fff; }
    .btn-emerald { background: #1B6B50; border-color: #1B6B50; color: #fff; }
    .btn-emerald:hover { background: #14553F; border-color: #14553F; color: #fff; }
    .btn-purple { background: #D8EFE5; border-color: transparent; color: #0A3928; }
    .btn-purple:hover { background: #C8E7DA; border-color: transparent; color: #0A3928; }
    .btn-rose { background: #FCE8E5; border-color: transparent; color: #A52E22; }
    .btn-rose:hover { background: #F8D6D0; border-color: transparent; color: #8C2318; }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin-top: 10px;
    }
    .kpi {
      background: var(--panel-2);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 11px;
    }
    .kpi-label { font-size: 11.5px; color: var(--muted); }
    .kpi-val {
      font-size: 20px;
      font-weight: 800;
      margin-top: 3px;
      font-variant-numeric: tabular-nums;
    }
    .preview-table-wrap {
      margin-top: 12px;
      max-height: 250px;
      overflow-y: auto;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 12px;
    }
    .preview-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
    }
    .preview-table th {
      position: sticky;
      top: 0;
      background: var(--panel-2);
      color: #414842;
      text-align: left;
      padding: 8px 10px;
      font-weight: 700;
    }
    .preview-table td {
      padding: 7px 10px;
      border-bottom: 1px solid #EEF0EA;
      color: var(--text);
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
      color: var(--muted);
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
      color: #414842;
      padding: 5px 12px;
      border-radius: 999px;
      font-size: 12.2px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .pill:hover { background: var(--panel-2); border-color: #CBD0C4; color: var(--text); }
    .pill.active {
      background: #D8EFE5;
      border-color: transparent;
      color: #0A3928;
    }
    .pill.quar-on {
      background: #FCE8E5;
      border-color: transparent;
      color: #A52E22;
    }
    .search-box {
      background: var(--panel-2);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 13px 15px;
      margin-bottom: 14px;
    }
    .toolbar-strip {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      padding: 10px 14px;
      background: var(--panel-2);
      border: 1px solid var(--border);
      border-radius: 13px;
      margin: 10px 0 14px;
    }
    .gallery-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(232px, 1fr));
      gap: 14px;
    }
    .media-card {
      position: relative;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 15px;
      overflow: hidden;
      cursor: pointer;
      transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
    }
    .media-card:hover { transform: translateY(-2px); border-color: #BDD0C5; box-shadow: 0 8px 22px rgba(25, 28, 25, 0.07); }
    .media-card.selected-card { border: 2px solid var(--emerald); box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.22); }
    .select-chk {
      position: absolute;
      bottom: 8px;
      right: 8px;
      z-index: 6;
      width: 24px;
      height: 24px;
      border-radius: 6px;
      background: rgba(15, 23, 42, 0.88);
      border: 1.5px solid #94a3b8;
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      font-weight: 800;
    }
    .media-card.selected-card .select-chk {
      background: var(--emerald);
      border-color: var(--emerald);
    }
    .media-stage {
      position: relative;
      width: 100%;
      aspect-ratio: 4 / 3;
      background: #EAECE6;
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
    }
    .badge-live { border: 1px solid rgba(245, 158, 11, 0.65); color: #fbbf24; }
    .badge-motion { border: 1px solid rgba(16, 185, 129, 0.65); color: #34d399; }
    .badge-video { border: 1px solid rgba(255, 255, 255, 0.35); color: #E2F1E8; }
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
      padding: 2px 7px;
      border-radius: 6px;
      background: var(--panel-2);
      color: #414842;
      border: 1px solid var(--border);
    }
    .heic-fallback {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: #414842;
      font-size: 12px;
      gap: 4px;
      padding: 12px;
      text-align: center;
    }
    .step-box {
      background: var(--panel-2);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 12px 14px;
      margin-bottom: 10px;
      font-size: 12.6px;
      line-height: 1.6;
      text-align: left;
    }
    .code-inline {
      font-family: Consolas, Monaco, monospace;
      background: #E2F0E9;
      color: #165640;
      padding: 2px 6px;
      border-radius: 5px;
      font-size: 12px;
    }
    .modal-bg {
      position: fixed;
      inset: 0;
      z-index: 60;
      background: rgba(25, 28, 25, 0.42);
      backdrop-filter: blur(4px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .modal-bg.open { display: flex; }
    .modal-box {
      width: 100%;
      max-width: 680px;
      max-height: 86vh;
      overflow-y: auto;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 22px;
      padding: 22px;
      box-shadow: 0 12px 32px rgba(25, 28, 25, 0.12);
    }
    .dir-item {
      padding: 8px 11px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 13.5px;
      display: flex;
      align-items: center;
      gap: 8px;
      border-bottom: 1px solid #EEF0EA;
    }
    .dir-item:hover { background: var(--panel-2); }
    .qr-wrap {
      background: #ffffff;
      padding: 14px;
      border: 1px solid var(--border);
      border-radius: 16px;
      display: inline-block;
    }
    .toast {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 90;
      background: #191C19;
      color: #fff;
      padding: 12px 20px;
      border-radius: 999px;
      font-size: 13.5px;
      font-weight: 600;
      display: none;
      box-shadow: 0 10px 25px rgba(25, 28, 25, 0.18);
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="logo">
      <span class="live-ring"></span>
      <span>LivePair Studio <small style="font-size:12px;color:var(--brand);">v4.5</small></span>
      <span style="font-size:11.5px;font-weight:600;color:var(--emerald);background:rgba(16,185,129,0.14);padding:2px 8px;border-radius:999px;">原生 APK + 无线 ADB · 突破 100 张限制 · 预览确认</span>
    </div>
    <div class="nav-tabs">
      <button class="tab-btn active" data-pane="archive" onclick="switchPane('archive')" id="tabArchiveBtn">🗂️ 无线 ADB / USB 整机同步</button>
      <button class="tab-btn" data-pane="gallery" onclick="switchPane('gallery')" id="tabGalleryBtn">🧠 AI 智能相册与查询</button>
      <button class="tab-btn" data-pane="mobile" onclick="switchPane('mobile')" id="tabMobileBtn">🤖 原生安卓 App & 无线上传</button>
      <a class="tab-btn" href="/cinema" style="text-decoration:none;background:#FDF1DA;border:1px solid #E6CB97;color:#855100;">🎬 家庭动漫影院</a>
      <a class="tab-btn" href="/medical" style="text-decoration:none;background:rgba(27,107,80,0.12);border:1px solid rgba(27,107,80,0.35);color:#1B6B50;">🏥 家庭健康档案</a>
    </div>
    <button class="lang-btn" onclick="toggleLang()" id="langBtn">EN / 中文</button>
  </header>

  <div class="sys-strip">
    <div id="diskStatusRow" class="disk-pills"></div>
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
      <button class="btn btn-sm btn-brand" id="reindexBtn" onclick="runVaultReindex()" title="无需手机重传！直接重新扫描已入库照片的二进制 GPS 坐标并刷新全国 300+ 地市景区与多日行程相册">🗺️ 重刷全库 GPS 足迹与行程</button>
      <button class="btn btn-sm" onclick="purgeDemoSamples()" title="清除内置 1x1 像素演示样图，只保留你和家人手机上传的真实照片与视频">🧹 清理内置测试样图</button>
      <div id="aiEnginePill" class="disk-chip good">⚡ 本地离线 300+ 地市景区 GPS + 连续行程 + 连拍选优引擎已就绪</div>
    </div>
  </div>

  <div id="lowDiskBanner" class="warn-banner">
    <div class="warn-banner-inner">
      <span id="lowDiskText">⚠️ 当前归档目标盘剩余空间不足 20 GB，全量备份手机原图与 4K 视频建议切换到大容量磁盘！</span>
      <button class="btn btn-sm btn-emerald" onclick="switchVaultToBestDisk()">一键切至最大空闲盘</button>
    </div>
  </div>

  <main class="container">
    <!-- PANE 1: FULL SYNC, USB MTP/PTP & LOSSLESS ARCHIVE -->
    <section id="pane-archive" class="pane active">
      <div class="grid-2">
        <div>
          <!-- Card 0 (Solution 3): Wireless ADB / USB ADB Whole-Phone Album Scan, Preview & Percentage Pull -->
          <div class="card" style="border-color:#C7E2D2;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
              <h2 class="card-title" style="margin:0;">📡 安卓「无线调试 / USB ADB」整机全相册拉取（不装 App · 无 100 张限制）</h2>
              <button class="btn btn-sm" onclick="toggleAdbPairBox()">➕ 无线调试 6 位码配对</button>
            </div>
            <div class="card-sub" style="margin-top:4px;">
              不用在手机上一张张选图！在安卓手机打开<strong>「设置 → 系统管理 → 开发者选项 → 无线调试」</strong>配对连接一次，电脑即可秒扫整机全部相册（相机 / 微信 / 截图等），让你<strong>勾选要拉取的相册后实时百分比高速同步</strong>。
            </div>

            <div id="adbPairBox" class="step-box" style="display:none;margin-bottom:10px;">
              <div style="font-size:12px;color:#165640;margin-bottom:6px;">
                ① 首次配对：在手机「无线调试」里点<strong>「使用配对码配对设备」</strong>，填入弹窗里的配对 IP:端口 与 6 位数字：
              </div>
              <div class="input-row" style="margin-bottom:8px;">
                <input id="adbPairHostInput" class="input" placeholder="配对 IP:端口 (如 192.168.3.90:38123)" />
                <input id="adbPairCodeInput" class="input" style="max-width:130px;" placeholder="6位配对码" />
                <button class="btn btn-purple" onclick="runAdbPair()">🔗 配对</button>
              </div>
              <div style="font-size:12px;color:#165640;margin-bottom:6px;">
                ② 连接手机：填入手机「无线调试」主界面显示的<strong>「IP地址和端口」</strong>：
              </div>
              <div class="input-row">
                <input id="adbConnHostInput" class="input" placeholder="连接 IP:端口 (如 192.168.3.90:41555)" />
                <button class="btn btn-brand" onclick="runAdbConnect()">⚡ 无线连接手机</button>
              </div>
            </div>

            <div class="input-row" style="margin-bottom:8px;">
              <select id="adbDeviceSelect" class="select">
                <option value="">点击右侧「刷新 ADB 设备」或点上方「无线调试配对」...</option>
              </select>
              <button class="btn" onclick="refreshAdbDevices()">🔄 刷新 ADB 设备</button>
              <button class="btn btn-emerald" id="adbScanBtn" onclick="runAdbAlbumScan()">🔍 扫描整机全部相册预览</button>
            </div>

            <div id="adbLiveProgBox" class="step-box" style="display:none;border-color:var(--emerald);text-align:center;">
              <div style="font-size:12px;color:var(--brand);font-weight:700;">🚀 正在通过 ADB 局域网/USB 高速拉取原片...</div>
              <div id="adbProgPct" style="font-size:30px;font-weight:900;color:var(--emerald);margin:2px 0;">0.0%</div>
              <div style="height:10px;background:#E2E5DD;border-radius:999px;overflow:hidden;margin:6px 0;">
                <div id="adbProgFill" style="height:100%;width:0%;background:#1B6B50;transition:width 0.2s;"></div>
              </div>
              <div id="adbProgMeta" style="font-size:12px;color:#414842;">准备中...</div>
              <div id="adbProgFile" style="font-size:11.5px;color:var(--muted);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"></div>
              <button class="btn btn-sm btn-rose" style="margin-top:8px;" onclick="cancelAdbPull()">⏹️ 暂停 / 取消拉取</button>
            </div>
          </div>

          <!-- Card A: USB MTP Direct Plug & Incremental Full Sync -->
          <div class="card">
            <h2 class="card-title">🔌 USB 数据线普通 MTP 直连（无需开开发者选项）</h2>
            <div class="card-sub">
              插上数据线并在手机下拉通知栏选<strong>「传输文件 / MTP」</strong>，电脑可直接读取手机存储并保留子文件夹分组。
            </div>
            <div class="input-row" style="margin-bottom:10px;">
              <select id="usbDeviceSelect" class="select">
                <option value="">点击右侧「检测设备」扫描已插入的 vivo / 小米 / 华为 / iPhone / U盘...</option>
              </select>
              <button class="btn" id="usbScanBtn" onclick="scanUsbDevices()">🔄 检测设备</button>
              <button class="btn btn-brand" id="usbSyncBtn" onclick="syncUsbDevice()">⚡ 确认增量拉取并归档</button>
            </div>
            <div style="font-size:12px;color:var(--muted);">
              💡 若喜欢无线上传，可切到第 3 页扫码打开<strong>全新升级的手机端 v2.5</strong>（已支持<strong>系统文件管理一键全选、缩略图预览剔除、确认上传按键与实时百分比进度条</strong>）。
            </div>
          </div>

          <!-- Card B: Local Folder / Full Backup Lossless Archive -->
          <div class="card">
            <h2 class="card-title" id="t_arch_title">📥 本机文件夹 / 移动硬盘全量归档（先预扫描预览，再确认写入）</h2>
            <div class="card-sub" id="t_arch_sub">100% 字节级原文件保存（HEIC / RAW / JPG / MOV / 4K MP4） · 自动配对实况双文件 · SHA-256 防重</div>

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
              <label class="label">主库年份目录规范（同时 0 额外空间生成 Albums / Categories / Events 硬链接视图）</label>
              <select id="layoutSelect" class="select" style="width:100%;">
                <option value="year-month">YYYY / YYYY-MM（推荐：如 2026/2026-12/IMG_20261212.jpg）</option>
                <option value="year">YYYY（按年份单层归档）</option>
              </select>
            </div>

            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;">
              <button class="btn btn-brand" id="scanBtn" onclick="runScan()">🔍 第 1 步：预扫描并预览清单</button>
              <button class="btn btn-emerald" id="execBtn" onclick="runExecute()">🚀 第 2 步：确认无损归档</button>
              <button class="btn" onclick="window.open('/mobile','_blank')" title="在电脑浏览器直接打开带缩略图预览和实时百分比进度条的拖拽/文件夹上传器">📤 网页选文件夹带进度上传</button>
              <button class="btn btn-purple" onclick="runDemoSeed()">🧪 生成演示样图</button>
            </div>
          </div>
        </div>

        <!-- Right Column: Pre-Scan File Preview & Report -->
        <div>
          <div class="card">
            <h2 class="card-title" id="t_rep_title">📋 预扫描文件预览与归档确认报告</h2>
            <div class="card-sub">先核对待归档文件清单、相册分组与重复跳过情况，确认无误后再写入硬盘</div>
            <div id="reportBox">
              <div style="padding:26px 14px;text-align:center;color:var(--muted);border:1px dashed var(--border);border-radius:12px;font-size:13px;">
                点击左侧「🔍 第 1 步：预扫描并预览清单」查看待入库照片明细，或点击「📤 网页选文件夹带进度上传」体验可视化预览与实时百分比进度
              </div>
            </div>
          </div>

          <div class="card">
            <h2 class="card-title">🗂️ 电脑硬盘上的 4 重无损目录结构（0 额外冗余空间）</h2>
            <div class="card-sub" style="margin-bottom:8px;">利用 Windows NTFS 硬链接技术，同一份原图只占 1 份硬盘容量，同时可在资源管理器直接按 4 种维度打开：</div>
            <div style="font-size:12.4px;color:#414842;line-height:1.75;background:var(--panel-2);padding:12px 14px;border-radius:12px;border:1px solid var(--border);">
              <div>1️⃣ <span class="code-inline">YYYY/YYYY-MM/</span> —— 按真实拍摄年月存放 100% 原始文件与实况 <span class="code-inline">.MOV</span></div>
              <div>2️⃣ <span class="code-inline">Albums/&lt;手机相册名&gt;/</span> —— 完整保留手机原有相册分组（如 <span class="code-inline">相机胶卷</span>、<span class="code-inline">微信相册</span>）</div>
              <div>3️⃣ <span class="code-inline">Categories/&lt;AI智能分类&gt;/</span> —— 自动分入实况动态、旅行足迹、证件票据、4K 视频、待筛截图</div>
              <div>4️⃣ <span class="code-inline">Events/&lt;时空旅行事件&gt;/</span> —— 基于 GPS 经纬度与节假日自动成册（如 <span class="code-inline">2025-10 东京足迹</span>）</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- PANE 2: AI SMART GALLERY, MULTI-SELECT & ACTIONABLE SEARCH -->
    <section id="pane-gallery" class="pane">
      <div class="card">
        <div class="search-box">
          <div class="input-row">
            <input
              id="aiSearchInput"
              class="input"
              style="font-size:14px;background:#FFFFFF;"
              placeholder="🧠 自然语言智能查询（支持多词组合与 -排除，如：vivo / 2026 -截图 / 2025 东京 实况 / 证件）"
              onkeydown="if(event.key==='Enter')loadGallery()"
            />
            <button class="btn btn-brand" onclick="loadGallery()">🔍 智能查询</button>
            <button class="btn" id="cleanModeBtn" onclick="toggleCleanMode()">✨ 精选纯净模式: 关</button>
            <button class="btn btn-purple" onclick="saveCurrentAsSmartAlbum()">➕ 存为智能相册</button>
          </div>
          <div class="pill-row" style="margin-top:9px;align-items:center;">
            <span style="font-size:11.5px;color:var(--muted);">⚡ 一键试搜：</span>
            <button class="pill" onclick="quickQuery('')">全部原片</button>
            <button class="pill" onclick="quickQuery('单反')">📷 Canon 单反原片</button>
            <button class="pill" onclick="quickQuery('川西')">🏔️ 川西足迹</button>
            <button class="pill" onclick="quickQuery('海岛')">🏝️ 海岛度假</button>
            <button class="pill" onclick="quickQuery('福建')">🌊 福建厦门/东山岛</button>
            <button class="pill" onclick="quickQuery('贵州')">🏞️ 贵州山水</button>
            <button class="pill" onclick="quickQuery('泰国')">🐘 泰国曼谷/普吉</button>
            <button class="pill" onclick="quickQuery('精选 -截图')">⭐ 精选 (排除截图)</button>
            <button class="pill" onclick="quickQuery('证件')">🪪 证件票据</button>
          </div>
        </div>

        <div id="smartAlbumRow" class="facet-row" style="display:none;">
          <div class="facet-lbl">⭐ 智能相册</div>
          <div id="smartAlbumPills" class="pill-row"></div>
        </div>
        <div id="eventFacetRow" class="facet-row" style="display:none;">
          <div class="facet-lbl">✈️ 旅行行程</div>
          <div id="eventPills" class="pill-row"></div>
        </div>
        <div id="cityFacetRow" class="facet-row" style="display:none;">
          <div class="facet-lbl">📍 足迹地标</div>
          <div id="cityPills" class="pill-row"></div>
        </div>
        <div id="gearFacetRow" class="facet-row" style="display:none;">
          <div class="facet-lbl">📷 拍摄器材</div>
          <div id="gearPills" class="pill-row"></div>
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

        <!-- Actionable Curation & Batch Multi-Select Toolbar -->
        <div class="toolbar-strip">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:12.8px;color:#414842;">
            <span>当前命中 <strong id="matchedCountLabel" style="color:var(--brand);font-size:15px;">0</strong> 组</span>
            <button class="btn btn-sm" id="selectModeBtn" onclick="toggleSelectMode()">☑️ 批量勾选管理</button>
            <span id="batchSelectControls" style="display:none;gap:6px;align-items:center;">
              <button class="btn btn-sm" onclick="selectAllVisible(true)">全选当前</button>
              <button class="btn btn-sm" onclick="selectAllVisible(false)">取消全选</button>
              <strong id="selectedCountBadge" style="color:var(--emerald);margin:0 4px;">已选 0 项</strong>
              <button class="btn btn-sm btn-rose" onclick="quarantineSelected()">🧹 隔离所选</button>
              <button class="btn btn-sm" onclick="exportSelected()">📦 导出所选</button>
              <button class="btn btn-sm btn-rose" onclick="deleteSelectedPermanently()">🗑️ 彻底删除所选</button>
            </span>
            <span id="vaultStatSub" style="color:var(--muted);"></span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button class="btn btn-sm btn-rose" id="autoQuarantineBtn" onclick="quarantineAutoClutter()">🧹 一键安全隔离杂图与连拍副片</button>
            <button class="btn btn-sm btn-emerald" id="restoreAllBtn" style="display:none;" onclick="restoreQuarantined(null)">♻️ 一键恢复隔离区全部照片</button>
            <button class="btn btn-sm" onclick="exportCurrentMatched()">📦 导出当前全部结果</button>
            <button class="btn btn-sm btn-purple" onclick="openDeepAiModal()">🧠 AI 深度识图 / OCR</button>
          </div>
        </div>

        <div id="galleryGrid" class="gallery-grid"></div>
      </div>
    </section>

    <!-- PANE 3: NATIVE ANDROID APK, LAN WEB UPLOAD & IPHONE SHORTCUTS -->
    <section id="pane-mobile" class="pane">
      <!-- Solution 1 Hero Card: Dedicated Native Android APK -->
      <div class="card" style="border-color:#C7E2D2;background:#F2F8F4;">
        <div class="grid-2" style="align-items:center;">
          <div>
            <span style="display:inline-block;font-size:11.5px;font-weight:800;color:#165640;background:#D8EFE5;padding:3px 10px;border-radius:999px;margin-bottom:8px;">
              🔥 方案 1（强烈推荐 · 完全对标百度云 / Immich 原生体验）
            </span>
            <h2 class="card-title" style="font-size:19px;">🤖 LivePair 原生安卓客户端 (<span class="code-inline">LivePair.apk</span>)</h2>
            <div class="card-sub" style="color:#414842;font-size:13px;">
              专为解决安卓浏览器 <strong>100 张选图上限</strong> 打造！纯原生 <span class="code-inline">MediaStore</span> 媒体库直读，体积仅约 <strong>60 KB</strong>、0 广告、100% 纯家庭局域网直传：
            </div>
            <div class="step-box" style="margin-bottom:10px;">
              ✅ <strong>0.2 秒列出整机所有相册</strong>：自动识别相机、微信、截图、自定义相册及真实张数，<strong>几万张原图+4K视频一键全选，彻底无 100 张限制</strong>！<br/>
              ✅ <strong>自动搜电脑 + 相册缩略图预览微调</strong>：打开 App 自动连上这台电脑（<span class="code-inline">192.168.3.22:4570</span>），支持点开任意相册看缩略图剔除单张，弹窗确认才开传！<br/>
              ✅ <strong>前台通知栏防杀后台 + 实时百分比</strong>：开启安卓 <span class="code-inline">ForegroundService</span> 通知栏实时进度条与 <span class="code-inline">MB/s</span> 网速，vivo 锁屏息屏也不会断连！
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
              <a id="apkDirectLink" href="/download/LivePair.apk" class="btn btn-emerald">⬇️ 直接下载 LivePair.apk</a>
              <span id="apkStatusLabel" style="font-size:12px;color:var(--muted);">手机扫码右侧二维码即可秒下安装</span>
            </div>
          </div>
          <div style="text-align:center;">
            <div style="font-size:12.5px;font-weight:700;color:#165640;margin-bottom:6px;">📲 用 vivo 浏览器 / 相机扫一扫直接下载 APK</div>
            <div id="apkQrBox" class="qr-wrap" style="margin:4px auto 8px;"></div>
            <div id="apkUrlText" style="font-family:Consolas,monospace;font-size:12.5px;color:#1B6B50;"></div>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card" style="text-align:center;">
          <h2 class="card-title" style="justify-content:center;">🌐 免装 App 手机网页版（适合小于 100 张随手快传）</h2>
          <div class="card-sub">扫码打开网页即可选图预览确认 + 实时百分比上传（网页顶部亦可一键下载上方 APK）</div>

          <div id="lanIpPills" class="pill-row" style="justify-content:center;margin-bottom:10px;"></div>
          <div id="qrBox" class="qr-wrap" style="margin:6px auto 12px;"></div>
          <div id="mobileUrlText" style="font-family:Consolas,monospace;font-size:14px;color:var(--brand);margin-bottom:12px;"></div>

          <div class="step-box">
            <div>🔥 <strong>安卓手机（如 vivo X200 Pro）如何一次性全选整个相册？</strong></div>
            <div style="margin-top:4px;">1. 手机打开页面后，点击第 1 个绿色按钮 <strong>「📁 打开系统文件管理（支持右上角一键全选）」</strong>；</div>
            <div>2. 在弹出的系统文件界面进入 <span class="code-inline">手机存储 → DCIM → Camera</span>（或任意相册目录），<strong>长按任意 1 张照片后点右上角「全选」</strong>，即可一次性把几百上千张原图+视频加入待传预览区！</div>
            <div>3. 若从系统图库选图，记得<strong>长按第 1 张开启多选圆圈再滑动连选</strong>（直接单点图片中间会被安卓图库当作单选 1 张）。</div>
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
        若需识别画面具体内容或提取发票/证件图片上的文字以供搜索，可使用<strong>本机 NVIDIA 显卡 Ollama 离线视觉模型（0 费用）</strong>或选填 Gemini API Key：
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
      filterCity: "all",
      filterGear: "all",
      cleanMode: false,
      onlyQuarantined: false,
      selectMode: false,
      selectedIds: {},
      activeLightboxId: "",
      pickerTargetId: ""
    };

    var I18N = {
      zh: {
        tabArchive: "🗂️ 全量导入与 USB 直连",
        tabGallery: "🧠 AI 智能相册与查询",
        tabMobile: "📱 手机无线上传 & 快捷指令",
        archTitle: "📥 本机文件夹 / 移动硬盘全量归档（先预扫描预览，再确认写入）",
        archSub: "100% 字节级原文件保存（HEIC / RAW / JPG / MOV / 4K MP4） · 自动配对实况双文件 · SHA-256 防重",
        scanBtn: "🔍 第 1 步：预扫描并预览清单",
        execBtn: "🚀 第 2 步：确认无损归档"
      },
      en: {
        tabArchive: "🗂️ Full Sync & USB Direct",
        tabGallery: "🧠 AI Smart Gallery & Search",
        tabMobile: "📱 Phone Upload & iOS Shortcuts",
        archTitle: "📥 Lossless Originals & 4K Video Vault (Preview Before Confirming)",
        archSub: "Bit-exact HEIC / RAW / JPG / MOV / 4K MP4 preservation · Atomic Live Photo pairing · SHA-256 dedup",
        scanBtn: "🔍 Step 1: Dry-Run & Preview List",
        execBtn: "🚀 Step 2: Confirm Lossless Archive"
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
      window.__tt = setTimeout(function() { el.style.display = "none"; }, 3400);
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

    async function runVaultReindex() {
      var btn = document.getElementById("reindexBtn");
      btn.disabled = true;
      toast("🗺️ 正在扫描全库原片二进制 EXIF GPS 并重刷 300+ 城市景区与连续行程...");
      try {
        var res = await api("/api/vault/reindex", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ vaultDir: document.getElementById("vaultInput").value })
        });
        toast("🎉 足迹重刷完成！新解锁 GPS 照片 " + res.gpsUnlocked + " 张，覆盖 " + res.citiesCount + " 个城市地标、" + res.tripsCount + " 段行程相册！");
        if (document.getElementById("pane-gallery").classList.contains("active")) {
          loadGallery();
        }
      } catch (e) {
        toast("重刷失败: " + e.message);
      } finally {
        btn.disabled = false;
      }
    }

    async function purgeDemoSamples() {
      if (!window.confirm("确认清除内置的 1x1 像素演示测试样图吗？（你从 vivo 等真机上传的照片与视频将 100% 完整保留）")) return;
      try {
        var res = await api("/api/vault/purge-demos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ vaultDir: document.getElementById("vaultInput").value })
        });
        toast("🧹 已清理 " + res.purgedCount + " 组内置演示样图，当前保留真机照片 " + res.remainingCount + " 组！");
        if (document.getElementById("pane-gallery").classList.contains("active")) {
          loadGallery();
        }
      } catch (e) {
        toast("清理失败: " + e.message);
      }
    }

    async function initApp() {
      var info = await api("/api/info");
      STATE.defaultSrc = info.defaultSrc;
      STATE.defaultVault = info.defaultVault;
      STATE.lanUrls = info.lanUrls || [];
      STATE.selectedLanUrl = STATE.lanUrls[0] || (window.location.origin + "/mobile");
      STATE.disks = info.disks || [];
      STATE.ollama = info.ollama || { available: false, models: [], visionModel: "" };
      STATE.apkReady = Boolean(info.apkReady);
      STATE.apkSizeBytes = Number(info.apkSizeBytes || 0);
      STATE.adbDevices = (info.adb && info.adb.devices) || [];
      STATE.adbScannedAlbums = [];

      document.getElementById("srcInput").value = info.defaultSrc;
      document.getElementById("vaultInput").value = info.defaultVault;
      document.getElementById("mobileVaultLabel").textContent = info.defaultVault;

      renderDiskStrip();
      renderAdbDeviceDropdown();

      var aiPill = document.getElementById("aiEnginePill");
      if (STATE.ollama.visionModel) {
        aiPill.textContent = "🟢 本地离线 AI + NVIDIA Ollama 视觉模型 (" + STATE.ollama.visionModel + ") 已连接";
      } else {
        aiPill.textContent = "⚡ 本地离线 AI (GPS 城市 · 连拍选优 · 杂图筛除 · 语义检索) 已就绪";
      }
    }

    // ==================== SOLUTION 3: WIRELESS / USB ADB FULL-ALBUM SYNC ====================
    function toggleAdbPairBox() {
      var box = document.getElementById("adbPairBox");
      box.style.display = box.style.display === "none" ? "block" : "none";
    }

    function renderAdbDeviceDropdown() {
      var sel = document.getElementById("adbDeviceSelect");
      var list = STATE.adbDevices || [];
      if (!list.length) {
        sel.innerHTML = '<option value="">暂未检测到已连接的 ADB 手机（可点右上角「无线调试 6 位码配对」或开启 USB 调试）</option>';
        return;
      }
      var html = "";
      for (var i = 0; i < list.length; i++) {
        var d = list[i];
        var tag = d.state === "device" ? "🟢 已授权在线" : ("⚠️ " + d.state + " (请在手机点允许调试)");
        html += '<option value="' + esc(d.serial) + '">📱 ' + esc(d.model) + ' [' + esc(d.serial) + '] — ' + tag + '</option>';
      }
      sel.innerHTML = html;
    }

    async function refreshAdbDevices() {
      try {
        var res = await api("/api/adb/devices");
        STATE.adbDevices = res.devices || [];
        renderAdbDeviceDropdown();
        toast(STATE.adbDevices.length ? ("已发现 " + STATE.adbDevices.length + " 台 ADB 安卓设备") : "未发现已连接 ADB 设备，请先配对连接");
      } catch (e) {
        toast("ADB 检测失败: " + e.message);
      }
    }

    async function runAdbPair() {
      var hp = document.getElementById("adbPairHostInput").value.trim();
      var code = document.getElementById("adbPairCodeInput").value.trim();
      try {
        var res = await api("/api/adb/pair", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ hostPort: hp, code: code })
        });
        toast("✅ 无线调试配对成功！请继续点击下方「⚡ 无线连接手机」");
        if (!document.getElementById("adbConnHostInput").value && hp.indexOf(":") > 0) {
          document.getElementById("adbConnHostInput").value = hp.split(":")[0] + ":";
        }
      } catch (e) {
        toast("配对失败: " + e.message);
      }
    }

    async function runAdbConnect() {
      var hp = document.getElementById("adbConnHostInput").value.trim();
      try {
        var res = await api("/api/adb/connect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ hostPort: hp })
        });
        STATE.adbDevices = res.devices || [];
        renderAdbDeviceDropdown();
        document.getElementById("adbPairBox").style.display = "none";
        toast("🟢 无线 ADB 已连接！现在点击「🔍 扫描整机全部相册预览」即可");
      } catch (e) {
        toast("连接失败: " + e.message);
      }
    }

    async function runAdbAlbumScan() {
      var serial = document.getElementById("adbDeviceSelect").value;
      if (!serial) {
        toast("请先配对连接安卓手机，或点击「刷新 ADB 设备」");
        return;
      }
      var btn = document.getElementById("adbScanBtn");
      btn.disabled = true;
      toast("正在通过 ADB 高速扫描手机内全部相册目录...");
      try {
        var vault = document.getElementById("vaultInput").value;
        var res = await api("/api/adb/scan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ serial: serial, vaultDir: vault })
        });
        STATE.adbScannedSerial = serial;
        STATE.adbScannedAlbums = (res.albums || []).map(function(a) {
          return Object.assign({}, a, { checked: a.newCount > 0 });
        });
        STATE.adbScanTotals = res;
        renderAdbScanPreview();
        toast("✅ 整机扫描完成：共发现 " + res.totalFiles + " 个原片，请核对右侧相册清单后确认拉取！");
      } catch (e) {
        toast("ADB 扫描失败: " + e.message);
      } finally {
        btn.disabled = false;
      }
    }

    function toggleAdbAlbumCheck(idx, checked) {
      if (STATE.adbScannedAlbums && STATE.adbScannedAlbums[idx]) {
        STATE.adbScannedAlbums[idx].checked = Boolean(checked);
        renderAdbScanPreview();
      }
    }

    function setAllAdbAlbums(flag) {
      var list = STATE.adbScannedAlbums || [];
      for (var i = 0; i < list.length; i++) {
        list[i].checked = flag && list[i].newCount > 0;
      }
      renderAdbScanPreview();
    }

    function renderAdbScanPreview() {
      var list = STATE.adbScannedAlbums || [];
      var tot = STATE.adbScanTotals || { totalFiles: 0, totalSkipped: 0 };
      var selNewCount = 0;
      var selNewBytes = 0;
      var rows = "";

      for (var i = 0; i < list.length; i++) {
        var a = list[i];
        if (a.checked) {
          selNewCount += a.newCount;
          selNewBytes += a.newBytes;
        }
        rows += '<tr>'
          + '<td><input type="checkbox" ' + (a.checked ? "checked" : "") + ' onchange="toggleAdbAlbumCheck(' + i + ', this.checked)" /></td>'
          + '<td><strong>🗂️ ' + esc(a.album) + '</strong></td>'
          + '<td>照片 ' + a.photoCount + ' · 视频 ' + a.videoCount + '</td>'
          + '<td style="color:' + (a.newCount > 0 ? '#1B6B50;font-weight:700;' : '#6E756E;') + '">🆕 ' + a.newCount + ' 个 (' + fmtBytes(a.newBytes) + ')</td>'
          + '<td style="color:#6E756E;">⏭️ ' + a.skippedCount + '</td>'
          + '</tr>';
      }

      var btnHtml = selNewCount > 0
        ? '<button class="btn btn-emerald" style="width:100%;margin-top:14px;padding:12px;font-size:14px;" onclick="startConfirmedAdbPull()">🚀 已核对相册分组，确认高速无损拉取这 ' + selNewCount + ' 个新文件（' + fmtBytes(selNewBytes) + '）</button>'
        : '<div style="margin-top:12px;padding:10px;border-radius:9px;background:#EEF6F1;color:#165640;font-size:12.5px;text-align:center;">✨ 当前勾选相册没有待传新文件（或已全部存在于电脑库中）。</div>';

      document.getElementById("reportBox").innerHTML =
        '<div>'
        + '<div style="font-size:13.5px;font-weight:800;color:var(--brand);margin-bottom:8px;">📱 ADB 整机相册扫描预览（突破 100 张上限 · 共扫出 ' + tot.totalFiles + ' 个媒体文件，电脑已存自动跳过 ' + tot.totalSkipped + ' 个）</div>'
        + '<div style="display:flex;gap:8px;margin-bottom:8px;">'
        + '<button class="btn btn-sm" onclick="setAllAdbAlbums(true)">☑️ 全选有新片的相册</button>'
        + '<button class="btn btn-sm" onclick="setAllAdbAlbums(false)">取消全选</button>'
        + '</div>'
        + '<div class="preview-table-wrap" style="max-height:310px;"><table class="preview-table">'
        + '<thead><tr><th>同步</th><th>手机相册名</th><th>总构成</th><th>待拉取新片</th><th>已存跳过</th></tr></thead>'
        + '<tbody>' + (rows || '<tr><td colspan="5">未发现媒体文件</td></tr>') + '</tbody></table></div>'
        + btnHtml
        + '</div>';
    }

    async function startConfirmedAdbPull() {
      var selected = [];
      var selCount = 0;
      var selBytes = 0;
      var list = STATE.adbScannedAlbums || [];
      for (var i = 0; i < list.length; i++) {
        if (list[i].checked && list[i].newCount > 0) {
          selected.push(list[i].album);
          selCount += list[i].newCount;
          selBytes += list[i].newBytes;
        }
      }
      if (!selected.length) return;
      var vault = document.getElementById("vaultInput").value;
      if (!window.confirm("确认从安卓手机拉取所选 " + selected.length + " 个相册（共 " + selCount + " 个新文件，" + fmtBytes(selBytes) + "）并无损归档至：\n" + vault + " ？")) {
        return;
      }
      try {
        await api("/api/adb/sync-start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            serial: STATE.adbScannedSerial,
            selectedAlbums: selected,
            vaultDir: vault,
            folderLayout: document.getElementById("layoutSelect").value
          })
        });
        document.getElementById("adbLiveProgBox").style.display = "block";
        pollAdbPullProgress();
      } catch (e) {
        toast("启动拉取失败: " + e.message);
      }
    }

    async function pollAdbPullProgress() {
      clearTimeout(window.__adbPollTimer);
      try {
        var res = await api("/api/adb/sync-status");
        var j = res.job || {};
        document.getElementById("adbProgPct").textContent = Number(j.percent || 0).toFixed(1) + "%";
        document.getElementById("adbProgFill").style.width = Number(j.percent || 0).toFixed(1) + "%";
        document.getElementById("adbProgMeta").textContent =
          "已完成 " + j.doneFiles + " / " + j.totalFiles + " 个 (" + fmtBytes(j.doneBytes) + " / " + fmtBytes(j.totalBytes) + ") · " + (j.speedMBps || 0) + " MB/s";
        document.getElementById("adbProgFile").textContent =
          j.status === "archiving" ? "🧠 正在写入归档库与硬链接相册..." : ("当前文件: " + (j.currentFile || ""));

        if (j.running) {
          window.__adbPollTimer = setTimeout(pollAdbPullProgress, 450);
        } else {
          if (j.status === "done") {
            toast("🎉 ADB 整机相册同步 100% 完成！新增入库 " + j.archivedCount + " 组原片");
            document.getElementById("adbProgFile").textContent = "✅ 全部同步完成！可切换至第 2 页「AI 智能相册」浏览。";
          } else if (j.status === "cancelled") {
            toast("⏸️ 已暂停拉取，前 " + j.doneFiles + " 个文件已安全归档");
          } else if (j.status === "error") {
            toast("❌ 拉取中断: " + j.error);
          }
        }
      } catch (e) {
        window.__adbPollTimer = setTimeout(pollAdbPullProgress, 1000);
      }
    }

    async function cancelAdbPull() {
      await api("/api/adb/sync-cancel", { method: "POST" });
      toast("正在安全暂停并归档已拉取文件...");
    }

    async function scanUsbDevices() {
      var btn = document.getElementById("usbScanBtn");
      btn.disabled = true;
      try {
        var res = await api("/api/usb/devices");
        STATE.usbDevices = res.devices || [];
        var sel = document.getElementById("usbDeviceSelect");
        if (!STATE.usbDevices.length) {
          sel.innerHTML = '<option value="">未检测到已插入的 USB 手机或移动盘（插线后请在手机下拉通知栏选「传输文件/MTP」）</option>';
          toast("当前未检测到 USB 手机（请确认数据线连接且手机端切到了「传输文件/MTP」）");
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
      var vault = document.getElementById("vaultInput").value;
      if (!window.confirm("即将从设备「" + dev.name + "」增量拉取全部新照片与视频，并无损归档至：\n" + vault + "\n（已备份过的文件会自动跳过，不会改动手机端原文件）\n\n确认开始同步吗？")) {
        return;
      }
      var btn = document.getElementById("usbSyncBtn");
      btn.disabled = true;
      toast("正在从 " + dev.name + " 增量拉取全部新照片与视频...");
      try {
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
          renderSummaryHtml(ar.summary, "🔌 USB 设备「" + dev.name + "」全量/增量同步完成！新增归档 " + ar.archivedCount + " 组，库内共 " + ar.totalVaultItems + " 组", null, 0)
          + '<button class="btn btn-brand" style="width:100%;margin-top:12px;" onclick="switchPane(\'gallery\')">🧠 打开 AI 智能相册查看归档结果 →</button>';
        toast("🎉 USB 同步完成！新增 " + ar.archivedCount + " 组原片");
      } catch (e) {
        toast("USB 同步出错: " + e.message);
      } finally {
        btn.disabled = false;
      }
    }

    function renderSummaryHtml(sum, modeLabel, previewItems, totalPlanned) {
      var years = Object.keys(sum.byYear || {}).sort().reverse();
      var yBadges = years.map(function(y) {
        return '<span class="pill active" style="cursor:default;">📅 ' + esc(y) + ' 年: ' + sum.byYear[y] + ' 组</span>';
      }).join(" ");

      var albums = Object.keys(sum.byAlbum || {});
      var aBadges = albums.map(function(a) {
        return '<span class="pill" style="cursor:default;color:#414842;border-color:#CBD0C4;">🗂️ ' + esc(a) + ': ' + sum.byAlbum[a] + ' 组</span>';
      }).join(" ");

      var tableHtml = "";
      if (Array.isArray(previewItems) && previewItems.length) {
        var rows = "";
        for (var i = 0; i < previewItems.length; i++) {
          var p = previewItems[i];
          var stBadge = p.status === "ready"
            ? '<span style="color:#34d399;font-weight:700;">🆕 待入库</span>'
            : '<span style="color:#94a3b8;">⏭️ 已存跳过</span>';
          var fName = esc(p.fileName || "") + (p.companionName ? ' <span style="color:#fbbf24;">+ ' + esc(p.companionName) + '</span>' : '');
          rows += '<tr>'
            + '<td>' + stBadge + '</td>'
            + '<td>' + fName + '</td>'
            + '<td>' + esc(p.album || "-") + '</td>'
            + '<td>' + esc((p.displayTime || "").slice(0, 16)) + '</td>'
            + '<td>' + fmtBytes(p.totalBytes) + '</td>'
            + '</tr>';
        }
        tableHtml = '<div style="margin-top:12px;">'
          + '<div class="label">🔍 待处理文件预览清单（显示前 ' + previewItems.length + ' / 共 ' + (totalPlanned || previewItems.length) + ' 组）：</div>'
          + '<div class="preview-table-wrap"><table class="preview-table">'
          + '<thead><tr><th>状态</th><th>文件名</th><th>识别相册</th><th>真实拍摄时间</th><th>大小</th></tr></thead>'
          + '<tbody>' + rows + '</tbody></table></div></div>';
      }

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
        + (aBadges ? '<div style="margin-top:10px;"><div class="label">保留手机原相册分组（同步生成 Albums/ 硬链接）：</div><div class="pill-row">' + aBadges + '</div></div>' : '')
        + tableHtml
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
        var confirmBtnHtml = res.summary.readyUnits > 0
          ? '<button class="btn btn-emerald" style="width:100%;margin-top:14px;padding:12px;font-size:14px;" onclick="runExecute()">✅ 已核对上方预览清单，确认无损归档这 ' + res.summary.readyUnits + ' 组文件（' + fmtBytes(res.summary.bytesToCopy) + '）</button>'
          : '<div style="margin-top:12px;padding:10px;border-radius:9px;background:#EEF6F1;color:#165640;font-size:12.5px;text-align:center;">✨ 所选目录内的文件已全部存在于归档库中，无需重复写入。</div>';

        document.getElementById("reportBox").innerHTML =
          renderSummaryHtml(
            res.summary,
            "📋 预扫描完成（未写入硬盘）：共发现 " + res.summary.scannedFiles + " 个媒体文件，待新增归档 " + res.summary.readyUnits + " 组",
            res.previewItems,
            res.totalPlanned
          ) + confirmBtnHtml;
        toast("预扫描完成，请核对右侧预览清单后确认归档");
      } catch (e) {
        toast("扫描失败: " + e.message);
      } finally {
        btn.disabled = false;
      }
    }

    async function runExecute() {
      var src = document.getElementById("srcInput").value;
      var vault = document.getElementById("vaultInput").value;
      if (!window.confirm("确认将源目录：\n" + src + "\n无损复制归档至：\n" + vault + "\n（源目录原文件保留不动，重复文件自动跳过）？")) {
        return;
      }
      var btn = document.getElementById("execBtn");
      btn.disabled = true;
      try {
        var res = await api("/api/archive", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sourceDir: src,
            vaultDir: vault,
            folderLayout: document.getElementById("layoutSelect").value
          })
        });
        document.getElementById("mobileVaultLabel").textContent = vault;
        document.getElementById("reportBox").innerHTML =
          renderSummaryHtml(res.summary, "🎉 全量无损归档完成！本次写入 " + res.archivedCount + " 组，库内有效原片共 " + res.totalVaultItems + " 组", null, 0)
          + '<button class="btn btn-brand" style="width:100%;margin-top:12px;" onclick="switchPane(\'gallery\')">🧠 立即进入 AI 智能相册筛选与搜索 →</button>';
        toast("🎉 已无损归档 " + res.archivedCount + " 组原片！");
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
            "🧪 已生成 11 文件跨生态样本并归档（随时可点顶部「🧹 一键清理内置测试样图」移除）",
            null,
            0
          )
          + '<button class="btn btn-brand" style="width:100%;margin-top:12px;" onclick="switchPane(\'gallery\')">🧠 打开 AI 智能相册体验 →</button>';
        toast("🧪 演示样图已生成！");
      } catch (e) {
        toast(e.message);
      }
    }

    // ==================== PANE 2: AI GALLERY & MULTI-SELECT ====================
    function toggleSelectMode() {
      STATE.selectMode = !STATE.selectMode;
      STATE.selectedIds = {};
      var btn = document.getElementById("selectModeBtn");
      btn.textContent = STATE.selectMode ? "✅ 退出批量勾选" : "☑️ 批量勾选管理";
      btn.classList.toggle("btn-emerald", STATE.selectMode);
      document.getElementById("batchSelectControls").style.display = STATE.selectMode ? "inline-flex" : "none";
      updateSelectedBadge();
      renderGalleryGrid();
    }

    function updateSelectedBadge() {
      var cnt = Object.keys(STATE.selectedIds).length;
      document.getElementById("selectedCountBadge").textContent = "已选 " + cnt + " 项";
    }

    function selectAllVisible(flag) {
      if (!flag) {
        STATE.selectedIds = {};
      } else {
        for (var i = 0; i < STATE.items.length; i++) {
          STATE.selectedIds[STATE.items[i].id] = true;
        }
      }
      updateSelectedBadge();
      renderGalleryGrid();
    }

    function onCardClick(id) {
      if (STATE.selectMode) {
        if (STATE.selectedIds[id]) delete STATE.selectedIds[id];
        else STATE.selectedIds[id] = true;
        updateSelectedBadge();
        renderGalleryGrid();
      } else {
        openLightbox(id);
      }
    }

    async function quarantineSelected() {
      var ids = Object.keys(STATE.selectedIds);
      if (!ids.length) { toast("请先点击卡片勾选至少 1 张照片"); return; }
      var res = await api("/api/curation/quarantine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vaultDir: document.getElementById("vaultInput").value, ids: ids })
      });
      STATE.selectedIds = {};
      updateSelectedBadge();
      toast("🧹 已将所选 " + res.quarantinedCount + " 组照片移入隔离区");
      loadGallery();
    }

    async function exportSelected() {
      var ids = Object.keys(STATE.selectedIds);
      if (!ids.length) { toast("请先勾选要导出的照片"); return; }
      var vault = document.getElementById("vaultInput").value;
      var stamp = new Date().toISOString().slice(0, 10);
      var target = window.prompt("将所选 " + ids.length + " 组原画导出到目录：", vault + "\\Exports\\手动勾选_" + stamp);
      if (!target) return;
      var res = await api("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vaultDir: vault, exportDir: target, ids: ids })
      });
      toast("📦 已导出 " + res.exported + " 组原画至: " + res.exportDir);
    }

    async function deleteSelectedPermanently() {
      var ids = Object.keys(STATE.selectedIds);
      if (!ids.length) { toast("请先勾选要删除的照片"); return; }
      if (!window.confirm("⚠️ 确认从当前电脑归档库中彻底删除所选的 " + ids.length + " 组文件吗？（此操作会删除归档库内的副本，无法撤销）")) return;
      var res = await api("/api/curation/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vaultDir: document.getElementById("vaultInput").value, ids: ids })
      });
      STATE.selectedIds = {};
      updateSelectedBadge();
      toast("🗑️ 已彻底移除 " + res.deletedCount + " 组文件");
      loadGallery();
    }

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
      STATE.filterCity = "all";
      STATE.filterGear = "all";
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
        if (kind === "city") STATE.filterCity = val;
        if (kind === "gear") STATE.filterGear = val;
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
        + "&city=" + encodeURIComponent(STATE.filterCity)
        + "&gear=" + encodeURIComponent(STATE.filterGear)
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
        "（有效原片 " + f.totalActive + " 组 · AI 精选 " + f.featuredCount + " 组 · 待筛杂图/连拍副片 " + f.clutterAndBurstCount + " 组）";

      var autoQBtn = document.getElementById("autoQuarantineBtn");
      var restBtn = document.getElementById("restoreAllBtn");
      if (STATE.onlyQuarantined) {
        autoQBtn.style.display = "none";
        restBtn.style.display = f.quarantinedCount > 0 ? "inline-flex" : "none";
      } else {
        restBtn.style.display = "none";
        autoQBtn.style.display = "inline-flex";
        autoQBtn.textContent = "🧹 一键隔离杂图与连拍副片 (" + f.clutterAndBurstCount + ")";
      }

      var saList = f.smartAlbums || [];
      var saRow = document.getElementById("smartAlbumRow");
      if (saList.length) {
        saRow.style.display = "flex";
        var saHtml = "";
        for (var s = 0; s < saList.length; s++) {
          var sa = saList[s];
          saHtml += '<span class="pill" onclick="applySmartAlbum(' + s + ')">⭐ ' + esc(sa.name)
            + ' <small style="opacity:0.7;">(' + esc(sa.query) + ')</small>'
            + ' <span style="margin-left:4px;color:#fda4af;" onclick="event.stopPropagation();deleteSmartAlbum(\'' + esc(sa.id) + '\')">×</span></span>';
        }
        document.getElementById("smartAlbumPills").innerHTML = saHtml;
      } else {
        saRow.style.display = "none";
      }

      var evKeys = Object.keys(f.eventAlbums || {}).sort().reverse();
      var evRow = document.getElementById("eventFacetRow");
      if (evKeys.length) {
        evRow.style.display = "flex";
        var evHtml = '<button class="pill ' + (STATE.filterEvent === "all" ? "active" : "") + '" onclick="setFacet(\'event\',\'all\')">全部行程</button>';
        for (var e = 0; e < evKeys.length; e++) {
          var ek = evKeys[e];
          evHtml += '<button class="pill ' + (STATE.filterEvent === ek ? "active" : "") + '" data-ev="' + esc(ek) + '" onclick="setFacet(\'event\',this.getAttribute(\'data-ev\'))">✈️ ' + esc(ek) + ' (' + f.eventAlbums[ek] + ')</button>';
        }
        document.getElementById("eventPills").innerHTML = evHtml;
      } else {
        evRow.style.display = "none";
      }

      var cityMap = f.cities || {};
      var cityKeys = Object.keys(cityMap).sort(function(a, b) { return cityMap[b] - cityMap[a]; });
      var cityRow = document.getElementById("cityFacetRow");
      if (cityKeys.length) {
        cityRow.style.display = "flex";
        var cHtml = '<button class="pill ' + (STATE.filterCity === "all" ? "active" : "") + '" onclick="setFacet(\'city\',\'all\')">全部足迹 (' + cityKeys.length + '地)</button>';
        for (var ci = 0; ci < cityKeys.length; ci++) {
          var cname = cityKeys[ci];
          cHtml += '<button class="pill ' + (STATE.filterCity === cname ? "active" : "") + '" data-city="' + esc(cname) + '" onclick="setFacet(\'city\',this.getAttribute(\'data-city\'))">📍 ' + esc(cname) + ' (' + cityMap[cname] + ')</button>';
        }
        document.getElementById("cityPills").innerHTML = cHtml;
      } else {
        cityRow.style.display = "none";
      }

      var gearMap = f.gears || {};
      var gearKeys = Object.keys(gearMap).sort(function(a, b) { return gearMap[b] - gearMap[a]; });
      var gearRow = document.getElementById("gearFacetRow");
      if (gearKeys.length) {
        gearRow.style.display = "flex";
        var gHtml = '<button class="pill ' + (STATE.filterGear === "all" ? "active" : "") + '" onclick="setFacet(\'gear\',\'all\')">全部器材</button>';
        for (var gi = 0; gi < gearKeys.length; gi++) {
          var gname = gearKeys[gi];
          gHtml += '<button class="pill ' + (STATE.filterGear === gname ? "active" : "") + '" data-gear="' + esc(gname) + '" onclick="setFacet(\'gear\',this.getAttribute(\'data-gear\'))">' + esc(gname) + ' (' + gearMap[gname] + ')</button>';
        }
        document.getElementById("gearPills").innerHTML = gHtml;
      } else {
        gearRow.style.display = "none";
      }

      var albKeys = Object.keys(f.albums || {});
      var albHtml = '<button class="pill ' + (STATE.filterAlbum === "all" ? "active" : "") + '" onclick="setFacet(\'album\',\'all\')">全部相册 (' + f.totalActive + ')</button>';
      for (var a = 0; a < albKeys.length; a++) {
        var ak = albKeys[a];
        albHtml += '<button class="pill ' + (STATE.filterAlbum === ak ? "active" : "") + '" data-alb="' + esc(ak) + '" onclick="setFacet(\'album\',this.getAttribute(\'data-alb\'))">' + esc(ak) + ' (' + f.albums[ak] + ')</button>';
      }
      document.getElementById("albumPills").innerHTML = albHtml;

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

      var yrKeys = Object.keys(f.years || {}).sort().reverse();
      var yrHtml = '<button class="pill ' + (!STATE.onlyQuarantined && STATE.filterYear === "all" ? "active" : "") + '" onclick="setFacet(\'year\',\'all\')">全部年份</button>';
      for (var y = 0; y < yrKeys.length; y++) {
        var yk = yrKeys[y];
        yrHtml += '<button class="pill ' + (!STATE.onlyQuarantined && STATE.filterYear === yk ? "active" : "") + '" onclick="setFacet(\'year\',\'' + esc(yk) + '\')">' + esc(yk) + ' 年 (' + f.years[yk] + ')</button>';
      }
      yrHtml += '<button class="pill ' + (STATE.onlyQuarantined ? "quar-on" : "") + '" onclick="setFacet(\'quarantined\',\'\')">🗑️ 待清理隔离区 (' + f.quarantinedCount + ')</button>';
      document.getElementById("yearPills").innerHTML = yrHtml;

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
        toast("请先在搜索框输入查询词（例如：vivo 或 精选 -截图）");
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
        grid.innerHTML = '<div style="grid-column:1/-1;padding:38px;text-align:center;color:var(--muted);border:1px dashed var(--border);border-radius:12px;">当前搜索/筛选条件下暂无照片。可清空搜索词或从手机上传新原片。</div>';
        return;
      }

      var vaultParam = encodeURIComponent(document.getElementById("vaultInput").value);
      var html = "";
      for (var m = 0; m < list.length; m++) {
        var item = list[m];
        var isSel = Boolean(STATE.selectedIds[item.id]);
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

        var chkHtml = STATE.selectMode
          ? '<div class="select-chk">' + (isSel ? "✓" : "") + '</div>'
          : '';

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
        if (item.locationCity) miniTags += '<span class="tag-mini" style="color:#1B6B50;font-weight:600;">📍 ' + esc(item.locationCity) + '</span>';
        if (item.album) miniTags += '<span class="tag-mini">🗂️ ' + esc(item.album) + '</span>';
        miniTags += '<span class="tag-mini">' + fmtBytes(item.totalBytes) + '</span>';

        html += '<div class="media-card ' + (isSel ? "selected-card" : "") + '" onmouseenter="startHoverVideo(this)" onmouseleave="stopHoverVideo(this)" onclick="onCardClick(\'' + esc(item.id) + '\')">'
          + '<div class="media-stage">' + badgeLeft + badgeRight + chkHtml + stageInner + '</div>'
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
      if (item.width && item.height) metaParts.push("分辨率: " + item.width + "×" + item.height);
      if (item.locationCity) metaParts.push("地点: 📍 " + item.locationCity);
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

      var apkUrl = baseOrigin + "/download/LivePair.apk";
      document.getElementById("apkUrlText").textContent = apkUrl;
      document.getElementById("apkDirectLink").href = apkUrl;
      if (STATE.apkReady) {
        document.getElementById("apkStatusLabel").textContent =
          "🟢 APK 已就绪 (" + fmtBytes(STATE.apkSizeBytes) + " · Android 8~15 v1+v2+v3 签名)";
      }

      var res = await api("/api/qr?text=" + encodeURIComponent(targetUrl));
      document.getElementById("qrBox").innerHTML = res.svg;

      var apkQrRes = await api("/api/qr?text=" + encodeURIComponent(apkUrl));
      document.getElementById("apkQrBox").innerHTML = apkQrRes.svg;
    }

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
  <title>LivePair v2.5 — 预览确认 · 全选上传 · 实时百分比进度</title>
  <style>
    :root {
      --bg: #F7F8F5;
      --card: #FFFFFF;
      --card-2: #F0F2EC;
      --border: #E2E5DD;
      --text: #191C19;
      --muted: #6E756E;
      --brand: #1B6B50;
      --emerald: #1B6B50;
      --gold: #B4690E;
      --rose: #B83A2D;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 12px 12px 105px;
      background: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
    }
    .wrap {
      max-width: 620px;
      margin: 0 auto;
    }
    .top-tabs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      background: var(--card);
      padding: 5px;
      border-radius: 13px;
      border: 1px solid var(--border);
      margin-bottom: 12px;
    }
    .m-tab {
      border: none;
      background: transparent;
      color: var(--muted);
      font-weight: 700;
      font-size: 13.5px;
      padding: 9px 10px;
      border-radius: 9px;
      cursor: pointer;
    }
    .m-tab.active {
      background: var(--card-2);
      color: var(--text);
    }
    .panel {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 16px;
      margin-bottom: 12px;
    }
    .badge-top {
      display: inline-block;
      font-size: 11px;
      font-weight: 700;
      color: #165640;
      background: #D8EFE5;
      padding: 3px 10px;
      border-radius: 999px;
      margin-bottom: 6px;
    }
    .pick-btn {
      display: flex;
      align-items: center;
      gap: 11px;
      width: 100%;
      text-align: left;
      border: 1px solid transparent;
      color: #fff;
      padding: 13px 15px;
      border-radius: 15px;
      margin-top: 10px;
      cursor: pointer;
    }
    .pick-btn-icon { font-size: 23px; flex-shrink: 0; }
    .pick-btn-title { font-weight: 800; font-size: 14.5px; display: block; }
    .pick-btn-sub { font-size: 11.5px; opacity: 0.9; display: block; margin-top: 2px; line-height: 1.35; }
    .bg-emerald { background: #1B6B50; }
    .bg-blue { background: #3D5A4C; }
    .bg-purple { background: #7A543E; }
    .album-box {
      margin-top: 12px;
      background: var(--card-2);
      border: 1px solid var(--border);
      border-radius: 13px;
      padding: 11px 13px;
    }
    .album-input {
      width: 100%;
      background: #FFFFFF;
      border: 1px solid #CBD0C4;
      color: var(--text);
      padding: 9px 11px;
      border-radius: 10px;
      font-size: 13.5px;
      margin-top: 6px;
      outline: none;
    }
    .chip-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 7px;
    }
    .chip {
      border: 1px solid var(--border);
      background: #FFFFFF;
      color: #414842;
      font-size: 11.5px;
      padding: 4px 10px;
      border-radius: 999px;
      cursor: pointer;
    }
    .chip.active {
      border-color: transparent;
      background: #D8EFE5;
      color: #0A3928;
      font-weight: 700;
    }
    /* Staging Preview Grid */
    .preview-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin-top: 10px;
    }
    @media (min-width: 500px) {
      .preview-grid { grid-template-columns: repeat(4, 1fr); }
    }
    .q-card {
      position: relative;
      background: #FFFFFF;
      border: 1.5px solid var(--border);
      border-radius: 11px;
      overflow: hidden;
    }
    .q-card.checked { border-color: var(--emerald); }
    .q-card.exists { opacity: 0.62; }
    .q-thumb {
      position: relative;
      width: 100%;
      aspect-ratio: 1 / 1;
      background: #EAECE6;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      cursor: pointer;
    }
    .q-thumb img, .q-thumb video {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .q-chk {
      position: absolute;
      top: 5px;
      left: 5px;
      z-index: 4;
      width: 24px;
      height: 24px;
      border-radius: 6px;
      background: rgba(15, 23, 42, 0.86);
      border: 1.5px solid #cbd5e1;
      color: #fff;
      font-weight: 900;
      font-size: 13px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
    .q-card.checked .q-chk {
      background: var(--emerald);
      border-color: var(--emerald);
    }
    .q-del {
      position: absolute;
      top: 5px;
      right: 5px;
      z-index: 4;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: rgba(15, 23, 42, 0.85);
      border: 1px solid rgba(244, 63, 94, 0.6);
      color: #fda4af;
      font-size: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
    .q-tag-bottom {
      position: absolute;
      bottom: 4px;
      left: 4px;
      right: 4px;
      z-index: 3;
      display: flex;
      justify-content: space-between;
      font-size: 10px;
      font-weight: 700;
      background: rgba(3, 7, 18, 0.76);
      padding: 2px 5px;
      border-radius: 5px;
      color: #e2e8f0;
    }
    .q-name {
      font-size: 10.5px;
      padding: 4px 6px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      color: #414842;
    }
    /* Real-time Progress Panel */
    .prog-hero {
      font-size: 36px;
      font-weight: 900;
      color: var(--emerald);
      font-variant-numeric: tabular-nums;
      line-height: 1.1;
    }
    .bar-track {
      height: 13px;
      background: #E2E5DD;
      border-radius: 999px;
      overflow: hidden;
      margin: 10px 0 6px;
    }
    .bar-fill {
      height: 100%;
      width: 0%;
      background: #1B6B50;
      transition: width 0.08s linear;
    }
    .bar-track-sm {
      height: 6px;
      background: #E2E5DD;
      border-radius: 999px;
      overflow: hidden;
      margin: 6px 0;
    }
    .bar-fill-sm {
      height: 100%;
      width: 0%;
      background: var(--gold);
      transition: width 0.08s linear;
    }
    /* Sticky Bottom Confirm Bar */
    .sticky-confirm {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 40;
      background: rgba(255, 255, 255, 0.96);
      backdrop-filter: blur(12px);
      border-top: 1px solid var(--border);
      padding: 10px 14px calc(10px + env(safe-area-inset-bottom, 0px));
      display: none;
    }
    .sticky-inner {
      max-width: 620px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .confirm-btn {
      border: none;
      background: #1B6B50;
      color: #fff;
      font-weight: 800;
      font-size: 14.5px;
      padding: 12px 18px;
      border-radius: 999px;
      cursor: pointer;
      white-space: nowrap;
      box-shadow: 0 4px 14px rgba(27, 107, 80, 0.25);
    }
    .confirm-btn:disabled {
      opacity: 0.45;
      box-shadow: none;
      cursor: not-allowed;
    }
    .sm-btn {
      border: 1px solid var(--border);
      background: var(--card-2);
      color: var(--text);
      font-size: 12px;
      font-weight: 600;
      padding: 6px 10px;
      border-radius: 8px;
      cursor: pointer;
    }
    /* Fullscreen Preview Lightbox */
    .m-modal {
      position: fixed;
      inset: 0;
      z-index: 80;
      background: rgba(0, 0, 0, 0.9);
      display: none;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .m-modal.open { display: flex; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="top-tabs">
      <button class="m-tab active" id="mTabUpload" onclick="switchMobileTab('upload')">📤 选图预览与上传</button>
      <button class="m-tab" id="mTabVault" onclick="switchMobileTab('vault')">🖼️ 查看电脑已存相册</button>
    </div>

    <!-- TAB 1: STAGED UPLOAD WITH PREVIEW, CONFIRM & REAL-TIME PERCENTAGE -->
    <div id="mPaneUpload">
      <!-- Native Android APK One-Tap Download Banner (Solves 100-photo browser limit!) -->
      <div id="apkBannerCard" class="panel" style="border-color:#C7E2D2;background:#EEF6F1;padding:13px 14px;">
        <div style="font-size:13.5px;font-weight:800;color:#165640;">🤖 要一次性同步几百/几千张照片？（突破浏览器 100 张上限）</div>
        <div style="font-size:11.8px;color:#414842;margin:4px 0 9px;line-height:1.45;">
          安卓浏览器受系统限制单次最多选 100 张。点击下方安装专属 <strong>LivePair 原生安卓客户端（仅 ~60KB · 无广告）</strong>，像百度云/Immich 一样 0.2 秒自动列出整机全部相册并支持后台锁屏百分比同步：
        </div>
        <a href="/download/LivePair.apk" style="display:block;text-align:center;text-decoration:none;background:#1B6B50;color:#FFFFFF;font-weight:800;font-size:14px;padding:10px;border-radius:999px;">
          ⬇️ 一键下载安装 LivePair.apk 原生客户端
        </a>
      </div>

      <div class="panel">
        <span class="badge-top">先预览核对 · 点确认才上传 · 100% 无损原片 · 已存秒跳过</span>
        <h2 style="margin:2px 0 4px;font-size:18px;">📲 选择手机照片 / 视频加入待传清单</h2>
        <div id="targetVaultBanner" style="font-size:11.8px;color:var(--muted);">正在连接电脑归档库...</div>

        <!-- Mode 1: Android System File Manager (has Select All!) -->
        <label class="pick-btn bg-emerald">
          <span class="pick-btn-icon">📁</span>
          <span>
            <span class="pick-btn-title">方式 1（安卓整相册全选推荐）：打开系统文件管理</span>
            <span class="pick-btn-sub">进入 DCIM → Camera（或微信/截图目录），长按 1 张后点右上角「全选」即可一次性选中整本相册！</span>
          </span>
          <input type="file" id="allDocInput" multiple style="display:none;" onchange="enqueuePickedFiles(event)" />
        </label>

        <!-- Mode 2: Gallery Multi-Select -->
        <label class="pick-btn bg-blue">
          <span class="pick-btn-icon">🖼️</span>
          <span>
            <span class="pick-btn-title">方式 2：从手机相册多选原图 / 4K 视频</span>
            <span class="pick-btn-sub">提示：打开相册后请「长按第1张」或「点角落小圆圈」开启多选再滑动（直接点图片中间只会选1张），可分多次累加！</span>
          </span>
          <input type="file" id="galleryMultiInput" multiple accept="image/*,video/*,.heic,.heif,.mov,.mp4,.dng" style="display:none;" onchange="enqueuePickedFiles(event)" />
        </label>

        <!-- Mode 3: Whole Folder (Desktop Browser / Chromium webkitdirectory) -->
        <label class="pick-btn bg-purple" onclick="tryNativeDirPicker(event)">
          <span class="pick-btn-icon">📂</span>
          <span>
            <span class="pick-btn-title">方式 3：直接选择整个文件夹（自动扫全部子相册）</span>
            <span class="pick-btn-sub">支持电脑浏览器或支持目录授权的浏览器，一键递归导入整个目录并保留子相册名</span>
          </span>
          <input type="file" id="webkitDirInput" webkitdirectory directory multiple style="display:none;" onchange="enqueuePickedFiles(event)" />
        </label>

        <!-- Target Album Assignment -->
        <div class="album-box">
          <div style="font-size:12px;font-weight:700;color:#414842;">🗂️ 本批归入相册分组（检测到子目录时自动带出，也可手动指定）：</div>
          <input id="albumNameInput" class="album-input" placeholder="留空则默认归入「相机胶卷」（或自动按文件夹名分组）" />
          <div class="chip-row">
            <span class="chip" onclick="setAlbumInput('相机胶卷')">相机胶卷</span>
            <span class="chip" onclick="setAlbumInput('家庭日常')">家庭日常</span>
            <span class="chip" onclick="setAlbumInput('旅行足迹')">旅行足迹</span>
            <span class="chip" onclick="setAlbumInput('微信相册')">微信相册</span>
            <span class="chip" onclick="setAlbumInput('家庭证件')">家庭证件</span>
          </div>
        </div>
      </div>

      <!-- LIVE PROGRESS DASHBOARD (Shown during active upload) -->
      <div id="progressPanel" class="panel" style="display:none;text-align:center;border-color:var(--brand);">
        <div style="font-size:12.5px;color:var(--brand);font-weight:700;margin-bottom:4px;">🚀 正在高速无损写入电脑硬盘...</div>
        <div id="progPctText" class="prog-hero">0.0%</div>
        <div class="bar-track"><div id="progMainFill" class="bar-fill"></div></div>
        <div id="progBytesLine" style="font-size:12.5px;color:#414842;font-weight:600;">0 MB / 0 MB · 计算速度中...</div>

        <div style="margin-top:10px;background:var(--card-2);padding:9px 11px;border-radius:10px;text-align:left;">
          <div id="progCurFileLine" style="font-size:11.8px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">准备传输...</div>
          <div class="bar-track-sm"><div id="progSubFill" class="bar-fill-sm"></div></div>
        </div>

        <button class="sm-btn" id="cancelUploadBtn" style="margin-top:12px;border-color:rgba(244,63,94,0.6);color:#fda4af;padding:8px 16px;" onclick="cancelActiveUpload()">⏹️ 暂停 / 取消上传（未传文件保留在清单中）</button>
      </div>

      <!-- COMPLETION RECEIPT CARD -->
      <div id="receiptPanel" class="panel" style="display:none;border-color:var(--emerald);"></div>

      <!-- STAGING PREVIEW & CONFIRMATION PANEL -->
      <div id="stagingPanel" class="panel" style="display:none;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div>
            <strong style="font-size:15px;">📋 待上传预览与确认清单</strong>
            <div id="stagingSubInfo" style="font-size:11.8px;color:var(--muted);margin-top:2px;"></div>
          </div>
          <div style="display:flex;gap:6px;">
            <button class="sm-btn" onclick="batchCheckQueue('new')">仅勾新片</button>
            <button class="sm-btn" onclick="batchCheckQueue('all')">全选</button>
            <button class="sm-btn" style="color:#fda4af;" onclick="clearQueue()">🗑️ 清空重选</button>
          </div>
        </div>

        <div id="stagingFilterChips" class="chip-row" style="margin-top:9px;"></div>
        <div style="font-size:11.5px;color:var(--muted);margin-top:8px;">💡 点击缩略图可放大预览检查；点击左上角 ✓ 取消勾选或右上角 ✕ 移除选错的照片：</div>
        <div id="previewGrid" class="preview-grid"></div>
        <div id="loadMoreWrap" style="text-align:center;margin-top:12px;display:none;">
          <button class="sm-btn" onclick="showMorePreviews()">加载更多缩略图预览...</button>
        </div>
      </div>
    </div>

    <!-- TAB 2: MOBILE VAULT BROWSER -->
    <div id="mPaneVault" style="display:none;">
      <div class="panel">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <strong style="font-size:15px;">🖼️ 电脑已归档原片预览</strong>
          <button class="sm-btn" onclick="loadMobileVault()">🔄 刷新</button>
        </div>
        <div style="display:flex;gap:6px;margin-bottom:10px;">
          <input id="mVaultSearch" class="album-input" style="margin-top:0;flex:1;" placeholder="搜年份 / 相册 / 城市 / vivo / -截图..." onkeydown="if(event.key==='Enter')loadMobileVault()" />
          <button class="sm-btn" style="background:#1B6B50;border-color:#1B6B50;color:#fff;" onclick="loadMobileVault()">搜索</button>
        </div>
        <div id="mVaultStats" style="font-size:12px;color:var(--muted);margin-bottom:8px;"></div>
        <div id="mVaultGrid" class="preview-grid"></div>
      </div>
    </div>
  </div>

  <!-- STICKY BOTTOM CONFIRMATION BAR -->
  <div id="stickyConfirmBar" class="sticky-confirm">
    <div class="sticky-inner">
      <div>
        <div id="stickyTitle" style="font-size:13.5px;font-weight:800;color:#191C19;">已勾选 0 个待传文件</div>
        <div id="stickySub" style="font-size:11.5px;color:var(--muted);">核对无误后点击右侧确认上传</div>
      </div>
      <button id="confirmUploadBtn" class="confirm-btn" onclick="startConfirmedUpload()">🚀 确认上传</button>
    </div>
  </div>

  <!-- FULLSCREEN PREVIEW MODAL -->
  <div id="mPreviewModal" class="m-modal" onclick="if(event.target===this)closeMobilePreview()">
    <div id="mPreviewStage" style="max-width:100%;max-height:76vh;display:flex;align-items:center;justify-content:center;"></div>
    <div id="mPreviewCaption" style="color:#e2e8f0;font-size:12.5px;margin-top:10px;text-align:center;"></div>
    <div style="display:flex;gap:10px;margin-top:12px;">
      <button class="sm-btn" id="mPreviewToggleBtn" style="padding:8px 14px;" onclick="togglePreviewedItem()">切换勾选</button>
      <button class="sm-btn" style="padding:8px 14px;" onclick="closeMobilePreview()">关闭预览</button>
    </div>
  </div>

  <script>
    var MEDIA_EXT_RE = /\.(jpg|jpeg|heic|heif|png|webp|gif|bmp|tif|tiff|avif|dng|cr2|cr3|nef|arw|raf|orf|rw2|mov|mp4|m4v|avi|mkv|webm|3gp|mts)$/i;
    var VIDEO_EXT_RE = /\.(mov|mp4|m4v|avi|mkv|webm|3gp|mts)$/i;

    var MSTATE = {
      queue: [],       // { uid, file, name, size, ext, isVideo, folderAlbum, existsOnPc, checked, thumbUrl }
      filter: "all",   // all | new | exists | video
      renderLimit: 48,
      uploading: false,
      activeXhr: null,
      abortRequested: false,
      vaultDir: "",
      vaultFreeGB: null,
      previewUid: ""
    };

    function fmtSize(b) {
      var n = Number(b || 0);
      if (n >= 1073741824) return (n / 1073741824).toFixed(2) + " GB";
      if (n >= 1048576) return (n / 1048576).toFixed(1) + " MB";
      if (n >= 1024) return (n / 1024).toFixed(0) + " KB";
      return n + " B";
    }

    function escHtml(s) {
      return String(s == null ? "" : s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function setAlbumInput(val) {
      document.getElementById("albumNameInput").value = val;
    }

    function switchMobileTab(tab) {
      var isUp = tab === "upload";
      document.getElementById("mTabUpload").classList.toggle("active", isUp);
      document.getElementById("mTabVault").classList.toggle("active", !isUp);
      document.getElementById("mPaneUpload").style.display = isUp ? "block" : "none";
      document.getElementById("mPaneVault").style.display = isUp ? "none" : "block";
      updateStickyBar();
      if (!isUp) loadMobileVault();
    }

    async function loadServerInfo() {
      try {
        var res = await fetch("/api/info");
        var j = await res.json();
        if (j && j.ok) {
          MSTATE.vaultDir = j.defaultVault || "";
          var drivePrefix = MSTATE.vaultDir.slice(0, 2).toUpperCase();
          var dk = (j.disks || []).find(function(d) { return String(d.drive || "").toUpperCase() === drivePrefix; });
          MSTATE.vaultFreeGB = dk ? dk.freeGB : null;
          document.getElementById("targetVaultBanner").innerHTML =
            "💻 目标电脑保存位置：<strong style='color:#f8fafc;'>" + escHtml(MSTATE.vaultDir) + "</strong>"
            + (MSTATE.vaultFreeGB !== null ? "（硬盘可用 <strong style='color:#34d399;'>" + MSTATE.vaultFreeGB + " GB</strong> · 库内已存 " + (j.vaultCount || 0) + " 组）" : "");
        }
      } catch (e) {
        document.getElementById("targetVaultBanner").textContent = "⚠️ 无法连接电脑服务，请确认处于同一局域网 Wi-Fi";
      }
    }

    // Try modern Directory Picker first when supported (e.g. Secure Context / Desktop Chrome), else let <input webkitdirectory> fire
    async function tryNativeDirPicker(ev) {
      if (typeof window.showDirectoryPicker === "function") {
        ev.preventDefault();
        try {
          var dirHandle = await window.showDirectoryPicker({ mode: "read" });
          var collected = [];
          document.getElementById("receiptPanel").style.display = "none";
          await walkDirHandle(dirHandle, dirHandle.name || "", collected);
          if (collected.length) {
            await addFilesToStaging(collected);
          } else {
            window.alert("所选文件夹内未发现支持的照片或视频文件");
          }
        } catch (err) {
          if (err && err.name !== "AbortError") {
            window.alert("读取文件夹出错: " + err.message);
          }
        }
      }
    }

    async function walkDirHandle(handle, relPrefix, outList) {
      for await (var entry of handle.values()) {
        if (!entry || !entry.name || entry.name.charAt(0) === ".") continue;
        if (entry.kind === "file") {
          if (MEDIA_EXT_RE.test(entry.name)) {
            var file = await entry.getFile();
            file.__customAlbum = relPrefix ? relPrefix.split("/").pop() : "";
            outList.push(file);
          }
        } else if (entry.kind === "directory") {
          await walkDirHandle(entry, relPrefix ? (relPrefix + "/" + entry.name) : entry.name, outList);
        }
      }
    }

    function inferSubfolderAlbum(f) {
      if (f.__customAlbum) return f.__customAlbum;
      var rel = String(f.webkitRelativePath || "");
      if (!rel) return "";
      var parts = rel.split("/").filter(Boolean);
      if (parts.length >= 2) return parts[parts.length - 2];
      return "";
    }

    async function enqueuePickedFiles(ev) {
      var files = ev.target.files;
      if (!files || !files.length) return;
      var arr = [];
      var skippedNonMedia = 0;
      for (var i = 0; i < files.length; i++) {
        var f = files[i];
        if (!f || !f.name || f.name.charAt(0) === "." || f.size <= 0) continue;
        var isMedia = MEDIA_EXT_RE.test(f.name) || /^image\//i.test(f.type || "") || /^video\//i.test(f.type || "");
        if (isMedia) arr.push(f);
        else skippedNonMedia++;
      }
      ev.target.value = "";
      if (!arr.length) {
        window.alert("未识别到照片或视频文件（已忽略 " + skippedNonMedia + " 个非媒体文件）");
        return;
      }
      document.getElementById("receiptPanel").style.display = "none";
      await addFilesToStaging(arr);
    }

    async function addFilesToStaging(fileArray) {
      // Deduplicate against current queue by name::size
      var existingKeys = {};
      for (var i = 0; i < MSTATE.queue.length; i++) {
        var q = MSTATE.queue[i];
        existingKeys[q.name.toLowerCase() + "::" + q.size] = true;
      }

      var freshBatch = [];
      for (var k = 0; k < fileArray.length; k++) {
        var f = fileArray[k];
        var key = f.name.toLowerCase() + "::" + f.size;
        if (existingKeys[key]) continue;
        existingKeys[key] = true;
        freshBatch.push(f);
      }

      if (!freshBatch.length) {
        renderStagingQueue();
        return;
      }

      // Precheck against PC vault in 1 request so already-backed-up items are auto-unchecked!
      var existsFlags = [];
      try {
        var preRes = await fetch("/api/mobile/precheck", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            files: freshBatch.map(function(f) { return { name: f.name, size: f.size }; })
          })
        });
        var preJson = await preRes.json();
        if (preJson && Array.isArray(preJson.existsFlags)) {
          existsFlags = preJson.existsFlags;
        }
      } catch (e) {
        // Fallback: treat all as new
      }

      for (var m = 0; m < freshBatch.length; m++) {
        var fileObj = freshBatch[m];
        var alreadyOnPc = Boolean(existsFlags[m]);
        var isVid = VIDEO_EXT_RE.test(fileObj.name) || /^video\//i.test(fileObj.type || "");
        var dotIdx = fileObj.name.lastIndexOf(".");
        var ext = dotIdx >= 0 ? fileObj.name.slice(dotIdx).toLowerCase() : "";

        MSTATE.queue.push({
          uid: "q_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7) + "_" + m,
          file: fileObj,
          name: fileObj.name,
          size: fileObj.size,
          ext: ext,
          isVideo: isVid,
          folderAlbum: inferSubfolderAlbum(fileObj),
          existsOnPc: alreadyOnPc,
          checked: !alreadyOnPc,
          thumbUrl: ""
        });
      }

      MSTATE.renderLimit = 48;
      renderStagingQueue();
      // Smooth scroll down to the preview confirmation panel so user immediately sees their selected thumbnails!
      var panel = document.getElementById("stagingPanel");
      if (panel && panel.scrollIntoView) {
        setTimeout(function() { panel.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, 80);
      }
    }

    function revokeQueueUrls(items) {
      for (var i = 0; i < items.length; i++) {
        if (items[i].thumbUrl) {
          try { URL.revokeObjectURL(items[i].thumbUrl); } catch (e) {}
          items[i].thumbUrl = "";
        }
      }
    }

    function clearQueue() {
      if (MSTATE.uploading) return;
      revokeQueueUrls(MSTATE.queue);
      MSTATE.queue = [];
      renderStagingQueue();
    }

    function removeQueueItem(uid) {
      if (MSTATE.uploading) return;
      var next = [];
      for (var i = 0; i < MSTATE.queue.length; i++) {
        if (MSTATE.queue[i].uid === uid) {
          revokeQueueUrls([MSTATE.queue[i]]);
        } else {
          next.push(MSTATE.queue[i]);
        }
      }
      MSTATE.queue = next;
      renderStagingQueue();
    }

    function toggleQueueItem(uid) {
      if (MSTATE.uploading) return;
      for (var i = 0; i < MSTATE.queue.length; i++) {
        if (MSTATE.queue[i].uid === uid) {
          MSTATE.queue[i].checked = !MSTATE.queue[i].checked;
          break;
        }
      }
      renderStagingQueue();
    }

    function batchCheckQueue(mode) {
      if (MSTATE.uploading) return;
      for (var i = 0; i < MSTATE.queue.length; i++) {
        var it = MSTATE.queue[i];
        if (mode === "new") it.checked = !it.existsOnPc;
        else if (mode === "all") it.checked = true;
      }
      renderStagingQueue();
    }

    function setQueueFilter(f) {
      MSTATE.filter = f;
      MSTATE.renderLimit = 48;
      renderStagingQueue();
    }

    function showMorePreviews() {
      MSTATE.renderLimit += 60;
      renderStagingQueue();
    }

    function renderStagingQueue() {
      var panel = document.getElementById("stagingPanel");
      if (!MSTATE.queue.length) {
        panel.style.display = "none";
        updateStickyBar();
        return;
      }
      panel.style.display = "block";

      var totalCnt = MSTATE.queue.length;
      var newCnt = 0;
      var existCnt = 0;
      var vidCnt = 0;
      var checkedCnt = 0;
      var checkedBytes = 0;

      for (var i = 0; i < totalCnt; i++) {
        var q = MSTATE.queue[i];
        if (q.existsOnPc) existCnt++;
        else newCnt++;
        if (q.isVideo) vidCnt++;
        if (q.checked) {
          checkedCnt++;
          checkedBytes += q.size;
        }
      }

      document.getElementById("stagingSubInfo").innerHTML =
        "队列共 <strong>" + totalCnt + "</strong> 个 · 待上传 <strong style='color:#1B6B50;'>" + checkedCnt + " 个 (" + fmtSize(checkedBytes) + ")</strong>"
        + (existCnt > 0 ? " · 已自动跳过电脑已存 <strong style='color:#6E756E;'>" + existCnt + "</strong> 个" : "");

      var filters = [
        { k: "all", lbl: "全部 (" + totalCnt + ")" },
        { k: "new", lbl: "🆕 新文件 (" + newCnt + ")" },
        { k: "video", lbl: "🎬 视频 (" + vidCnt + ")" },
        { k: "exists", lbl: "⏭️ 电脑已存 (" + existCnt + ")" }
      ];
      var fHtml = "";
      for (var f = 0; f < filters.length; f++) {
        var fl = filters[f];
        fHtml += '<span class="chip ' + (MSTATE.filter === fl.k ? "active" : "") + '" onclick="setQueueFilter(\'' + fl.k + '\')">' + fl.lbl + '</span>';
      }
      document.getElementById("stagingFilterChips").innerHTML = fHtml;

      var visible = MSTATE.queue.filter(function(item) {
        if (MSTATE.filter === "new") return !item.existsOnPc;
        if (MSTATE.filter === "exists") return item.existsOnPc;
        if (MSTATE.filter === "video") return item.isVideo;
        return true;
      });

      var slice = visible.slice(0, MSTATE.renderLimit);
      var gridHtml = "";
      for (var s = 0; s < slice.length; s++) {
        var it = slice[s];
        if (!it.thumbUrl && it.ext !== ".heic" && it.ext !== ".heif" && it.ext !== ".dng") {
          try { it.thumbUrl = URL.createObjectURL(it.file); } catch (e) {}
        }

        var mediaInner = "";
        if (it.isVideo && it.thumbUrl) {
          mediaInner = '<video src="' + it.thumbUrl + '#t=0.1" preload="metadata" muted playsinline></video>';
        } else if (it.thumbUrl) {
          mediaInner = '<img src="' + it.thumbUrl + '" loading="lazy" />';
        } else {
          mediaInner = '<div style="font-size:11px;color:#414842;text-align:center;padding:6px;"><div style="font-size:22px;">' + (it.isVideo ? "🎬" : "🍏") + '</div>' + escHtml(it.ext.toUpperCase() || "RAW") + '</div>';
        }

        var stateTag = it.existsOnPc
          ? '<span style="color:#D8EFE5;">已存</span>'
          : (it.isVideo ? '<span style="color:#fde68a;">🎬 视频</span>' : '<span style="color:#86efac;">原片</span>');

        gridHtml += '<div class="q-card ' + (it.checked ? "checked " : "") + (it.existsOnPc && !it.checked ? "exists" : "") + '">'
          + '<div class="q-thumb" onclick="openMobilePreview(\'' + it.uid + '\')">'
          + '<div class="q-chk" onclick="event.stopPropagation();toggleQueueItem(\'' + it.uid + '\')">' + (it.checked ? "✓" : "") + '</div>'
          + '<div class="q-del" onclick="event.stopPropagation();removeQueueItem(\'' + it.uid + '\')" title="移除此项">✕</div>'
          + mediaInner
          + '<div class="q-tag-bottom">' + stateTag + '<span>' + fmtSize(it.size) + '</span></div>'
          + '</div>'
          + '<div class="q-name">' + (it.folderAlbum ? '[' + escHtml(it.folderAlbum) + '] ' : '') + escHtml(it.name) + '</div>'
          + '</div>';
      }

      document.getElementById("previewGrid").innerHTML = gridHtml || '<div style="grid-column:1/-1;padding:18px;text-align:center;color:var(--muted);font-size:12.5px;">该筛选标签下无文件</div>';
      document.getElementById("loadMoreWrap").style.display = visible.length > MSTATE.renderLimit ? "block" : "none";
      updateStickyBar();
    }

    function updateStickyBar() {
      var bar = document.getElementById("stickyConfirmBar");
      var isUploadTab = document.getElementById("mPaneUpload").style.display !== "none";
      if (!isUploadTab || !MSTATE.queue.length || MSTATE.uploading) {
        bar.style.display = "none";
        return;
      }
      bar.style.display = "block";
      var checkedCnt = 0;
      var checkedBytes = 0;
      var skippedCnt = 0;
      for (var i = 0; i < MSTATE.queue.length; i++) {
        if (MSTATE.queue[i].checked) {
          checkedCnt++;
          checkedBytes += MSTATE.queue[i].size;
        } else {
          skippedCnt++;
        }
      }
      document.getElementById("stickyTitle").textContent =
        checkedCnt > 0
          ? ("已确认勾选 " + checkedCnt + " 个 (" + fmtSize(checkedBytes) + ")")
          : "当前勾选 0 个（均已存在或已取消勾选）";
      document.getElementById("stickySub").textContent =
        (skippedCnt > 0 ? ("自动跳过 " + skippedCnt + " 个不传 · ") : "") + "100% 原始画质无损写入电脑";

      var btn = document.getElementById("confirmUploadBtn");
      btn.disabled = checkedCnt === 0;
      btn.textContent = checkedCnt > 0 ? ("🚀 确认上传 (" + checkedCnt + ")") : "无需上传";
    }

    function openMobilePreview(uid) {
      var item = null;
      for (var i = 0; i < MSTATE.queue.length; i++) {
        if (MSTATE.queue[i].uid === uid) item = MSTATE.queue[i];
      }
      if (!item) return;
      MSTATE.previewUid = uid;
      var st = document.getElementById("mPreviewStage");
      if (item.isVideo && item.thumbUrl) {
        st.innerHTML = '<video src="' + item.thumbUrl + '" controls autoplay playsinline style="max-width:100%;max-height:72vh;border-radius:10px;"></video>';
      } else if (item.thumbUrl) {
        st.innerHTML = '<img src="' + item.thumbUrl + '" style="max-width:100%;max-height:72vh;border-radius:10px;" />';
      } else {
        st.innerHTML = '<div style="color:#fff;padding:30px;text-align:center;">' + escHtml(item.name) + '<br/>（浏览器不支持直接渲染此 RAW/HEIC 缩略图，上传后电脑按原文件无损保存）</div>';
      }
      document.getElementById("mPreviewCaption").textContent =
        item.name + " · " + fmtSize(item.size) + (item.existsOnPc ? " · [电脑已存在]" : " · [新原片]");
      document.getElementById("mPreviewToggleBtn").textContent = item.checked ? "取消勾选此项" : "✅ 勾选此项";
      document.getElementById("mPreviewModal").classList.add("open");
    }

    function togglePreviewedItem() {
      if (MSTATE.previewUid) {
        toggleQueueItem(MSTATE.previewUid);
        closeMobilePreview();
      }
    }

    function closeMobilePreview() {
      document.getElementById("mPreviewStage").innerHTML = "";
      document.getElementById("mPreviewModal").classList.remove("open");
    }

    // Real-time XHR streaming upload with exact byte-level percentage!
    function uploadSingleFileWithProgress(url, fileObj, onProgress) {
      return new Promise(function(resolve, reject) {
        var xhr = new XMLHttpRequest();
        MSTATE.activeXhr = xhr;
        xhr.open("POST", url, true);
        xhr.upload.onprogress = function(e) {
          if (e.lengthComputable && onProgress) {
            onProgress(e.loaded, e.total);
          }
        };
        xhr.onload = function() {
          MSTATE.activeXhr = null;
          if (xhr.status >= 200 && xhr.status < 300) resolve();
          else reject(new Error("HTTP " + xhr.status));
        };
        xhr.onerror = function() {
          MSTATE.activeXhr = null;
          reject(new Error("网络连接中断"));
        };
        xhr.onabort = function() {
          MSTATE.activeXhr = null;
          reject(new Error("USER_ABORT"));
        };
        xhr.send(fileObj);
      });
    }

    function cancelActiveUpload() {
      MSTATE.abortRequested = true;
      if (MSTATE.activeXhr) {
        try { MSTATE.activeXhr.abort(); } catch (e) {}
      }
    }

    async function startConfirmedUpload() {
      if (MSTATE.uploading) return;
      var toUpload = MSTATE.queue.filter(function(q) { return q.checked; });
      if (!toUpload.length) return;

      var totalBytes = 0;
      for (var i = 0; i < toUpload.length; i++) totalBytes += toUpload[i].size;

      MSTATE.uploading = true;
      MSTATE.abortRequested = false;
      updateStickyBar();

      var progPanel = document.getElementById("progressPanel");
      var pctEl = document.getElementById("progPctText");
      var mainFill = document.getElementById("progMainFill");
      var subFill = document.getElementById("progSubFill");
      var bytesLine = document.getElementById("progBytesLine");
      var fileLine = document.getElementById("progCurFileLine");
      var receiptEl = document.getElementById("receiptPanel");

      receiptEl.style.display = "none";
      progPanel.style.display = "block";
      pctEl.textContent = "0.0%";
      mainFill.style.width = "0%";
      subFill.style.width = "0%";
      if (progPanel.scrollIntoView) progPanel.scrollIntoView({ behavior: "smooth", block: "center" });

      var manualAlbum = String(document.getElementById("albumNameInput").value || "").trim();
      var batchId = Date.now().toString(36);
      var finishedBytes = 0;
      var finishedCount = 0;
      var t0 = Date.now();

      try {
        for (var idx = 0; idx < toUpload.length; idx++) {
          if (MSTATE.abortRequested) throw new Error("USER_ABORT");
          var item = toUpload[idx];
          var album = manualAlbum || item.folderAlbum || "";
          var upUrl = "/api/mobile/upload?batch=" + batchId
            + "&name=" + encodeURIComponent(item.name)
            + "&album=" + encodeURIComponent(album)
            + "&mtime=" + (item.file.lastModified || Date.now());

          fileLine.textContent = "正在传输 (" + (idx + 1) + "/" + toUpload.length + "): " + item.name + " (0%)";
          subFill.style.width = "0%";

          await uploadSingleFileWithProgress(upUrl, item.file, function(loaded, fileTotal) {
            var curOverall = finishedBytes + loaded;
            var overallPct = totalBytes > 0 ? Math.min(99.4, (curOverall / totalBytes) * 100) : 0;
            var filePct = fileTotal > 0 ? Math.round((loaded / fileTotal) * 100) : 0;

            pctEl.textContent = overallPct.toFixed(1) + "%";
            mainFill.style.width = overallPct.toFixed(1) + "%";
            subFill.style.width = filePct + "%";
            fileLine.textContent = "正在传输 (" + (idx + 1) + "/" + toUpload.length + "): " + item.name + " (单文件 " + filePct + "%)";

            var elapsed = (Date.now() - t0) / 1000;
            var speedBps = elapsed > 0.25 ? (curOverall / elapsed) : 0;
            var speedStr = speedBps > 0 ? ((speedBps / 1048576).toFixed(1) + " MB/s") : "测速中...";
            var remainSec = speedBps > 0 ? Math.max(0, Math.ceil((totalBytes - curOverall) / speedBps)) : 0;
            bytesLine.textContent =
              "已传 " + fmtSize(curOverall) + " / " + fmtSize(totalBytes)
              + " · " + speedStr
              + (speedBps > 0 ? (" · 约剩 " + remainSec + " 秒") : "");
          });

          finishedBytes += item.size;
          finishedCount++;
          // Mark uploaded item as already on PC and uncheck it so if cancelled mid-way, remaining ones stay checked!
          item.existsOnPc = true;
          item.checked = false;
        }

        // Commit batch into vault (EXIF sorting + Live Photo pairing + NTFS Hardlinks + AI Curation)
        pctEl.textContent = "99.8%";
        mainFill.style.width = "99.8%";
        subFill.style.width = "100%";
        fileLine.textContent = "🧠 正在电脑端按拍摄年月归档、生成相册硬链接与 AI 分类...";

        var commitRes = await fetch("/api/mobile/commit?batch=" + batchId, { method: "POST" });
        var data = await commitRes.json();

        pctEl.textContent = "100.0%";
        mainFill.style.width = "100%";

        // Clear uploaded items from queue cleanly
        var remaining = MSTATE.queue.filter(function(q) { return q.checked; });
        var doneItems = MSTATE.queue.filter(function(q) { return !q.checked; });
        revokeQueueUrls(doneItems);
        MSTATE.queue = remaining;

        progPanel.style.display = "none";
        receiptEl.style.display = "block";
        receiptEl.innerHTML =
          "<div style='font-size:16px;font-weight:800;color:#1B6B50;margin-bottom:6px;'>🎉 上传与无损归档 100% 完成！</div>"
          + "<div style='font-size:13px;color:#414842;line-height:1.65;'>"
          + "• 本次成功入库：<strong>" + data.archivedCount + " 组</strong>（总体积 " + fmtSize(finishedBytes) + "）<br/>"
          + "• 实况/动态配对：" + (data.summary ? data.summary.livePhotoPairs : 0) + " 组 · 自动防重跳过：" + (data.summary ? data.summary.duplicatesSkipped : 0) + " 组<br/>"
          + "• 电脑当前累计保存：<strong style='color:#1B6B50;'>" + data.totalVaultItems + " 组原画</strong>"
          + "</div>"
          + "<div style='display:flex;gap:8px;margin-top:12px;'>"
          + "<button class='sm-btn' style='flex:1;padding:10px;background:#1B6B50;border-color:#1B6B50;color:#fff;' onclick=\"switchMobileTab('vault')\">🖼️ 查看电脑已存照片</button>"
          + "<button class='sm-btn' style='flex:1;padding:10px;' onclick=\"document.getElementById('receiptPanel').style.display='none'\">➕ 继续上传下一批</button>"
          + "</div>";

        loadServerInfo();
      } catch (err) {
        // Commit any partially uploaded files so nothing already sent is wasted!
        if (finishedCount > 0) {
          try { await fetch("/api/mobile/commit?batch=" + batchId, { method: "POST" }); } catch (e) {}
        }
        progPanel.style.display = "none";
        receiptEl.style.display = "block";
        if (err && err.message === "USER_ABORT") {
          receiptEl.innerHTML =
            "<div style='font-size:14.5px;font-weight:800;color:#855100;'>⏸️ 已暂停上传</div>"
            + "<div style='font-size:12.5px;color:#414842;margin-top:4px;'>已完成前 " + finishedCount + " 个文件入库，剩余未传文件仍保留在下方预览清单中，随时可点底部「确认上传」继续。</div>";
        } else {
          receiptEl.innerHTML =
            "<div style='font-size:14.5px;font-weight:800;color:#A52E22;'>❌ 上传中断：" + escHtml(err.message) + "</div>"
            + "<div style='font-size:12.5px;color:#414842;margin-top:4px;'>已完成的前 " + finishedCount + " 个文件已安全入库，点击底部「确认上传」即可从断点续传剩余文件。</div>";
        }
      } finally {
        MSTATE.uploading = false;
        renderStagingQueue();
      }
    }

    // Mobile Vault Viewer Tab
    async function loadMobileVault() {
      var q = document.getElementById("mVaultSearch").value || "";
      var statsEl = document.getElementById("mVaultStats");
      var gridEl = document.getElementById("mVaultGrid");
      statsEl.textContent = "正在读取电脑相册库...";
      try {
        var res = await fetch("/api/gallery?q=" + encodeURIComponent(q));
        var data = await res.json();
        var items = (data && data.items) || [];
        statsEl.textContent = "共匹配 " + items.length + " 组电脑已存原片（显示最新前 60 组）：";
        var slice = items.slice(0, 60);
        var html = "";
        for (var i = 0; i < slice.length; i++) {
          var it = slice[i];
          var url = "/api/media/file?rel=" + encodeURIComponent(it.primaryRelPath);
          var inner = "";
          if (it.unitType === "video") {
            inner = '<video src="' + url + '#t=0.1" preload="metadata" muted playsinline></video>';
          } else if (it.ext === ".heic" || it.ext === ".heif") {
            inner = '<div style="font-size:11px;color:#414842;text-align:center;">🍏 HEIC<br/>' + escHtml(it.title) + '</div>';
          } else {
            inner = '<img src="' + url + '" loading="lazy" />';
          }
          html += '<div class="q-card">'
            + '<a class="q-thumb" href="' + url + '" target="_blank" style="text-decoration:none;">'
            + inner
            + '<div class="q-tag-bottom"><span>' + escHtml(it.yearMonth) + '</span><span>' + fmtSize(it.totalBytes) + '</span></div>'
            + '</a>'
            + '<div class="q-name">' + escHtml(it.album || "") + " · " + escHtml(it.title) + '</div>'
            + '</div>';
        }
        gridEl.innerHTML = html || '<div style="grid-column:1/-1;padding:24px;text-align:center;color:var(--muted);font-size:12.5px;">暂无匹配照片</div>';
      } catch (e) {
        statsEl.textContent = "加载失败: " + e.message;
      }
    }

    loadServerInfo();
  </script>
</body>
</html>`;
