export const CINEMA_STUDIO_HTML = String.raw`<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AI 二次元主线动漫剧场 & 家庭影院工作台 — 角色声优配音 · RPG主线任务 · 照片次元破壁</title>
  <style>
    :root {
      --bg: #050811;
      --panel: #0f172a;
      --panel-2: #1e293b;
      --border: #283548;
      --text: #f8fafc;
      --muted: #94a3b8;
      --brand: #38bdf8;
      --rose: #f472b6;
      --gold: #fbbf24;
      --emerald: #10b981;
      --purple: #a855f7;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: radial-gradient(circle at 50% 0%, #1a1443 0%, var(--bg) 55%);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
      min-height: 100vh;
    }
    .topbar {
      position: sticky;
      top: 0;
      z-index: 40;
      background: rgba(5, 8, 17, 0.92);
      backdrop-filter: blur(14px);
      border-bottom: 1px solid var(--border);
      padding: 12px 22px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 800;
      font-size: 18px;
    }
    .btn {
      border: 1px solid var(--border);
      background: var(--panel-2);
      color: var(--text);
      padding: 8px 14px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: filter 0.15s, transform 0.12s;
    }
    .btn:hover { filter: brightness(1.12); }
    .btn:disabled { opacity: 0.55; cursor: wait; }
    .btn-sm { padding: 5px 10px; font-size: 12px; border-radius: 8px; }
    .btn-purple { background: linear-gradient(135deg, #7c3aed, #db2777); border-color: #9333ea; color: #fff; }
    .btn-brand { background: linear-gradient(135deg, #0284c7, #2563eb); border-color: #0284c7; color: #fff; }
    .btn-emerald { background: linear-gradient(135deg, #059669, #0d9488); border-color: #059669; color: #fff; }
    .btn-gold { background: linear-gradient(135deg, #d97706, #db2777); border-color: #f59e0b; color: #fff; }
    .btn-rose { background: rgba(244, 63, 94, 0.15); border-color: rgba(244, 63, 94, 0.5); color: #fda4af; }
    .container {
      max-width: 1300px;
      margin: 0 auto;
      padding: 18px 20px 64px;
    }
    .suite-switcher {
      display: inline-flex;
      background: rgba(15, 23, 42, 0.9);
      border: 1px solid var(--border);
      border-radius: 13px;
      padding: 4px;
      gap: 6px;
      margin-bottom: 16px;
      flex-wrap: wrap;
    }
    .suite-tab {
      border: none;
      background: transparent;
      color: var(--muted);
      padding: 9px 16px;
      border-radius: 9px;
      font-size: 13.5px;
      font-weight: 700;
      cursor: pointer;
    }
    .suite-tab.active {
      background: linear-gradient(135deg, #0284c7, #7c3aed);
      color: #fff;
      box-shadow: 0 4px 16px rgba(124, 58, 237, 0.35);
    }
    .film-tabs {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
      gap: 14px;
      margin-bottom: 18px;
    }
    .film-card {
      background: rgba(15, 23, 42, 0.9);
      border: 1.5px solid var(--border);
      border-radius: 16px;
      padding: 16px 18px;
      cursor: pointer;
      transition: transform 0.15s, border-color 0.15s;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .film-card:hover { transform: translateY(-2px); border-color: #475569; }
    .film-card.active {
      border-color: #38bdf8;
      background: linear-gradient(145deg, rgba(14, 165, 233, 0.18), rgba(88, 28, 135, 0.22), rgba(15, 23, 42, 0.96));
      box-shadow: 0 10px 28px rgba(56, 189, 248, 0.18);
    }
    .film-num {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.5px;
      padding: 3px 10px;
      border-radius: 999px;
      background: rgba(56, 189, 248, 0.18);
      color: #bae6fd;
      display: inline-block;
    }
    .film-num.rose {
      background: rgba(244, 114, 182, 0.2);
      color: #fbcfe8;
    }
    .film-title {
      font-size: 17px;
      font-weight: 800;
      margin: 9px 0 5px;
    }
    .film-sub {
      font-size: 12.4px;
      color: var(--muted);
      line-height: 1.48;
      margin-bottom: 12px;
    }
    .film-meta {
      font-size: 11.8px;
      color: #cbd5e1;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid rgba(40, 53, 72, 0.55);
      padding-top: 9px;
      gap: 8px;
      flex-wrap: wrap;
    }
    .wife-coop-banner {
      background: linear-gradient(135deg, rgba(131, 24, 67, 0.45), rgba(49, 46, 129, 0.55));
      border: 1px solid rgba(244, 114, 182, 0.55);
      border-radius: 15px;
      padding: 14px 18px;
      margin-bottom: 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
    }
    .theater-wrap {
      background: #03060c;
      border: 1px solid #283548;
      border-radius: 18px;
      overflow: hidden;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.65);
      margin-bottom: 24px;
    }
    .theater-bar {
      padding: 12px 18px;
      background: rgba(15, 23, 42, 0.95);
      border-bottom: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
    }
    .screen-stage {
      position: relative;
      width: 100%;
      aspect-ratio: 16 / 9;
      max-height: 72vh;
      background: #000;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    video#mp4Player {
      width: 100%;
      height: 100%;
      object-fit: contain;
      background: #000;
    }
    #liveStage {
      display: none;
      position: absolute;
      inset: 0;
      overflow: hidden;
      background: #070d19;
    }
    .live-bg-blur {
      position: absolute;
      inset: -30px;
      background-size: cover;
      background-position: center;
      filter: blur(26px) brightness(0.42);
      transform: scale(1.1);
    }
    .live-fg-img {
      position: absolute;
      inset: 22px 48px 150px;
      width: calc(100% - 96px);
      height: calc(100% - 172px);
      object-fit: contain;
      image-orientation: from-image;
      filter: drop-shadow(0 16px 36px rgba(0,0,0,0.75));
      animation: kbZoomIn 5.5s ease-out forwards;
    }
    @keyframes kbZoomIn {
      from { transform: scale(1.0); }
      to { transform: scale(1.07); }
    }
    .vn-quest-box {
      position: absolute;
      top: 20px;
      left: 24px;
      background: rgba(8, 13, 27, 0.86);
      border: 1.5px solid rgba(56, 189, 248, 0.78);
      border-left: 6px solid #38bdf8;
      border-radius: 12px;
      padding: 8px 15px;
      max-width: 440px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.55);
    }
    .vn-unlock-toast {
      position: absolute;
      top: 20px;
      right: 24px;
      background: linear-gradient(135deg, rgba(45, 30, 8, 0.92), rgba(20, 25, 45, 0.92));
      border: 1.5px solid #fbbf24;
      border-radius: 12px;
      padding: 8px 15px;
      color: #fef3c7;
      font-size: 13px;
      font-weight: 700;
      box-shadow: 0 8px 24px rgba(0,0,0,0.55);
    }
    .vn-dialogue-bar {
      position: absolute;
      left: 36px;
      right: 36px;
      bottom: 18px;
      min-height: 122px;
      background: rgba(7, 11, 24, 0.9);
      border: 1.5px solid rgba(56, 189, 248, 0.75);
      border-radius: 16px;
      padding: 14px 20px;
      display: flex;
      gap: 16px;
      align-items: center;
      box-shadow: 0 14px 36px rgba(0,0,0,0.75);
    }
    .vn-avatar {
      width: 84px;
      height: 84px;
      border-radius: 50%;
      border: 2.5px solid #38bdf8;
      object-fit: cover;
      flex-shrink: 0;
      background: #0f172a;
    }
    .slide-list {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
      gap: 12px;
    }
    .slide-card {
      background: rgba(15, 23, 42, 0.93);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 12px;
      display: flex;
      gap: 12px;
      align-items: flex-start;
    }
    .slide-thumb {
      width: 96px;
      height: 96px;
      border-radius: 10px;
      overflow: hidden;
      background: #050811;
      border: 1px solid #334155;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      font-size: 11.5px;
      color: var(--gold);
      text-align: center;
      position: relative;
    }
    .slide-thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      image-orientation: from-image;
    }
    .input, .select, .textarea {
      background: #070c18;
      border: 1px solid var(--border);
      color: var(--text);
      padding: 6px 9px;
      border-radius: 8px;
      font-size: 12.2px;
      width: 100%;
      font-family: inherit;
    }
    .textarea {
      resize: vertical;
      min-height: 48px;
      line-height: 1.45;
    }
    .modal-bg {
      position: fixed;
      inset: 0;
      z-index: 80;
      background: rgba(3, 7, 18, 0.88);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .modal-bg.open { display: flex; }
    .modal-box {
      width: 100%;
      max-width: 920px;
      max-height: 88vh;
      overflow-y: auto;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 18px;
    }
    .picker-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(135px, 1fr));
      gap: 10px;
      margin-top: 12px;
    }
    .picker-item {
      border: 1.5px solid #334155;
      border-radius: 10px;
      overflow: hidden;
      cursor: pointer;
      background: #050811;
    }
    .picker-item:hover { border-color: var(--brand); }
    .picker-item img {
      width: 100%;
      height: 115px;
      object-fit: cover;
      image-orientation: from-image;
      display: block;
    }
    .toast {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 120;
      background: #7c3aed;
      color: #fff;
      padding: 11px 18px;
      border-radius: 10px;
      font-size: 13.5px;
      font-weight: 600;
      display: none;
      box-shadow: 0 10px 30px rgba(0,0,0,0.5);
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="brand">
      <span style="font-size:22px;">⚔️</span>
      <span>AI 二次元主线动漫番剧剧场 & 导演工作台</span>
      <span style="font-size:11.5px;color:#bae6fd;background:rgba(56,189,248,0.16);padding:2px 10px;border-radius:999px;">动漫人物立绘 × RPG主线任务 × 中文声优配音 × 照片次元破壁</span>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <a class="btn btn-gold" href="/">📲 去导入老婆手机照片</a>
      <a class="btn btn-emerald" href="/medical">🏥 家庭病历档案</a>
      <a class="btn" href="/">🔙 返回相册总库</a>
    </div>
  </header>

  <main class="container">
    <!-- Suite Switcher: Default = 2D Anime Story Series, Secondary = Classic Documentary Montage -->
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
      <div class="suite-switcher">
        <button id="suiteAnimeBtn" class="suite-tab active" onclick="switchSuite('anime')">🌟 二次元主线动漫番剧（带角色声优配音 + RPG任务剧情）</button>
        <button id="suiteClassicBtn" class="suite-tab" onclick="switchSuite('classic')">🎞️ 经典纪实音乐纪念册（3部 1080p 纯享短片）</button>
      </div>
    </div>

    <!-- Wife Photos Expansion Callout (Shown in Anime Suite) -->
    <div id="wifeExpandBanner" class="wife-coop-banner">
      <div>
        <div style="font-size:14.5px;font-weight:800;color:#fbcfe8;">💞 第二季双人副本预告 · 支持随时导入老婆照片无缝续写更新！</div>
        <div style="font-size:12.4px;color:#e2e8f0;margin-top:3px;">
          第一季已根据你目前上传的照片完成动漫化剧情编排与中文声优配音成片；等你后面把老婆手机里的照片导入相册总库后，点击右侧按钮即可一键融合双视角照片生成第二季完整动漫番剧！
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <a class="btn btn-sm" href="/">📲 扫码/无线导入老婆照片</a>
        <button id="expandWifeBtn" class="btn btn-sm btn-gold" onclick="expandWifeAnimeSeason()">✨ 已导入老婆照片？一键融合并合成第二季动漫大片</button>
      </div>
    </div>

    <!-- Episode / Film Selector Cards -->
    <div id="filmTabs" class="film-tabs"></div>

    <!-- Main 16:9 Cinema Stage -->
    <div class="theater-wrap">
      <div class="theater-bar">
        <div>
          <strong id="nowPlayingTitle" style="font-size:16px;">正在加载动漫番剧...</strong>
          <span id="nowPlayingMeta" style="font-size:12px;color:var(--muted);margin-left:10px;"></span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-sm btn-brand" id="modeMp4Btn" onclick="setPlayMode('mp4')">🎬 播放 1080p 声优配音成片</button>
          <button class="btn btn-sm" id="modeLiveBtn" onclick="setPlayMode('live')">🎮 网页 RPG 视觉小说预览</button>
          <a id="downloadMp4Btn" class="btn btn-sm btn-emerald" href="#" download>📥 下载 1080p MP4 (发微信/投屏电视)</a>
          <button class="btn btn-sm btn-purple" id="rerenderBtn" onclick="triggerRerender()">⚡ 重新配音并合成 1080p MP4</button>
        </div>
      </div>

      <div id="renderProgBanner" style="display:none;padding:11px 18px;background:#1e1b4b;border-bottom:1px solid #4c1d95;font-size:13px;color:#e9d5ff;">
        <span id="renderProgText">⚡ 正在后台录制中文角色声优配音、渲染二次元动漫破壁转场与王道弦乐 BGM...</span>
      </div>

      <div class="screen-stage">
        <video id="mp4Player" controls playsinline preload="metadata"></video>
        <div id="liveStage"></div>
      </div>
    </div>

    <!-- Editable Director Storyboard -->
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
      <div>
        <strong id="editorHeading" style="font-size:16.5px;">🎮 动漫剧本 · 主线任务 HUD · 角色声优台词编辑器</strong>
        <div id="editorSubheading" style="font-size:12.2px;color:var(--muted);margin-top:2px;">
          随时修改每个镜头的角色名字、主线任务标题、成就弹窗或配音台词，保存后点「重新配音并合成 1080p MP4」即可自动重录语音生成新番剧！
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-sm" onclick="addChapterSlide()">➕ 插入新篇章幕卡</button>
        <button class="btn btn-sm btn-brand" onclick="openPhotoPicker(-1)">➕ 从相册选图插入破壁剧情镜头</button>
        <button class="btn btn-sm btn-emerald" onclick="saveCurrentEdits()">💾 保存剧本与台词修改</button>
      </div>
    </div>

    <div id="storyboardGrid" class="slide-list"></div>
  </main>

  <!-- Vault Photo Picker Modal -->
  <div id="pickerModal" class="modal-bg" onclick="if(event.target===this)closePicker()">
    <div class="modal-box">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;">
        <strong>🖼️ 从家庭相册总库挑选记忆照片（自动生成 2D 动漫彩绘 ➔ 真相破壁转场）</strong>
        <button class="btn btn-sm" onclick="closePicker()">✕ 关闭</button>
      </div>
      <div style="display:flex;gap:8px;">
        <input id="pickerSearch" class="input" placeholder="输入年份、城市或关键词（如 2026 / 厦门 / 甘孜 / 普吉岛 / 婚礼）..." onkeydown="if(event.key==='Enter')searchVaultPhotos()" />
        <button class="btn btn-sm btn-brand" onclick="searchVaultPhotos()">🔍 搜索照片</button>
      </div>
      <div id="pickerGrid" class="picker-grid"></div>
    </div>
  </div>

  <div id="toast" class="toast"></div>

  <script>
    var CIN = {
      suite: "anime", // 'anime' | 'classic'
      animeEpisodes: [],
      classicFilms: [],
      activeIdx: 0,
      mode: "mp4",
      liveTimer: null,
      liveSlideIdx: 0,
      pickerTargetSlideIdx: -1
    };

    function esc(s) {
      return String(s == null ? "" : s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function toast(msg) {
      var el = document.getElementById("toast");
      el.textContent = msg;
      el.style.display = "block";
      clearTimeout(window.__ctt);
      window.__ctt = setTimeout(function() { el.style.display = "none"; }, 3800);
    }

    function resolveMediaUrl(relOrAsset) {
      if (!relOrAsset) return "";
      if (relOrAsset.indexOf("/") === -1 && relOrAsset.indexOf("\\") === -1) {
        return "/api/media/file?rel=" + encodeURIComponent(".livepair/anime-assets/" + relOrAsset);
      }
      return "/api/media/file?rel=" + encodeURIComponent(relOrAsset);
    }

    async function loadAllStores() {
      var [aRes, cRes] = await Promise.all([
        fetch("/api/cinema/anime/store"),
        fetch("/api/cinema/store")
      ]);
      var aJson = await aRes.json();
      var cJson = await cRes.json();
      CIN.animeEpisodes = (aJson.store && aJson.store.episodes) || [];
      CIN.classicFilms = (cJson.store && cJson.store.films) || [];
      renderTabs();
      selectItem(CIN.activeIdx);
    }

    function switchSuite(suite) {
      stopLivePreview();
      CIN.suite = suite;
      CIN.activeIdx = 0;
      document.getElementById("suiteAnimeBtn").className = "suite-tab " + (suite === "anime" ? "active" : "");
      document.getElementById("suiteClassicBtn").className = "suite-tab " + (suite === "classic" ? "active" : "");
      document.getElementById("wifeExpandBanner").style.display = suite === "anime" ? "flex" : "none";
      renderTabs();
      selectItem(0);
    }

    function currentList() {
      return CIN.suite === "anime" ? CIN.animeEpisodes : CIN.classicFilms;
    }

    function renderTabs() {
      var list = currentList();
      var html = "";
      if (CIN.suite === "anime") {
        for (var i = 0; i < list.length; i++) {
          var ep = list[i];
          var mb = ep.mp4SizeBytes ? (ep.mp4SizeBytes / (1024 * 1024)).toFixed(1) + " MB" : "";
          var scCount = ep.scenes ? ep.scenes.length : 0;
          var isPendingWife = ep.status === "awaiting_wife_photos" && !ep.mp4Exists;
          html += '<div class="film-card ' + (CIN.activeIdx === i ? "active" : "") + '" onclick="selectItem(' + i + ')">'
            + '<div>'
            + '<span class="film-num ' + (i === 1 ? "rose" : "") + '">' + esc(ep.seasonLabel || ("动漫番剧 #" + (i + 1))) + '</span>'
            + '<div class="film-title">' + esc(ep.title) + '</div>'
            + '<div class="film-sub">' + esc(ep.subtitle || "") + '</div>'
            + '</div>'
            + '<div class="film-meta">'
            + '<span>⚔️ ' + scCount + ' 幕剧情分镜 · 中文角色配音</span>'
            + '<strong>' + (ep.mp4Exists ? "✅ 1080p 番剧成片 (" + mb + ")" : (isPendingWife ? "💞 待导入老婆照片一键生成" : "⚡ 点击合成 MP4")) + '</strong>'
            + '</div></div>';
        }
      } else {
        var labels = ["经典纯享 01 · 个人纪实篇", "经典纯享 02 · 双人山海篇", "经典纯享 03 · 宝贝成长篇"];
        for (var j = 0; j < list.length; j++) {
          var f = list[j];
          var fmb = f.mp4SizeBytes ? (f.mp4SizeBytes / (1024 * 1024)).toFixed(1) + " MB" : "待渲染";
          html += '<div class="film-card ' + (CIN.activeIdx === j ? "active" : "") + '" onclick="selectItem(' + j + ')">'
            + '<div>'
            + '<span class="film-num">' + esc(labels[j] || ("短片 " + (j + 1))) + '</span>'
            + '<div class="film-title">' + esc(f.title) + '</div>'
            + '<div class="film-sub">' + esc(f.subtitle || "") + '</div>'
            + '</div>'
            + '<div class="film-meta"><span>🎞️ ' + (f.slides ? f.slides.length : 0) + ' 个镜头</span><strong>' + (f.mp4Exists ? "✅ 1080p MP4 (" + fmb + ")" : "⚡ 点击渲染") + '</strong></div>'
            + '</div>';
        }
      }
      document.getElementById("filmTabs").innerHTML = html;
    }

    function selectItem(idx) {
      stopLivePreview();
      var list = currentList();
      if (idx >= list.length) idx = 0;
      CIN.activeIdx = idx;
      renderTabs();
      var item = list[idx];
      if (!item) return;

      document.getElementById("nowPlayingTitle").textContent = (CIN.suite === "anime" ? "⚔️ " : "🎬 ") + item.title;
      document.getElementById("nowPlayingMeta").textContent = "本地路径: vault/" + item.mp4RelPath;

      var mp4Url = "/api/media/file?rel=" + encodeURIComponent(item.mp4RelPath) + "&v=" + encodeURIComponent(item.mp4UpdatedAt || Date.now());
      var dlBtn = document.getElementById("downloadMp4Btn");
      dlBtn.href = mp4Url;
      dlBtn.setAttribute("download", item.mp4FileName);
      dlBtn.style.display = item.mp4Exists ? "inline-flex" : "none";

      if (item.mp4Exists && CIN.mode === "mp4") {
        showMp4Stage(mp4Url);
      } else {
        setPlayMode(item.mp4Exists ? "mp4" : "live");
      }
      renderStoryboard();
    }

    function showMp4Stage(url) {
      stopLivePreview();
      document.getElementById("liveStage").style.display = "none";
      var vid = document.getElementById("mp4Player");
      vid.style.display = "block";
      if (vid.getAttribute("data-src") !== url) {
        vid.setAttribute("data-src", url);
        vid.src = url;
      }
    }

    function setPlayMode(m) {
      CIN.mode = m;
      document.getElementById("modeMp4Btn").className = "btn btn-sm " + (m === "mp4" ? "btn-brand" : "");
      document.getElementById("modeLiveBtn").className = "btn btn-sm " + (m === "live" ? "btn-brand" : "");
      var item = currentList()[CIN.activeIdx];
      if (!item) return;
      if (m === "mp4" && item.mp4Exists) {
        var mp4Url = "/api/media/file?rel=" + encodeURIComponent(item.mp4RelPath) + "&v=" + encodeURIComponent(item.mp4UpdatedAt || Date.now());
        showMp4Stage(mp4Url);
      } else {
        var vid = document.getElementById("mp4Player");
        vid.pause();
        vid.style.display = "none";
        startLivePreview();
      }
    }

    function startLivePreview() {
      stopLivePreview();
      var stage = document.getElementById("liveStage");
      stage.style.display = "block";
      CIN.liveSlideIdx = 0;
      showLiveSlide();
    }

    function showLiveSlide() {
      var item = currentList()[CIN.activeIdx];
      if (!item) return;
      var stage = document.getElementById("liveStage");

      if (CIN.suite === "anime") {
        var scenes = item.scenes || [];
        if (!scenes.length) return;
        var sc = scenes[CIN.liveSlideIdx % scenes.length];
        if (sc.kind === "act_card") {
          var bgUrl = sc.bgArt ? resolveMediaUrl(sc.bgArt) : "";
          stage.innerHTML = (bgUrl ? '<div class="live-bg-blur" style="background-image:url(\'' + bgUrl + '\')"></div>' : '')
            + '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:36px;background:rgba(5,8,18,0.68);">'
            + '<div style="font-size:13px;font-weight:800;color:#fbbf24;letter-spacing:1.5px;margin-bottom:12px;">✦ ' + esc(sc.actNum || "") + ' ✦</div>'
            + '<div style="font-size:34px;font-weight:900;margin-bottom:14px;">' + esc(sc.title || "") + '</div>'
            + '<div style="font-size:16px;color:#cbd5e1;max-width:720px;">' + esc(sc.questDesc || "") + '</div>'
            + (item.status === "awaiting_wife_photos" && !item.mp4Exists
                ? '<button class="btn btn-gold" style="margin-top:22px;" onclick="expandWifeAnimeSeason()">✨ 立即扫描相册融合生成第二季动漫大片</button>'
                : '')
            + '</div>';
        } else {
          var artOrPhoto = resolveMediaUrl(sc.artFile || sc.relPath || "");
          var avUrl = resolveMediaUrl(sc.avatar || "avatar_protagonist.jpg");
          stage.innerHTML = '<div class="live-bg-blur" style="background-image:url(\'' + artOrPhoto + '\')"></div>'
            + '<img class="live-fg-img" src="' + artOrPhoto + '" />'
            + (sc.questTitle ? '<div class="vn-quest-box"><div style="font-size:11.5px;color:#fbbf24;font-weight:800;">' + esc(sc.questTag || "⚔️ 主线任务") + (sc.levelBadge ? " · " + esc(sc.levelBadge) : "") + '</div><div style="font-size:14.5px;font-weight:800;margin-top:3px;">' + esc(sc.questTitle) + '</div></div>' : '')
            + (sc.unlockBanner ? '<div class="vn-unlock-toast">🏆 ' + esc(sc.unlockBanner) + '</div>' : '')
            + '<div class="vn-dialogue-bar">'
            + '<img class="vn-avatar" src="' + avUrl + '" />'
            + '<div style="flex:1;">'
            + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">'
            + '<span style="background:#0284c7;color:#fff;font-size:12px;font-weight:800;padding:2px 11px;border-radius:999px;">' + esc(sc.speaker || "主角") + '</span>'
            + '<span style="font-size:12px;color:#7dd3fc;">' + esc(sc.memoryStamp || "") + '</span>'
            + '</div>'
            + '<div style="font-size:16.5px;font-weight:700;line-height:1.45;">「' + esc(sc.dialogue || "") + '」</div>'
            + '</div></div>';
        }
        var durA = Math.round(Number(sc.durationSec || 5.2) * 1000);
        CIN.liveTimer = setTimeout(function() {
          CIN.liveSlideIdx = (CIN.liveSlideIdx + 1) % scenes.length;
          showLiveSlide();
        }, durA);
      } else {
        var slides = item.slides || [];
        if (!slides.length) return;
        var s = slides[CIN.liveSlideIdx % slides.length];
        if (s.kind === "chapter") {
          stage.innerHTML = '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:36px;">'
            + '<div style="font-size:13px;font-weight:800;color:#38bdf8;margin-bottom:12px;">' + esc(s.kicker || "") + '</div>'
            + '<div style="font-size:34px;font-weight:900;margin-bottom:14px;">' + esc(s.title || "") + '</div>'
            + '<div style="font-size:16px;color:#cbd5e1;">' + esc(s.subtitle || "") + '</div>'
            + '</div>';
        } else {
          var imgUrl = resolveMediaUrl(s.relPath || "");
          stage.innerHTML = '<div class="live-bg-blur" style="background-image:url(\'' + imgUrl + '\')"></div>'
            + '<img class="live-fg-img" style="inset:28px 60px 92px;height:calc(100% - 120px);" src="' + imgUrl + '" />'
            + '<div style="position:absolute;left:0;right:0;bottom:0;padding:26px;background:linear-gradient(to top,rgba(3,6,14,0.92),transparent);text-align:center;">'
            + '<div style="font-size:20px;font-weight:800;">' + esc(s.caption || "") + '</div>'
            + (s.subCaption ? '<div style="font-size:13.5px;color:#7dd3fc;margin-top:4px;">' + esc(s.subCaption) + '</div>' : '')
            + '</div>';
        }
        CIN.liveTimer = setTimeout(function() {
          CIN.liveSlideIdx = (CIN.liveSlideIdx + 1) % slides.length;
          showLiveSlide();
        }, Math.round(Number(s.durationSec || 4.2) * 1000));
      }
    }

    function stopLivePreview() {
      if (CIN.liveTimer) {
        clearTimeout(CIN.liveTimer);
        CIN.liveTimer = null;
      }
    }

    function renderStoryboard() {
      var item = currentList()[CIN.activeIdx];
      if (!item) return;
      var html = "";

      if (CIN.suite === "anime") {
        var scenes = item.scenes || [];
        for (var i = 0; i < scenes.length; i++) {
          var sc = scenes[i];
          if (sc.kind === "act_card") {
            html += '<div class="slide-card" style="border-color:rgba(251,191,36,0.45);">'
              + '<div class="slide-thumb">⚔️<br/>篇章幕卡<br/>#' + (i + 1) + '</div>'
              + '<div style="flex:1;display:flex;flex-direction:column;gap:6px;">'
              + '<input class="input" value="' + esc(sc.actNum || "") + '" placeholder="篇章编号 (如 ACT I · QUEST 01)" onchange="updateAnimeField(' + i + ',\'actNum\',this.value)" />'
              + '<input class="input" style="font-weight:700;" value="' + esc(sc.title || "") + '" placeholder="篇章主标题" onchange="updateAnimeField(' + i + ',\'title\',this.value)" />'
              + '<input class="input" value="' + esc(sc.questDesc || "") + '" placeholder="主线任务说明" onchange="updateAnimeField(' + i + ',\'questDesc\',this.value)" />'
              + '<div style="display:flex;justify-content:space-between;">'
              + '<button class="btn btn-sm" onclick="moveScene(' + i + ',-1)">↑ 前移</button>'
              + '<button class="btn btn-sm" onclick="moveScene(' + i + ',1)">↓ 后移</button>'
              + '<button class="btn btn-sm btn-rose" onclick="removeScene(' + i + ')">删除</button>'
              + '</div></div></div>';
          } else {
            var tUrl = resolveMediaUrl(sc.relPath || sc.artFile || "");
            var kindBadge = sc.kind === "memory_portal" ? "次元破壁照片" : "2D动漫原画";
            html += '<div class="slide-card">'
              + '<div class="slide-thumb" onclick="openPhotoPicker(' + i + ')" style="cursor:pointer;" title="点击替换此镜头照片">'
              + '<img src="' + tUrl + '" loading="lazy" />'
              + '<span style="position:absolute;bottom:0;left:0;right:0;background:rgba(3,7,18,0.82);font-size:10px;color:#7dd3fc;padding:2px 0;">' + kindBadge + ' #' + (i + 1) + '</span>'
              + '</div>'
              + '<div style="flex:1;display:flex;flex-direction:column;gap:5px;">'
              + '<div style="display:flex;gap:5px;">'
              + '<input class="input" style="width:45%;font-weight:700;" value="' + esc(sc.speaker || "") + '" placeholder="角色名" onchange="updateAnimeField(' + i + ',\'speaker\',this.value)" />'
              + '<select class="select" style="width:55%;" onchange="updateAnimeField(' + i + ',\'voiceRole\',this.value)">'
              + '<option value="male"' + (sc.voiceRole !== "fairy" ? " selected" : "") + '>🎙️ 男主青年声优</option>'
              + '<option value="fairy"' + (sc.voiceRole === "fairy" ? " selected" : "") + '>🧚 星灵少女声优</option>'
              + '</select>'
              + '</div>'
              + '<input class="input" value="' + esc(sc.questTitle || "") + '" placeholder="左上角 RPG 主线任务目标" onchange="updateAnimeField(' + i + ',\'questTitle\',this.value)" />'
              + '<input class="input" value="' + esc(sc.unlockBanner || "") + '" placeholder="右上角金色成就解锁弹窗 (选填)" onchange="updateAnimeField(' + i + ',\'unlockBanner\',this.value)" />'
              + '<textarea class="textarea" placeholder="角色声优配音与对话框台词" onchange="updateAnimeField(' + i + ',\'dialogue\',this.value)">' + esc(sc.dialogue || "") + '</textarea>'
              + '<div style="display:flex;justify-content:space-between;">'
              + '<button class="btn btn-sm" onclick="openPhotoPicker(' + i + ')">🖼️ 换照片</button>'
              + '<button class="btn btn-sm" onclick="moveScene(' + i + ',-1)">↑</button>'
              + '<button class="btn btn-sm" onclick="moveScene(' + i + ',1)">↓</button>'
              + '<button class="btn btn-sm btn-rose" onclick="removeScene(' + i + ')">✕</button>'
              + '</div></div></div>';
          }
        }
      } else {
        var slides = item.slides || [];
        for (var k = 0; k < slides.length; k++) {
          var s = slides[k];
          if (s.kind === "chapter") {
            html += '<div class="slide-card">'
              + '<div class="slide-thumb">🎬<br/>章节卡 #' + (k + 1) + '</div>'
              + '<div style="flex:1;display:flex;flex-direction:column;gap:6px;">'
              + '<input class="input" value="' + esc(s.kicker || "") + '" onchange="updateClassicField(' + k + ',\'kicker\',this.value)" />'
              + '<input class="input" style="font-weight:700;" value="' + esc(s.title || "") + '" onchange="updateClassicField(' + k + ',\'title\',this.value)" />'
              + '<input class="input" value="' + esc(s.subtitle || "") + '" onchange="updateClassicField(' + k + ',\'subtitle\',this.value)" />'
              + '</div></div>';
          } else {
            var cUrl = resolveMediaUrl(s.relPath || "");
            html += '<div class="slide-card">'
              + '<div class="slide-thumb" onclick="openPhotoPicker(' + k + ')" style="cursor:pointer;"><img src="' + cUrl + '" loading="lazy" /></div>'
              + '<div style="flex:1;display:flex;flex-direction:column;gap:6px;">'
              + '<input class="input" value="' + esc(s.badge || "") + '" onchange="updateClassicField(' + k + ',\'badge\',this.value)" />'
              + '<input class="input" style="font-weight:700;" value="' + esc(s.caption || "") + '" onchange="updateClassicField(' + k + ',\'caption\',this.value)" />'
              + '<input class="input" value="' + esc(s.subCaption || "") + '" onchange="updateClassicField(' + k + ',\'subCaption\',this.value)" />'
              + '</div></div>';
          }
        }
      }
      document.getElementById("storyboardGrid").innerHTML = html;
    }

    function updateAnimeField(idx, field, val) {
      var ep = CIN.animeEpisodes[CIN.activeIdx];
      if (ep && ep.scenes[idx]) ep.scenes[idx][field] = val;
    }

    function updateClassicField(idx, field, val) {
      var f = CIN.classicFilms[CIN.activeIdx];
      if (f && f.slides[idx]) f.slides[idx][field] = val;
    }

    function moveScene(idx, delta) {
      var ep = CIN.animeEpisodes[CIN.activeIdx];
      if (!ep) return;
      var target = idx + delta;
      if (target < 0 || target >= ep.scenes.length) return;
      var tmp = ep.scenes[idx];
      ep.scenes[idx] = ep.scenes[target];
      ep.scenes[target] = tmp;
      renderStoryboard();
    }

    function removeScene(idx) {
      var ep = CIN.animeEpisodes[CIN.activeIdx];
      if (!ep) return;
      ep.scenes.splice(idx, 1);
      renderStoryboard();
    }

    function addChapterSlide() {
      if (CIN.suite === "anime") {
        var ep = CIN.animeEpisodes[CIN.activeIdx];
        if (!ep) return;
        ep.scenes.push({
          kind: "act_card",
          actNum: "NEW QUEST · 新篇章",
          title: "新的冒险章节",
          questDesc: "填写这一章的主线任务目标",
          durationSec: 3.4
        });
      } else {
        var f = CIN.classicFilms[CIN.activeIdx];
        if (!f) return;
        f.slides.push({ kind: "chapter", kicker: "NEW CHAPTER", title: "新的篇章", subtitle: "", durationSec: 3.5 });
      }
      renderStoryboard();
      toast("已插入新篇章幕卡（记得点击保存修改）");
    }

    async function saveCurrentEdits() {
      var item = currentList()[CIN.activeIdx];
      if (!item) return;
      var url = CIN.suite === "anime" ? "/api/cinema/anime/save" : "/api/cinema/save";
      var payload = CIN.suite === "anime" ? { episode: item } : { film: item };
      var res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      var j = await res.json();
      if (j.ok) {
        toast("💾 剧本与台词已保存！点击上方「重新配音并合成 1080p MP4」即可更新视频。");
      }
    }

    async function triggerRerender() {
      var item = currentList()[CIN.activeIdx];
      if (!item) return;
      await saveCurrentEdits();
      var btn = document.getElementById("rerenderBtn");
      var banner = document.getElementById("renderProgBanner");
      var txt = document.getElementById("renderProgText");
      btn.disabled = true;
      banner.style.display = "block";
      txt.textContent = CIN.suite === "anime"
        ? "⚡ 正在录制中文角色声优配音、绘制照片二次元动漫彩绘破壁转场并合成 1080p《" + item.title + "》（约需 40~75 秒）..."
        : "⚡ 正在合成 1080p《" + item.title + "》（约需 25~35 秒）...";

      try {
        var url = CIN.suite === "anime" ? "/api/cinema/anime/render" : "/api/cinema/render";
        var payload = CIN.suite === "anime" ? { episodeId: item.id } : { filmId: item.id };
        var res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        var j = await res.json();
        if (!j.ok) throw new Error(j.error || "渲染失败");
        toast("🎉 1080p 动漫大片配音与渲染全部完成！");
        await loadAllStores();
        setPlayMode("mp4");
      } catch (e) {
        toast("渲染提示: " + e.message);
      } finally {
        btn.disabled = false;
        banner.style.display = "none";
      }
    }

    async function expandWifeAnimeSeason() {
      var btn = document.getElementById("expandWifeBtn");
      var banner = document.getElementById("renderProgBanner");
      var txt = document.getElementById("renderProgText");
      btn.disabled = true;
      banner.style.display = "block";
      txt.textContent = "💞 正在扫描相册总库中的老婆/苹果/双人照片，自动编排第二季双人动漫剧情、录制角色声优配音并合成 1080p MP4（约需 45~75 秒）...";

      try {
        var res = await fetch("/api/cinema/anime/expand-wife", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ autoRender: true })
        });
        var j = await res.json();
        if (!j.ok) throw new Error(j.error || "融合更新失败");
        toast("🎉 已融合 " + j.matchedCount + " 张照片并合成第二季《双人副本》1080p 动漫番剧！");
        CIN.suite = "anime";
        CIN.activeIdx = 1;
        await loadAllStores();
        setPlayMode("mp4");
      } catch (e) {
        toast("更新提示: " + e.message);
      } finally {
        btn.disabled = false;
        banner.style.display = "none";
      }
    }

    function openPhotoPicker(slideIdx) {
      CIN.pickerTargetSlideIdx = slideIdx;
      document.getElementById("pickerModal").classList.add("open");
      searchVaultPhotos();
    }

    function closePicker() {
      document.getElementById("pickerModal").classList.remove("open");
    }

    async function searchVaultPhotos() {
      var q = document.getElementById("pickerSearch").value.trim();
      var res = await fetch("/api/gallery?clean=1&q=" + encodeURIComponent(q));
      var j = await res.json();
      var items = (j.items || []).filter(function(it) {
        return it.ext === ".jpg" || it.ext === ".jpeg" || it.ext === ".png";
      }).slice(0, 48);

      var html = "";
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var url = "/api/media/file?rel=" + encodeURIComponent(it.primaryRelPath);
        var badge = ((it.displayTime || "").slice(0, 10) + (it.locationCity ? " · " + it.locationCity : "")).trim();
        html += '<div class="picker-item" data-rel="' + esc(it.primaryRelPath) + '" data-badge="' + esc(badge) + '" onclick="pickVaultPhoto(this.getAttribute(\'data-rel\'), this.getAttribute(\'data-badge\'))">'
          + '<img src="' + url + '" loading="lazy" />'
          + '<div style="padding:4px 6px;font-size:11px;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(badge || it.title) + '</div>'
          + '</div>';
      }
      document.getElementById("pickerGrid").innerHTML = html || '<div style="padding:20px;color:#94a3b8;">未找到匹配照片</div>';
    }

    function pickVaultPhoto(rel, badge) {
      var item = currentList()[CIN.activeIdx];
      if (!item) return;
      if (CIN.suite === "anime") {
        if (CIN.pickerTargetSlideIdx >= 0 && item.scenes[CIN.pickerTargetSlideIdx]) {
          item.scenes[CIN.pickerTargetSlideIdx].kind = "memory_portal";
          item.scenes[CIN.pickerTargetSlideIdx].relPath = rel;
          delete item.scenes[CIN.pickerTargetSlideIdx].artFile;
          if (badge) item.scenes[CIN.pickerTargetSlideIdx].memoryStamp = badge;
        } else {
          item.scenes.splice(Math.max(0, item.scenes.length - 1), 0, {
            kind: "memory_portal",
            relPath: rel,
            avatar: "avatar_protagonist.jpg",
            voiceRole: "male",
            speaker: "主角旁白",
            questTag: "⚔️ 新增记忆支线",
            questTitle: "珍藏新的冒险回忆碎片",
            memoryStamp: badge || "美好瞬间",
            dialogue: "写下这一幕的角色剧情台词，点击重新合成即可自动配音并生成动漫破壁镜头！"
          });
        }
      } else {
        if (CIN.pickerTargetSlideIdx >= 0 && item.slides[CIN.pickerTargetSlideIdx]) {
          item.slides[CIN.pickerTargetSlideIdx].relPath = rel;
        } else {
          item.slides.push({ kind: "photo", relPath: rel, badge: badge || "", caption: "新的温暖记忆", subCaption: "", durationSec: 4.5 });
        }
      }
      closePicker();
      renderStoryboard();
      toast("🖼️ 已选入照片！保存并点击「重新配音并合成 1080p MP4」即可生成动漫破壁镜头。");
    }

    loadAllStores();
  </script>
</body>
</html>`;
