export const DESKTOP_HTML = String.raw`<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>LivePair Studio — iPhone Live Photo & Android Year Archiver</title>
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
      --rose: #f43f5e;
      --radius: 14px;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: radial-gradient(circle at 15% 0%, #172554 0%, var(--bg) 42%);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
      min-height: 100vh;
    }
    .topbar {
      position: sticky;
      top: 0;
      z-index: 30;
      background: rgba(11, 17, 32, 0.88);
      backdrop-filter: blur(14px);
      border-bottom: 1px solid var(--border);
      padding: 13px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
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
      gap: 8px;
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
    .container {
      max-width: 1220px;
      margin: 0 auto;
      padding: 22px 24px 56px;
    }
    .pane { display: none; }
    .pane.active { display: block; }
    .grid-2 {
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: 18px;
    }
    @media (max-width: 900px) {
      .grid-2 { grid-template-columns: 1fr; }
    }
    .card {
      background: rgba(17, 24, 39, 0.92);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 20px;
      margin-bottom: 18px;
    }
    .card-title {
      margin: 0 0 4px;
      font-size: 16.5px;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .card-sub {
      font-size: 12.8px;
      color: var(--muted);
      margin-bottom: 16px;
    }
    .field { margin-bottom: 14px; }
    .label {
      display: block;
      font-size: 12.5px;
      font-weight: 600;
      color: #cbd5e1;
      margin-bottom: 6px;
    }
    .input-row {
      display: flex;
      gap: 8px;
    }
    .input, .select {
      flex: 1;
      background: #0f172a;
      border: 1px solid var(--border);
      color: var(--text);
      padding: 10px 12px;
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
      padding: 10px 15px;
      border-radius: 10px;
      font-size: 13.5px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      white-space: nowrap;
    }
    .btn:hover { filter: brightness(1.08); }
    .btn:disabled { opacity: 0.55; cursor: wait; }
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
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin-top: 12px;
    }
    .kpi {
      background: #0f172a;
      border: 1px solid var(--border);
      border-radius: 11px;
      padding: 12px;
    }
    .kpi-label { font-size: 11.5px; color: var(--muted); }
    .kpi-val {
      font-size: 21px;
      font-weight: 800;
      margin-top: 3px;
      font-variant-numeric: tabular-nums;
    }
    .pill-row {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
      margin-bottom: 14px;
    }
    .pill {
      border: 1px solid var(--border);
      background: var(--panel);
      color: var(--muted);
      padding: 5px 12px;
      border-radius: 999px;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
    }
    .pill.active {
      background: rgba(56, 189, 248, 0.16);
      border-color: var(--brand);
      color: var(--brand);
    }
    .gallery-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(225px, 1fr));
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
    .media-card.playing video.hover-vid {
      opacity: 1;
    }
    .badge-live {
      position: absolute;
      top: 9px;
      left: 9px;
      z-index: 4;
      background: rgba(15, 23, 42, 0.78);
      backdrop-filter: blur(6px);
      border: 1px solid rgba(245, 158, 11, 0.6);
      color: #fbbf24;
      font-size: 10.5px;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 999px;
      letter-spacing: 0.4px;
    }
    .badge-motion {
      position: absolute;
      top: 9px;
      left: 9px;
      z-index: 4;
      background: rgba(15, 23, 42, 0.78);
      border: 1px solid rgba(16, 185, 129, 0.6);
      color: #34d399;
      font-size: 10.5px;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 999px;
    }
    .media-meta {
      padding: 10px 12px;
    }
    .media-title {
      font-size: 13px;
      font-weight: 700;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .media-sub {
      font-size: 11.5px;
      color: var(--muted);
      margin-top: 3px;
      display: flex;
      justify-content: space-between;
      gap: 6px;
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
    .modal-bg {
      position: fixed;
      inset: 0;
      z-index: 60;
      background: rgba(3, 7, 18, 0.78);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .modal-bg.open { display: flex; }
    .modal-box {
      width: 100%;
      max-width: 640px;
      max-height: 85vh;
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
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.4);
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="logo">
      <span class="live-ring"></span>
      <span>LivePair Studio</span>
      <span style="font-size:11.5px;font-weight:600;color:var(--emerald);background:rgba(16,185,129,0.14);padding:2px 8px;border-radius:999px;">100% Local & Offline</span>
    </div>
    <div class="nav-tabs">
      <button class="tab-btn active" data-pane="archive" onclick="switchPane('archive')" id="tabArchiveBtn">🗂️ 导入与按年归档</button>
      <button class="tab-btn" data-pane="gallery" onclick="switchPane('gallery')" id="tabGalleryBtn">🖼️ 动态时光相册</button>
      <button class="tab-btn" data-pane="mobile" onclick="switchPane('mobile')" id="tabMobileBtn">📱 局域网手机直传</button>
    </div>
    <button class="lang-btn" onclick="toggleLang()" id="langBtn">EN / 中文</button>
  </header>

  <main class="container">
    <!-- PANE 1: ARCHIVE -->
    <section id="pane-archive" class="pane active">
      <div class="grid-2">
        <div class="card">
          <h2 class="card-title" id="t_arch_title">📥 iPhone Live Photo + Android 原画无损按年归档</h2>
          <div class="card-sub" id="t_arch_sub">只读复制不删源盘 · 自动配对 HEIC+MOV 动态照片 · EXIF/微信文件名真实时间识别 · SHA-256 秒级去重</div>

          <div class="field">
            <label class="label" id="t_src_lbl">源照片目录（如 iPhone DCIM 备份目录 / Android Camera / 微信导出目录）</label>
            <div class="input-row">
              <input id="srcInput" class="input" placeholder="例如 E:\PhoneBackup\DCIM" />
              <button class="btn" onclick="openFolderPicker('srcInput')">📂 浏览</button>
            </div>
          </div>

          <div class="field">
            <label class="label" id="t_vault_lbl">归档目标库目录（自动按 年份/年月 整理并建立去重索引）</label>
            <div class="input-row">
              <input id="vaultInput" class="input" placeholder="例如 E:\FamilyPhotoVault" />
              <button class="btn" onclick="openFolderPicker('vaultInput')">📂 浏览</button>
            </div>
          </div>

          <div class="field">
            <label class="label" id="t_layout_lbl">目录层级规范</label>
            <select id="layoutSelect" class="select" style="width:100%;">
              <option value="year-month">YYYY / YYYY-MM（推荐：如 2025/2025-10/IMG_2048.HEIC + .MOV）</option>
              <option value="year">YYYY（仅按年份目录：如 2025/IMG_2048.HEIC + .MOV）</option>
            </select>
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;">
            <button class="btn" id="scanBtn" onclick="runScan()">🔍 预扫描分析（不写文件）</button>
            <button class="btn btn-emerald" id="execBtn" onclick="runExecute()">🚀 开始无损按年归档</button>
            <button class="btn btn-brand" onclick="runDemoSeed()" title="一键生成真实二进制 iPhone Live Photo + Android 动态照片 + 微信无EXIF图片并体验归档">🧪 一键生成跨生态体验相册</button>
          </div>
        </div>

        <div class="card">
          <h2 class="card-title" id="t_rep_title">📊 扫描与归档报告</h2>
          <div class="card-sub" id="t_rep_sub">自动识别孤立双文件并锁定为原子动态照片组</div>
          <div id="reportBox">
            <div style="padding:26px 14px;text-align:center;color:var(--muted);border:1px dashed var(--border);border-radius:12px;font-size:13px;">
              选择目录后点击「预扫描分析」，或点击左侧「🧪 一键生成跨生态体验相册」立即实测效果
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- PANE 2: GALLERY -->
    <section id="pane-gallery" class="pane">
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div>
            <h2 class="card-title" id="t_gal_title">🖼️ 家庭原画时光相册（鼠标悬停即播 Live Photo / 动态照片）</h2>
            <div class="card-sub" style="margin-bottom:0;" id="t_gal_sub">支持 Windows 浏览器直接悬停播放 iPhone 实况照片 (.HEIC+.MOV) 与 Android 动态照片</div>
          </div>
          <button class="btn" onclick="loadGallery()">🔄 刷新相册库</button>
        </div>

        <div id="yearPills" class="pill-row"></div>
        <div id="typePills" class="pill-row"></div>
        <div id="galleryGrid" class="gallery-grid"></div>
      </div>
    </section>

    <!-- PANE 3: MOBILE LAN UPLOAD -->
    <section id="pane-mobile" class="pane">
      <div class="card" style="max-width:720px;margin:0 auto;text-align:center;">
        <h2 class="card-title" style="justify-content:center;">📱 老婆 iPhone / 老公 Android 局域网扫码直传原画</h2>
        <div class="card-sub">纯家庭局域网 Wi-Fi 点对点直传 Windows 硬盘 · 保留 Live Photo 双文件原画 · 自动去重按年归档（告别微信压缩）</div>

        <div id="lanIpPills" class="pill-row" style="justify-content:center;"></div>
        <div id="qrBox" class="qr-wrap" style="margin:10px auto 14px;"></div>
        <div id="mobileUrlText" style="font-family:monospace;font-size:14px;color:var(--brand);margin-bottom:10px;"></div>
        <div style="font-size:12.5px;color:var(--muted);line-height:1.6;max-width:540px;margin:0 auto;">
          💡 <strong>iPhone 实况原画上传提示</strong>：用 iPhone Safari 扫码打开页面，点击选择照片时同时勾选照片即可（或从「文件」选原片），上传后将自动归入当前归档库：<strong id="mobileVaultLabel" style="color:var(--text);"></strong>
        </div>
      </div>
    </section>
  </main>

  <!-- Folder Picker Modal -->
  <div id="pickerModal" class="modal-bg" onclick="if(event.target===this)closePicker()">
    <div class="modal-box">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <strong style="font-size:15.5px;">📂 选择本机磁盘或文件夹</strong>
        <button class="btn" style="padding:4px 10px;" onclick="closePicker()">✕</button>
      </div>
      <div class="input-row" style="margin-bottom:10px;">
        <input id="pickerCurPath" class="input" readonly />
        <button class="btn btn-emerald" onclick="confirmPickedFolder()">选用此目录</button>
      </div>
      <div id="pickerList" style="max-height:360px;overflow-y:auto;"></div>
    </div>
  </div>

  <!-- Lightbox Modal -->
  <div id="lightboxModal" class="modal-bg" onclick="if(event.target===this)closeLightbox()">
    <div class="modal-box" style="max-width:860px;text-align:center;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <strong id="lbTitle" style="font-size:14.5px;">预览</strong>
        <button class="btn" style="padding:4px 10px;" onclick="closeLightbox()">✕</button>
      </div>
      <div id="lbStage" style="background:#000;border-radius:12px;overflow:hidden;max-height:70vh;display:flex;align-items:center;justify-content:center;"></div>
      <div id="lbMeta" style="margin-top:10px;font-size:12.5px;color:var(--muted);"></div>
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
      items: [],
      filterYear: "all",
      filterType: "all",
      pickerTargetId: ""
    };

    var I18N = {
      zh: {
        tabArchive: "🗂️ 导入与按年归档",
        tabGallery: "🖼️ 动态时光相册",
        tabMobile: "📱 局域网手机直传",
        archTitle: "📥 iPhone Live Photo + Android 原画无损按年归档",
        archSub: "只读复制不删源盘 · 自动配对 HEIC+MOV 动态照片 · EXIF/微信文件名真实时间识别 · SHA-256 秒级去重",
        srcLbl: "源照片目录（如 iPhone DCIM 备份目录 / Android Camera / 微信导出目录）",
        vaultLbl: "归档目标库目录（自动按 年份/年月 整理并建立去重索引）",
        scanBtn: "🔍 预扫描分析（不写文件）",
        execBtn: "🚀 开始无损按年归档"
      },
      en: {
        tabArchive: "🗂️ Import & Archive",
        tabGallery: "🖼️ Live Photo Gallery",
        tabMobile: "📱 Phone Wi-Fi Upload",
        archTitle: "📥 Lossless iPhone Live Photo & Android Year/Month Archiver",
        archSub: "Non-destructive copy · Atomic HEIC+MOV pairing · True EXIF & epoch date sorting · SHA-256 deduplication",
        srcLbl: "Source Folder (e.g. Apple iPhone DCIM dump / Android Camera / Export folder)",
        vaultLbl: "Target Archive Vault (Organized into clean YYYY/YYYY-MM folders)",
        scanBtn: "🔍 Dry-Run Scan",
        execBtn: "🚀 Start Lossless Archive"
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
      document.getElementById("t_src_lbl").textContent = t.srcLbl;
      document.getElementById("t_vault_lbl").textContent = t.vaultLbl;
      document.getElementById("scanBtn").textContent = t.scanBtn;
      document.getElementById("execBtn").textContent = t.execBtn;
    }

    function toast(msg) {
      var el = document.getElementById("toast");
      el.textContent = msg;
      el.style.display = "block";
      clearTimeout(window.__tt);
      window.__tt = setTimeout(function() { el.style.display = "none"; }, 2800);
    }

    function fmtBytes(b) {
      var n = Number(b || 0);
      if (n >= 1073741824) return (n / 1073741824).toFixed(2) + " GB";
      if (n >= 1048576) return (n / 1048576).toFixed(1) + " MB";
      if (n >= 1024) return (n / 1024).toFixed(1) + " KB";
      return n + " B";
    }

    function esc(s) {
      return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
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

    async function initApp() {
      var info = await api("/api/info");
      STATE.defaultSrc = info.defaultSrc;
      STATE.defaultVault = info.defaultVault;
      STATE.lanUrls = info.lanUrls || [];
      STATE.selectedLanUrl = STATE.lanUrls[0] || window.location.origin + "/mobile";
      document.getElementById("srcInput").value = info.defaultSrc;
      document.getElementById("vaultInput").value = info.defaultVault;
      document.getElementById("mobileVaultLabel").textContent = info.defaultVault;
    }

    function renderSummaryHtml(sum, modeLabel) {
      var years = Object.keys(sum.byYear || {}).sort().reverse();
      var yBadges = years.map(function(y) {
        return '<span class="pill active" style="cursor:default;">📅 ' + esc(y) + ' 年: ' + sum.byYear[y] + ' 组</span>';
      }).join(" ");

      return '<div>'
        + '<div style="font-size:13px;font-weight:700;color:var(--emerald);margin-bottom:6px;">' + esc(modeLabel) + '</div>'
        + '<div class="kpi-grid">'
        + '<div class="kpi"><div class="kpi-label">◉ iPhone Live Photos</div><div class="kpi-val" style="color:var(--gold);">' + sum.livePhotoPairs + '</div></div>'
        + '<div class="kpi"><div class="kpi-label">▶ Android 动态照片</div><div class="kpi-val" style="color:var(--emerald);">' + sum.motionPhotos + '</div></div>'
        + '<div class="kpi"><div class="kpi-label">🧹 SHA-256 跳过重复</div><div class="kpi-val" style="color:var(--brand);">' + sum.duplicatesSkipped + '</div></div>'
        + '<div class="kpi"><div class="kpi-label">📷 普通照片 / 微信图</div><div class="kpi-val">' + sum.standardPhotos + '</div></div>'
        + '<div class="kpi"><div class="kpi-label">🎬 独立视频</div><div class="kpi-val">' + sum.videos + '</div></div>'
        + '<div class="kpi"><div class="kpi-label">💾 新增归档体积</div><div class="kpi-val" style="font-size:16px;">' + fmtBytes(sum.bytesToCopy) + '</div></div>'
        + '</div>'
        + (yBadges ? '<div style="margin-top:14px;"><div class="label">按真实拍摄年份分布：</div><div class="pill-row">' + yBadges + '</div></div>' : '')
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
        document.getElementById("reportBox").innerHTML = renderSummaryHtml(res.summary, "✅ 预扫描完成（共发现 " + res.summary.scannedFiles + " 个媒体文件，待归档 " + res.summary.readyUnits + " 组）");
        toast("预扫描完成");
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
        document.getElementById("reportBox").innerHTML = renderSummaryHtml(res.summary, "🎉 归档完成！本次无损写入 " + res.archivedCount + " 组，当前归档库累计 " + res.totalVaultItems + " 组")
          + '<button class="btn btn-brand" style="width:100%;margin-top:12px;" onclick="switchPane(\'gallery\')">🖼️ 立即打开动态时光相册预览 →</button>';
        toast("🎉 已按年份无损归档 " + res.archivedCount + " 组原画！");
      } catch (e) {
        toast("归档失败: " + e.message);
      } finally {
        btn.disabled = false;
      }
    }

    async function runDemoSeed() {
      try {
        var res = await api("/api/demo-seed", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            vaultDir: document.getElementById("vaultInput").value
          })
        });
        document.getElementById("srcInput").value = res.inboxDir;
        document.getElementById("reportBox").innerHTML = renderSummaryHtml(res.archiveResult.summary, "🧪 已生成跨生态测试源并完成归档（含 iPhone JPG/HEIC Live Photo、Android 动态照片、微信 mmexport 时间还原、101APPLE 重复去重）")
          + '<button class="btn btn-brand" style="width:100%;margin-top:12px;" onclick="switchPane(\'gallery\')">🖼️ 查看按年份整理的动态照片 →</button>';
        toast("🧪 体验相册已生成并归档！");
      } catch (e) {
        toast(e.message);
      }
    }

    async function loadGallery() {
      var vault = document.getElementById("vaultInput").value;
      var res = await api("/api/gallery?vault=" + encodeURIComponent(vault));
      STATE.items = res.items || [];
      renderGallery();
    }

    function setGalFilter(kind, val) {
      if (kind === "year") STATE.filterYear = val;
      if (kind === "type") STATE.filterType = val;
      renderGallery();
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

    function renderGallery() {
      var list = STATE.items;
      var yearsMap = {};
      for (var i = 0; i < list.length; i++) {
        yearsMap[list[i].year] = (yearsMap[list[i].year] || 0) + 1;
      }
      var years = Object.keys(yearsMap).sort().reverse();
      var yHtml = '<button class="pill ' + (STATE.filterYear === "all" ? "active" : "") + '" onclick="setGalFilter(\'year\',\'all\')">全部年份 (' + list.length + ')</button>';
      for (var y = 0; y < years.length; y++) {
        var yr = years[y];
        yHtml += '<button class="pill ' + (STATE.filterYear === yr ? "active" : "") + '" onclick="setGalFilter(\'year\',\'' + esc(yr) + '\')">' + esc(yr) + ' 年 (' + yearsMap[yr] + ')</button>';
      }
      document.getElementById("yearPills").innerHTML = yHtml;

      var types = [
        { k: "all", n: "全部类型" },
        { k: "live_photo", n: "◉ iPhone Live Photo" },
        { k: "motion_photo", n: "▶ Android 动态照片" },
        { k: "photo", n: "📷 静态照片" },
        { k: "video", n: "🎬 视频" }
      ];
      var tHtml = "";
      for (var t = 0; t < types.length; t++) {
        tHtml += '<button class="pill ' + (STATE.filterType === types[t].k ? "active" : "") + '" onclick="setGalFilter(\'type\',\'' + types[t].k + '\')">' + types[t].n + '</button>';
      }
      document.getElementById("typePills").innerHTML = tHtml;

      var filtered = list.filter(function(it) {
        if (STATE.filterYear !== "all" && it.year !== STATE.filterYear) return false;
        if (STATE.filterType !== "all" && it.unitType !== STATE.filterType) return false;
        return true;
      });

      var grid = document.getElementById("galleryGrid");
      if (!filtered.length) {
        grid.innerHTML = '<div style="grid-column:1/-1;padding:36px;text-align:center;color:var(--muted);border:1px dashed var(--border);border-radius:12px;">当前筛选下暂无媒体，请先在「导入与按年归档」页执行归档或点击一键体验</div>';
        return;
      }

      var vaultParam = encodeURIComponent(document.getElementById("vaultInput").value);
      var html = "";
      for (var m = 0; m < filtered.length; m++) {
        var item = filtered[m];
        var primaryUrl = "/api/media/file?vault=" + vaultParam + "&rel=" + encodeURIComponent(item.primaryRelPath);
        var motionUrl = "";
        var badge = "";
        if (item.unitType === "live_photo" && item.companionRelPath) {
          motionUrl = "/api/media/file?vault=" + vaultParam + "&rel=" + encodeURIComponent(item.companionRelPath);
          badge = '<span class="badge-live">◉ LIVE</span>';
        } else if (item.unitType === "motion_photo") {
          motionUrl = "/api/media/motion?vault=" + vaultParam + "&id=" + encodeURIComponent(item.id);
          badge = '<span class="badge-motion">▶ MOTION</span>';
        } else if (item.unitType === "video") {
          badge = '<span class="badge-motion" style="color:#38bdf8;border-color:#38bdf8;">🎬 VIDEO</span>';
        }

        var stageInner = "";
        if (item.unitType === "video") {
          stageInner = '<video src="' + primaryUrl + '" preload="metadata" muted playsinline></video>';
        } else if (item.ext === ".heic" || item.ext === ".heif") {
          stageInner = '<div class="heic-fallback"><span style="font-size:26px;">🍏</span><strong>' + esc(item.title + item.ext) + '</strong><span>Apple HEIC 原画' + (motionUrl ? ' · 悬停播实况' : '') + '</span></div>'
            + (motionUrl ? '<video class="hover-vid" src="' + motionUrl + '" preload="metadata" muted loop playsinline></video>' : '');
        } else {
          stageInner = '<img src="' + primaryUrl + '" alt="' + esc(item.title) + '" loading="lazy" />'
            + (motionUrl ? '<video class="hover-vid" src="' + motionUrl + '" preload="metadata" muted loop playsinline></video>' : '');
        }

        html += '<div class="media-card" onmouseenter="startHoverVideo(this)" onmouseleave="stopHoverVideo(this)" onclick="openLightbox(\'' + esc(item.id) + '\')">'
          + '<div class="media-stage">' + badge + stageInner + '</div>'
          + '<div class="media-meta">'
          + '<div class="media-title">' + esc(item.primaryRelPath) + '</div>'
          + '<div class="media-sub"><span>' + esc(item.displayTime.slice(0, 16)) + '</span><span>' + esc(item.model || item.dateSource) + '</span></div>'
          + '</div></div>';
      }
      grid.innerHTML = html;
    }

    function openLightbox(id) {
      var item = null;
      for (var i = 0; i < STATE.items.length; i++) if (STATE.items[i].id === id) item = STATE.items[i];
      if (!item) return;
      var vaultParam = encodeURIComponent(document.getElementById("vaultInput").value);
      var primaryUrl = "/api/media/file?vault=" + vaultParam + "&rel=" + encodeURIComponent(item.primaryRelPath);
      document.getElementById("lbTitle").textContent = item.primaryRelPath + " (" + item.unitType.toUpperCase() + ")";
      var stage = document.getElementById("lbStage");
      if (item.unitType === "live_photo" && item.companionRelPath) {
        var compUrl = "/api/media/file?vault=" + vaultParam + "&rel=" + encodeURIComponent(item.companionRelPath);
        stage.innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;padding:10px;align-items:center;">'
          + (item.ext === ".heic" ? '<div class="heic-fallback" style="padding:36px;">🍏 已归档无损 HEIC 原片<br/><code>' + esc(item.primaryRelPath) + '</code></div>' : '<img src="' + primaryUrl + '" style="max-width:100%;max-height:60vh;margin:0 auto;border-radius:8px;" />')
          + '<video src="' + compUrl + '" controls autoplay loop style="max-width:100%;max-height:60vh;margin:0 auto;border-radius:8px;"></video>'
          + '</div>';
      } else if (item.unitType === "motion_photo") {
        var mUrl = "/api/media/motion?vault=" + vaultParam + "&id=" + encodeURIComponent(item.id);
        stage.innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;padding:10px;align-items:center;">'
          + '<img src="' + primaryUrl + '" style="max-width:100%;max-height:60vh;margin:0 auto;border-radius:8px;" />'
          + '<video src="' + mUrl + '" controls autoplay loop style="max-width:100%;max-height:60vh;margin:0 auto;border-radius:8px;"></video>'
          + '</div>';
      } else if (item.unitType === "video") {
        stage.innerHTML = '<video src="' + primaryUrl + '" controls autoplay style="max-width:100%;max-height:65vh;"></video>';
      } else {
        stage.innerHTML = '<img src="' + primaryUrl + '" style="max-width:100%;max-height:65vh;" />';
      }
      document.getElementById("lbMeta").textContent = "拍摄时间: " + item.displayTime + " (来源: " + item.dateSource + ") · 设备: " + (item.make ? item.make + " " + item.model : "未知") + " · 大小: " + fmtBytes(item.totalBytes);
      document.getElementById("lightboxModal").classList.add("open");
    }

    function closeLightbox() {
      document.getElementById("lbStage").innerHTML = "";
      document.getElementById("lightboxModal").classList.remove("open");
    }

    async function refreshQr(selectedUrl) {
      if (selectedUrl) STATE.selectedLanUrl = selectedUrl;
      var pillsHtml = "";
      for (var i = 0; i < STATE.lanUrls.length; i++) {
        var u = STATE.lanUrls[i];
        pillsHtml += '<button class="pill ' + (STATE.selectedLanUrl === u ? "active" : "") + '" onclick="refreshQr(\'' + esc(u) + '\')">' + esc(u) + '</button>';
      }
      document.getElementById("lanIpPills").innerHTML = pillsHtml;
      var targetUrl = STATE.selectedLanUrl || (window.location.origin + "/mobile");
      document.getElementById("mobileUrlText").textContent = targetUrl;
      var res = await api("/api/qr?text=" + encodeURIComponent(targetUrl));
      document.getElementById("qrBox").innerHTML = res.svg;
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
      var html = "";
      if (res.parentPath !== null && res.parentPath !== undefined) {
        html += '<div class="dir-item" onclick="loadPickerDir(\'' + esc(res.parentPath).replace(/\\/g, "\\\\") + '\')">⬆️ 返回上级目录</div>';
      }
      for (var i = 0; i < res.dirs.length; i++) {
        var d = res.dirs[i];
        html += '<div class="dir-item" onclick="loadPickerDir(\'' + esc(d.path).replace(/\\/g, "\\\\") + '\')">📁 ' + esc(d.name) + '</div>';
      }
      if (!res.dirs.length) {
        html += '<div style="padding:16px;color:var(--muted);font-size:12.5px;">（该目录下无子文件夹，可直接点击右上角「选用此目录」）</div>';
      }
      document.getElementById("pickerList").innerHTML = html;
    }

    function confirmPickedFolder() {
      var chosen = document.getElementById("pickerCurPath").value;
      if (chosen && STATE.pickerTargetId) {
        document.getElementById(STATE.pickerTargetId).value = chosen;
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
  <title>LivePair 手机局域网原画直传</title>
  <style>
    body {
      margin: 0;
      padding: 20px 16px;
      background: #0b1120;
      color: #f8fafc;
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
    }
    .box {
      max-width: 480px;
      margin: 0 auto;
      background: #111827;
      border: 1px solid #283548;
      border-radius: 18px;
      padding: 20px;
      text-align: center;
    }
    .pick-label {
      display: block;
      background: linear-gradient(135deg, #0284c7, #2563eb);
      color: #fff;
      font-weight: 700;
      font-size: 16px;
      padding: 15px;
      border-radius: 13px;
      margin: 18px 0 12px;
      cursor: pointer;
    }
    .bar-bg {
      height: 10px;
      background: #1e293b;
      border-radius: 999px;
      overflow: hidden;
      margin: 12px 0;
      display: none;
    }
    .bar-fill {
      height: 100%;
      width: 0%;
      background: #10b981;
      transition: width 0.15s;
    }
    .status { font-size: 13.5px; color: #94a3b8; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="box">
    <div style="font-size:32px;">📲</div>
    <h2 style="margin:8px 0 6px;font-size:19px;">家庭局域网原画无损直传</h2>
    <div class="status">直连家里 Windows 电脑 · 不压缩 · 自动按拍摄年份归档去重</div>

    <label class="pick-label">
      📷 选择手机原片 / 视频（可多选）
      <input type="file" id="fileInput" multiple accept="image/*,video/*,.heic,.heif,.mov,.dng" style="display:none;" onchange="uploadSelected(event)" />
    </label>

    <div id="barBg" class="bar-bg"><div id="barFill" class="bar-fill"></div></div>
    <div id="statusText" class="status">支持 iPhone 原画 / Live Photo (.HEIC + .MOV) 与 Android 动态照片</div>
  </div>

  <script>
    async function uploadSelected(ev) {
      var files = ev.target.files;
      if (!files || !files.length) return;
      var total = files.length;
      var barBg = document.getElementById("barBg");
      var barFill = document.getElementById("barFill");
      var st = document.getElementById("statusText");
      barBg.style.display = "block";
      barFill.style.width = "2%";

      var batchId = Date.now().toString(36);
      var uploaded = 0;
      try {
        for (var i = 0; i < total; i++) {
          var f = files[i];
          st.textContent = "正在高速直传 (" + (i + 1) + "/" + total + "): " + f.name;
          var res = await fetch("/api/mobile/upload?batch=" + batchId + "&name=" + encodeURIComponent(f.name) + "&mtime=" + (f.lastModified || Date.now()), {
            method: "POST",
            body: f
          });
          if (!res.ok) throw new Error("上传失败 HTTP " + res.status);
          uploaded++;
          barFill.style.width = Math.round((uploaded / total) * 90) + "%";
        }
        st.textContent = "正在按 EXIF 拍摄年份配对归档与 SHA-256 去重...";
        var commitRes = await fetch("/api/mobile/commit?batch=" + batchId, { method: "POST" });
        var data = await commitRes.json();
        barFill.style.width = "100%";
        st.innerHTML = "✅ <strong>全部完成！</strong><br/>成功按年份归档 <strong>" + data.archivedCount + "</strong> 组原画（含实况配对 " + data.summary.livePhotoPairs + " 组，自动跳过重复 " + data.summary.duplicatesSkipped + " 组）";
      } catch (err) {
        st.textContent = "❌ 出错: " + err.message;
      }
      ev.target.value = "";
    }
  </script>
</body>
</html>`;
