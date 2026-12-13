export const CINEMA_STUDIO_HTML = String.raw`<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AI 家庭记忆短片影院 & 导演工作台 — 1080p MP4 · 实时动画 · 自由换图改词</title>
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
      background: radial-gradient(circle at 50% 0%, #17153b 0%, var(--bg) 52%);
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
      transition: filter 0.15s;
    }
    .btn:hover { filter: brightness(1.12); }
    .btn:disabled { opacity: 0.55; cursor: wait; }
    .btn-sm { padding: 5px 10px; font-size: 12px; border-radius: 8px; }
    .btn-purple { background: linear-gradient(135deg, #7c3aed, #db2777); border-color: #9333ea; color: #fff; }
    .btn-brand { background: linear-gradient(135deg, #0284c7, #2563eb); border-color: #0284c7; color: #fff; }
    .btn-emerald { background: linear-gradient(135deg, #059669, #0d9488); border-color: #059669; color: #fff; }
    .btn-rose { background: rgba(244, 63, 94, 0.15); border-color: rgba(244, 63, 94, 0.5); color: #fda4af; }
    .container {
      max-width: 1280px;
      margin: 0 auto;
      padding: 20px 20px 64px;
    }
    /* Film Selector Cards */
    .film-tabs {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 14px;
      margin-bottom: 20px;
    }
    @media (max-width: 860px) {
      .film-tabs { grid-template-columns: 1fr; }
    }
    .film-card {
      background: rgba(15, 23, 42, 0.9);
      border: 1.5px solid var(--border);
      border-radius: 16px;
      padding: 15px 18px;
      cursor: pointer;
      transition: transform 0.15s, border-color 0.15s;
    }
    .film-card:hover { transform: translateY(-2px); border-color: #475569; }
    .film-card.active {
      border-color: #a855f7;
      background: linear-gradient(145deg, rgba(124, 58, 237, 0.22), rgba(15, 23, 42, 0.95));
      box-shadow: 0 8px 26px rgba(168, 85, 247, 0.18);
    }
    .film-num {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.6px;
      padding: 2px 9px;
      border-radius: 999px;
      background: rgba(168, 85, 247, 0.2);
      color: #e9d5ff;
    }
    .film-title {
      font-size: 16.5px;
      font-weight: 800;
      margin: 8px 0 4px;
    }
    .film-sub {
      font-size: 12.2px;
      color: var(--muted);
      line-height: 1.45;
      margin-bottom: 10px;
    }
    .film-meta {
      font-size: 11.5px;
      color: #cbd5e1;
      display: flex;
      justify-content: space-between;
      border-top: 1px solid rgba(40, 53, 72, 0.55);
      padding-top: 8px;
    }
    /* Theater Screen */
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
      max-height: 70vh;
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
    /* Live Interactive Web Animation Stage */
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
      filter: blur(28px) brightness(0.42);
      transform: scale(1.1);
      transition: background-image 0.6s ease;
    }
    .live-fg-img {
      position: absolute;
      inset: 28px 60px 92px;
      width: calc(100% - 120px);
      height: calc(100% - 120px);
      object-fit: contain;
      image-orientation: from-image;
      filter: drop-shadow(0 16px 36px rgba(0,0,0,0.7));
      animation: kbZoomIn 5s ease-out forwards;
    }
    @keyframes kbZoomIn {
      from { transform: scale(1.0); }
      to { transform: scale(1.09); }
    }
    .live-chapter {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 36px;
      background: radial-gradient(circle at 50% 40%, #1e1b4b 0%, #050811 75%);
    }
    .live-badge {
      position: absolute;
      top: 22px;
      left: 26px;
      background: rgba(12, 18, 32, 0.78);
      border: 1px solid rgba(56, 189, 248, 0.55);
      padding: 6px 15px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 700;
      color: #f8fafc;
    }
    .live-sub-bar {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      padding: 32px 28px 22px;
      background: linear-gradient(to top, rgba(3,6,14,0.92), rgba(3,6,14,0));
      text-align: center;
    }
    /* Director Storyboard */
    .slide-list {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 12px;
    }
    .slide-card {
      background: rgba(15, 23, 42, 0.92);
      border: 1px solid var(--border);
      border-radius: 13px;
      padding: 12px;
      display: flex;
      gap: 12px;
      align-items: flex-start;
    }
    .slide-thumb {
      width: 92px;
      height: 92px;
      border-radius: 9px;
      overflow: hidden;
      background: #050811;
      border: 1px solid #334155;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      color: var(--gold);
      text-align: center;
    }
    .slide-thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      image-orientation: from-image;
    }
    .input, .select {
      background: #070c18;
      border: 1px solid var(--border);
      color: var(--text);
      padding: 7px 10px;
      border-radius: 8px;
      font-size: 12.5px;
      width: 100%;
      font-family: inherit;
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
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="brand">
      <span style="font-size:22px;">🎬</span>
      <span>AI 家庭记忆短片影院 & 导演工作台</span>
      <span style="font-size:11.5px;color:#f9a8d4;background:rgba(236,72,153,0.16);padding:2px 9px;border-radius:999px;">1080p MP4 成片直出 · 支持改词换图重渲染</span>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <a class="btn btn-emerald" href="/medical">🏥 家庭病历档案</a>
      <a class="btn" href="/">🔙 返回相册总库</a>
    </div>
  </header>

  <main class="container">
    <!-- 3 Films Selector -->
    <div id="filmTabs" class="film-tabs"></div>

    <!-- Main 16:9 Cinema Stage -->
    <div class="theater-wrap">
      <div class="theater-bar">
        <div>
          <strong id="nowPlayingTitle" style="font-size:16px;">正在加载影片...</strong>
          <span id="nowPlayingMeta" style="font-size:12px;color:var(--muted);margin-left:10px;"></span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-sm btn-brand" id="modeMp4Btn" onclick="setPlayMode('mp4')">🎞️ 播放 1080p MP4 成片</button>
          <button class="btn btn-sm" id="modeLiveBtn" onclick="setPlayMode('live')">✨ 网页实时交互动画预览</button>
          <a id="downloadMp4Btn" class="btn btn-sm btn-emerald" href="#" download>📥 下载 MP4 (发微信/投屏电视)</a>
          <button class="btn btn-sm btn-purple" id="rerenderBtn" onclick="triggerRerender()">⚡ 重新合成 1080p MP4</button>
        </div>
      </div>

      <div id="renderProgBanner" style="display:none;padding:10px 18px;background:#1e1b4b;border-bottom:1px solid #4c1d95;font-size:13px;color:#e9d5ff;">
        <span id="renderProgText">⚡ 正在后台合成 1080p 高清动画短片与钢琴配乐...</span>
      </div>

      <div class="screen-stage">
        <video id="mp4Player" controls playsinline preload="metadata"></video>
        <div id="liveStage"></div>
      </div>
    </div>

    <!-- Editable Director Storyboard -->
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
      <div>
        <strong style="font-size:16.5px;">🎞️ 导演分镜与旁白台词工作台（随时修改字幕、增删新照片并一键更新 MP4）</strong>
        <div style="font-size:12.2px;color:var(--muted);margin-top:2px;">
          提示：以后宝宝长大了或去了新地方旅游，直接点右侧「从相册添加新镜头」，保存后点上方「重新合成 1080p MP4」即可生成最新纪念大片！
        </div>
      </div>
      <div style="display:flex;gap:8px;">
        <button class="btn btn-sm" onclick="addChapterSlide()">➕ 插入章节标题卡</button>
        <button class="btn btn-sm btn-brand" onclick="openPhotoPicker(-1)">➕ 从相册选图添加新镜头</button>
        <button class="btn btn-sm btn-emerald" onclick="saveCurrentFilmEdits()">💾 保存分镜台词修改</button>
      </div>
    </div>

    <div id="storyboardGrid" class="slide-list"></div>
  </main>

  <!-- Vault Photo Picker Modal -->
  <div id="pickerModal" class="modal-bg" onclick="if(event.target===this)closePicker()">
    <div class="modal-box">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;">
        <strong>🖼️ 从家庭相册总库挑选照片</strong>
        <button class="btn btn-sm" onclick="closePicker()">✕ 关闭</button>
      </div>
      <div style="display:flex;gap:8px;">
        <input id="pickerSearch" class="input" placeholder="输入年份、城市或关键词（如 2026 / 普吉岛 / 厦门 / 甘孜 / 北京）..." onkeydown="if(event.key==='Enter')searchVaultPhotos()" />
        <button class="btn btn-sm btn-brand" onclick="searchVaultPhotos()">🔍 搜索照片</button>
      </div>
      <div id="pickerGrid" class="picker-grid"></div>
    </div>
  </div>

  <div id="toast" class="toast"></div>

  <script>
    var CIN = {
      films: [],
      activeIdx: 0,
      mode: "mp4",
      liveTimer: null,
      liveSlideIdx: 0,
      audioCtx: null,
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
      window.__ctt = setTimeout(function() { el.style.display = "none"; }, 3200);
    }

    async function loadCinema() {
      var res = await fetch("/api/cinema/store");
      var j = await res.json();
      CIN.films = (j.store && j.store.films) || [];
      renderTabs();
      selectFilm(CIN.activeIdx);
    }

    function renderTabs() {
      var html = "";
      var labels = ["第一封 · 关于我的动画", "第二封 · 我和老婆的动画", "第三封 · 我小孩的动画"];
      for (var i = 0; i < CIN.films.length; i++) {
        var f = CIN.films[i];
        var mb = f.mp4SizeBytes ? (f.mp4SizeBytes / (1024 * 1024)).toFixed(1) + " MB" : "待渲染";
        var dur = f.estimatedDurationSec ? (Math.floor(f.estimatedDurationSec / 60) + "分" + (f.estimatedDurationSec % 60) + "秒") : "";
        html += '<div class="film-card ' + (CIN.activeIdx === i ? "active" : "") + '" onclick="selectFilm(' + i + ')">'
          + '<span class="film-num">' + esc(labels[i] || ("短片 " + (i + 1))) + '</span>'
          + '<div class="film-title">' + esc(f.title) + '</div>'
          + '<div class="film-sub">' + esc(f.subtitle || "") + '</div>'
          + '<div class="film-meta"><span>🎞️ ' + (f.slides ? f.slides.length : 0) + ' 个镜头 · 约 ' + dur + '</span><strong>' + (f.mp4Exists ? "✅ 1080p MP4 (" + mb + ")" : "⚡ 点击渲染") + '</strong></div>'
          + '</div>';
      }
      document.getElementById("filmTabs").innerHTML = html;
    }

    function selectFilm(idx) {
      stopLivePreview();
      CIN.activeIdx = idx;
      renderTabs();
      var f = CIN.films[idx];
      if (!f) return;

      document.getElementById("nowPlayingTitle").textContent = "🎬 " + f.title;
      document.getElementById("nowPlayingMeta").textContent = "本地路径: vault/" + f.mp4RelPath;

      var mp4Url = "/api/media/file?rel=" + encodeURIComponent(f.mp4RelPath) + "&v=" + encodeURIComponent(f.mp4UpdatedAt || Date.now());
      var dlBtn = document.getElementById("downloadMp4Btn");
      dlBtn.href = mp4Url;
      dlBtn.setAttribute("download", f.mp4FileName);

      if (f.mp4Exists && CIN.mode === "mp4") {
        showMp4Stage(mp4Url);
      } else {
        setPlayMode(f.mp4Exists ? "mp4" : "live");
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
      var f = CIN.films[CIN.activeIdx];
      if (!f) return;
      if (m === "mp4" && f.mp4Exists) {
        var mp4Url = "/api/media/file?rel=" + encodeURIComponent(f.mp4RelPath) + "&v=" + encodeURIComponent(f.mp4UpdatedAt || Date.now());
        showMp4Stage(mp4Url);
      } else {
        var vid = document.getElementById("mp4Player");
        vid.pause();
        vid.style.display = "none";
        startLivePreview();
      }
    }

    function playGentleWebChord(stepIdx) {
      try {
        if (!CIN.audioCtx) CIN.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        var ctx = CIN.audioCtx;
        if (ctx.state === "suspended") ctx.resume();
        var chords = [[261.63, 329.63, 392.00, 493.88], [220.00, 261.63, 329.63, 392.00], [174.61, 220.00, 261.63, 349.23], [196.00, 246.94, 293.66, 392.00]];
        var notes = chords[stepIdx % chords.length];
        for (var i = 0; i < notes.length; i++) {
          (function(freq, delay) {
            var osc = ctx.createOscillator();
            var gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.value = freq;
            var t0 = ctx.currentTime + delay;
            gain.gain.setValueAtTime(0.001, t0);
            gain.gain.linearRampToValueAtTime(0.035, t0 + 0.08);
            gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 2.4);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t0);
            osc.stop(t0 + 2.5);
          })(notes[i], i * 0.28);
        }
      } catch (e) {}
    }

    function startLivePreview() {
      stopLivePreview();
      var stage = document.getElementById("liveStage");
      stage.style.display = "block";
      CIN.liveSlideIdx = 0;
      showLiveSlide();
    }

    function showLiveSlide() {
      var f = CIN.films[CIN.activeIdx];
      if (!f || !f.slides || !f.slides.length) return;
      var s = f.slides[CIN.liveSlideIdx % f.slides.length];
      var stage = document.getElementById("liveStage");
      playGentleWebChord(CIN.liveSlideIdx);

      if (s.kind === "chapter") {
        stage.innerHTML = '<div class="live-chapter">'
          + '<div style="font-size:13px;font-weight:800;color:#38bdf8;letter-spacing:1.5px;margin-bottom:12px;">' + esc(s.kicker || "") + '</div>'
          + '<div style="font-size:34px;font-weight:900;margin-bottom:14px;">' + esc(s.title || "") + '</div>'
          + '<div style="font-size:16px;color:#cbd5e1;max-width:680px;">' + esc(s.subtitle || "") + '</div>'
          + '</div>';
      } else {
        var imgUrl = "/api/media/file?rel=" + encodeURIComponent(s.relPath || "");
        stage.innerHTML = '<div class="live-bg-blur" style="background-image:url(\'' + imgUrl + '\')"></div>'
          + '<img class="live-fg-img" src="' + imgUrl + '" />'
          + (s.badge ? '<div class="live-badge">📍 ' + esc(s.badge) + '</div>' : '')
          + '<div class="live-sub-bar">'
          + '<div style="font-size:20px;font-weight:800;text-shadow:0 2px 8px #000;">' + esc(s.caption || "") + '</div>'
          + (s.subCaption ? '<div style="font-size:13.5px;color:#7dd3fc;margin-top:4px;">' + esc(s.subCaption) + '</div>' : '')
          + '</div>';
      }

      var durMs = Math.round(Number(s.durationSec || 4.2) * 1000);
      CIN.liveTimer = setTimeout(function() {
        CIN.liveSlideIdx = (CIN.liveSlideIdx + 1) % f.slides.length;
        showLiveSlide();
      }, durMs);
    }

    function stopLivePreview() {
      if (CIN.liveTimer) {
        clearTimeout(CIN.liveTimer);
        CIN.liveTimer = null;
      }
    }

    function renderStoryboard() {
      var f = CIN.films[CIN.activeIdx];
      if (!f) return;
      var slides = f.slides || [];
      var html = "";
      for (var i = 0; i < slides.length; i++) {
        var s = slides[i];
        if (s.kind === "chapter") {
          html += '<div class="slide-card" style="border-color:rgba(168,85,247,0.45);">'
            + '<div class="slide-thumb">🎬<br/>章节卡 #' + (i + 1) + '</div>'
            + '<div style="flex:1;display:flex;flex-direction:column;gap:6px;">'
            + '<input class="input" value="' + esc(s.kicker || "") + '" placeholder="章节眉标" onchange="updateSlideField(' + i + ',\'kicker\',this.value)" />'
            + '<input class="input" style="font-weight:700;" value="' + esc(s.title || "") + '" placeholder="章节主标题" onchange="updateSlideField(' + i + ',\'title\',this.value)" />'
            + '<input class="input" value="' + esc(s.subtitle || "") + '" placeholder="章节副标题" onchange="updateSlideField(' + i + ',\'subtitle\',this.value)" />'
            + '<div style="display:flex;justify-content:space-between;">'
            + '<button class="btn btn-sm" onclick="moveSlide(' + i + ',-1)">↑ 前移</button>'
            + '<button class="btn btn-sm" onclick="moveSlide(' + i + ',1)">↓ 后移</button>'
            + '<button class="btn btn-sm btn-rose" onclick="removeSlide(' + i + ')">删除</button>'
            + '</div></div></div>';
        } else {
          var thumbUrl = "/api/media/file?rel=" + encodeURIComponent(s.relPath || "");
          html += '<div class="slide-card">'
            + '<div class="slide-thumb" onclick="openPhotoPicker(' + i + ')" style="cursor:pointer;" title="点击替换此镜头照片"><img src="' + thumbUrl + '" loading="lazy" /></div>'
            + '<div style="flex:1;display:flex;flex-direction:column;gap:6px;">'
            + '<input class="input" value="' + esc(s.badge || "") + '" placeholder="左上角时间与地点标签" onchange="updateSlideField(' + i + ',\'badge\',this.value)" />'
            + '<input class="input" style="font-weight:700;" value="' + esc(s.caption || "") + '" placeholder="主字幕台词" onchange="updateSlideField(' + i + ',\'caption\',this.value)" />'
            + '<input class="input" value="' + esc(s.subCaption || "") + '" placeholder="副字幕心语" onchange="updateSlideField(' + i + ',\'subCaption\',this.value)" />'
            + '<div style="display:flex;justify-content:space-between;">'
            + '<button class="btn btn-sm" onclick="openPhotoPicker(' + i + ')">🖼️ 换图</button>'
            + '<button class="btn btn-sm" onclick="moveSlide(' + i + ',-1)">↑</button>'
            + '<button class="btn btn-sm" onclick="moveSlide(' + i + ',1)">↓</button>'
            + '<button class="btn btn-sm btn-rose" onclick="removeSlide(' + i + ')">✕</button>'
            + '</div></div></div>';
        }
      }
      document.getElementById("storyboardGrid").innerHTML = html;
    }

    function updateSlideField(idx, field, val) {
      var f = CIN.films[CIN.activeIdx];
      if (f && f.slides[idx]) f.slides[idx][field] = val;
    }

    function moveSlide(idx, delta) {
      var f = CIN.films[CIN.activeIdx];
      if (!f) return;
      var target = idx + delta;
      if (target < 0 || target >= f.slides.length) return;
      var tmp = f.slides[idx];
      f.slides[idx] = f.slides[target];
      f.slides[target] = tmp;
      renderStoryboard();
    }

    function removeSlide(idx) {
      var f = CIN.films[CIN.activeIdx];
      if (!f) return;
      f.slides.splice(idx, 1);
      renderStoryboard();
    }

    function addChapterSlide() {
      var f = CIN.films[CIN.activeIdx];
      if (!f) return;
      f.slides.push({
        kind: "chapter",
        kicker: "NEW CHAPTER",
        title: "新的篇章",
        subtitle: "输入这一章节的温暖寄语",
        durationSec: 3.5
      });
      renderStoryboard();
      toast("已插入新章节卡（记得点击保存修改）");
    }

    async function saveCurrentFilmEdits() {
      var f = CIN.films[CIN.activeIdx];
      if (!f) return;
      var res = await fetch("/api/cinema/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ film: f })
      });
      var j = await res.json();
      if (j.ok) {
        toast("💾 分镜与台词已保存！点击「重新合成 1080p MP4」即可生成最新视频。");
      }
    }

    async function triggerRerender() {
      var f = CIN.films[CIN.activeIdx];
      if (!f) return;
      await saveCurrentFilmEdits();
      var btn = document.getElementById("rerenderBtn");
      var banner = document.getElementById("renderProgBanner");
      var txt = document.getElementById("renderProgText");
      btn.disabled = true;
      banner.style.display = "block";
      txt.textContent = "⚡ 正在调用本机 FFmpeg 渲染《" + f.title + "》1080p 高清动态运镜与立体声钢琴配乐（约需 20~35 秒）...";

      try {
        var res = await fetch("/api/cinema/render", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filmId: f.id })
        });
        var j = await res.json();
        if (!j.ok) throw new Error(j.error || "渲染失败");
        toast("🎉 1080p MP4 短片合成完毕！");
        await loadCinema();
        setPlayMode("mp4");
      } catch (e) {
        toast("渲染出错: " + e.message);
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
      var f = CIN.films[CIN.activeIdx];
      if (!f) return;
      if (CIN.pickerTargetSlideIdx >= 0 && f.slides[CIN.pickerTargetSlideIdx]) {
        f.slides[CIN.pickerTargetSlideIdx].relPath = rel;
        if (badge && !f.slides[CIN.pickerTargetSlideIdx].badge) {
          f.slides[CIN.pickerTargetSlideIdx].badge = badge;
        }
      } else {
        f.slides.splice(Math.max(0, f.slides.length - 1), 0, {
          kind: "photo",
          relPath: rel,
          badge: badge || "美好瞬间",
          caption: "写下这一刻的温暖故事...",
          subCaption: "",
          motion: "zoom_in",
          durationSec: 4.5
        });
      }
      closePicker();
      renderStoryboard();
      toast("🖼️ 已选入照片（点击保存并重新合成 MP4 即可生效）");
    }

    loadCinema();
  </script>
</body>
</html>`;
