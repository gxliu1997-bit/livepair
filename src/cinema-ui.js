export const CINEMA_STUDIO_HTML = String.raw`<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>家庭动漫故事电影院 — 三角色专属剧情 · 夫妻双人自然配音 · 真实拍立得回忆</title>
  <style>
    :root {
      /* Google Material You 3 — Warm Daylight & Botanical Sage Palette */
      --bg: #F7F8F5;
      --surface: #FFFFFF;
      --surface-low: #F0F2EC;
      --surface-mid: #EAECE5;
      --border: #E2E5DD;
      --border-strong: #CBD0C4;

      --ink: #191C19;
      --ink-2: #414842;
      --ink-3: #6E756E;

      --primary: #1B6B50;
      --primary-hover: #14553F;
      --primary-soft: #D8EFE5;
      --primary-on-soft: #0A3928;

      --amber-bg: #FDF1DA;
      --amber-fg: #855100;
      --rose-bg: #FCE9E5;
      --rose-fg: #8F3427;

      --radius-sm: 10px;
      --radius-md: 16px;
      --radius-lg: 22px;
      --shadow-sm: 0 2px 8px rgba(25, 28, 25, 0.05), 0 1px 2px rgba(25, 28, 25, 0.03);
      --shadow-md: 0 12px 32px rgba(25, 28, 25, 0.09), 0 2px 6px rgba(25, 28, 25, 0.04);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--ink);
      font-family: "Google Sans", "HarmonyOS Sans SC", "PingFang SC", "Microsoft YaHei UI", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      min-height: 100vh;
      -webkit-font-smoothing: antialiased;
      line-height: 1.55;
    }
    button, input, select, textarea { font-family: inherit; }
    .topbar {
      position: sticky;
      top: 0;
      z-index: 40;
      background: rgba(247, 248, 245, 0.9);
      backdrop-filter: blur(16px);
      border-bottom: 1px solid var(--border);
    }
    .topbar-inner {
      max-width: 1240px;
      margin: 0 auto;
      padding: 12px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 14px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 11px;
    }
    .brand-mark {
      width: 38px;
      height: 38px;
      border-radius: 12px;
      background: var(--amber-bg);
      color: var(--amber-fg);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 19px;
    }
    .btn {
      border: 1px solid var(--border-strong);
      background: var(--surface);
      color: var(--ink);
      padding: 8px 15px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: background 0.15s, border-color 0.15s;
    }
    .btn:hover { background: var(--surface-low); }
    .btn:disabled { opacity: 0.55; cursor: wait; }
    .btn-sm { padding: 5px 12px; font-size: 12px; }
    .btn-primary { background: var(--primary); border-color: var(--primary); color: #fff; }
    .btn-primary:hover { background: var(--primary-hover); }
    .btn-amber { background: var(--amber-bg); border-color: #E6CB97; color: var(--amber-fg); }
    .btn-amber:hover { background: #FAE8C4; }
    .btn-rose { background: var(--rose-bg); border-color: #F2C6BE; color: var(--rose-fg); }

    .container {
      max-width: 1240px;
      margin: 0 auto;
      padding: 20px 24px 64px;
    }
    .coop-banner {
      background: var(--surface);
      border: 1px solid #E9D5B3;
      border-left: 5px solid #D98A2B;
      border-radius: var(--radius-md);
      padding: 14px 18px;
      margin-bottom: 18px;
      box-shadow: var(--shadow-sm);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
    }
    .film-tabs {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
      gap: 14px;
      margin-bottom: 18px;
    }
    .film-card {
      background: var(--surface);
      border: 1.5px solid var(--border);
      border-radius: var(--radius-md);
      padding: 16px 18px;
      cursor: pointer;
      box-shadow: var(--shadow-sm);
      transition: transform 0.15s, border-color 0.15s;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .film-card:hover { transform: translateY(-2px); border-color: var(--border-strong); }
    .film-card.active {
      border-color: var(--primary);
      background: linear-gradient(180deg, #FFFFFF 0%, #F2F8F4 100%);
      box-shadow: var(--shadow-md);
    }
    .film-tag {
      font-size: 11.5px;
      font-weight: 700;
      padding: 3px 10px;
      border-radius: 999px;
      background: var(--primary-soft);
      color: var(--primary-on-soft);
      display: inline-block;
    }
    .film-tag.rose {
      background: var(--rose-bg);
      color: var(--rose-fg);
    }
    .film-title {
      font-size: 17px;
      font-weight: 700;
      margin: 9px 0 5px;
      color: var(--ink);
    }
    .film-sub {
      font-size: 12.5px;
      color: var(--ink-3);
      margin-bottom: 12px;
    }
    .film-meta {
      font-size: 12px;
      color: var(--ink-2);
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid var(--border);
      padding-top: 9px;
      gap: 8px;
      flex-wrap: wrap;
    }
    .theater-wrap {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      overflow: hidden;
      box-shadow: var(--shadow-md);
      margin-bottom: 26px;
    }
    .theater-bar {
      padding: 12px 20px;
      background: var(--surface);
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
      background: #05060a;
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
      background: #080a10;
      color: #fff;
    }
    .live-bg-img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      animation: gentleDrift 6s ease-out forwards;
    }
    @keyframes gentleDrift {
      from { transform: scale(1.0); }
      to { transform: scale(1.06); }
    }
    .slide-list {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 14px;
    }
    .slide-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 13px;
      box-shadow: var(--shadow-sm);
      display: flex;
      gap: 12px;
      align-items: flex-start;
    }
    .slide-thumb {
      width: 100px;
      height: 100px;
      border-radius: 12px;
      overflow: hidden;
      background: var(--surface-low);
      border: 1px solid var(--border-strong);
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      font-size: 11.5px;
      color: var(--ink-2);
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
      background: var(--bg);
      border: 1px solid var(--border-strong);
      color: var(--ink);
      padding: 6px 10px;
      border-radius: 8px;
      font-size: 12.4px;
      width: 100%;
    }
    .textarea {
      resize: vertical;
      min-height: 54px;
      line-height: 1.5;
    }
    .modal-bg {
      position: fixed;
      inset: 0;
      z-index: 80;
      background: rgba(25, 28, 25, 0.52);
      backdrop-filter: blur(4px);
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
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 20px;
      box-shadow: var(--shadow-md);
    }
    .picker-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(138px, 1fr));
      gap: 10px;
      margin-top: 12px;
    }
    .picker-item {
      border: 1.5px solid var(--border);
      border-radius: 10px;
      overflow: hidden;
      cursor: pointer;
      background: var(--surface-low);
    }
    .picker-item:hover { border-color: var(--primary); }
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
      background: var(--primary);
      color: #fff;
      padding: 12px 20px;
      border-radius: 999px;
      font-size: 13.5px;
      font-weight: 600;
      display: none;
      box-shadow: var(--shadow-md);
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="brand">
        <span class="brand-mark">🎬</span>
        <div>
          <div style="font-size:17px;font-weight:700;">家庭动漫动画片影院 & 台词分镜工作台</div>
          <div style="font-size:11.5px;color:var(--ink-3);">三角色专属 2D 多层动态动画 · 主线 100% 纯动漫演绎 · 片尾真实照片彩蛋回放</div>
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <a class="btn btn-amber" href="/">📲 去导入老婆手机照片</a>
        <a class="btn" href="/medical">🏥 家庭健康档案</a>
        <a class="btn" href="/">🔙 返回相册总库</a>
      </div>
    </div>
  </header>

  <main class="container">
    <div class="coop-banner">
      <div>
        <div style="font-size:14.5px;font-weight:700;color:var(--amber-fg);">🎞️ 支持后续导入老婆手机相册，一键续写双人番外故事</div>
        <div style="font-size:12.5px;color:var(--ink-2);margin-top:2px;">
          正片已围绕「求学岁月 ➔ 陶艺恋爱与厦门看海吃海鲜 ➔ 红底领证与草坪婚礼 ➔ 泰国普吉岛与曼谷坐摩的逛夜市 ➔ 宝贝降临」生成夫妻双人配音动漫电影；后面导入老婆照片后点右侧按钮即可一键融合更新。
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button id="expandWifeBtn" class="btn btn-sm btn-primary" onclick="expandWifeAnimeSeason()">✨ 已导入老婆新照片？一键融合生成番外成片</button>
      </div>
    </div>

    <div id="filmTabs" class="film-tabs"></div>

    <div class="theater-wrap">
      <div class="theater-bar">
        <div>
          <strong id="nowPlayingTitle" style="font-size:15.5px;">正在加载动漫故事电影...</strong>
          <span id="nowPlayingMeta" style="font-size:12px;color:var(--ink-3);margin-left:10px;"></span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-sm btn-primary" id="modeMp4Btn" onclick="setPlayMode('mp4')">🎬 播放 1080p 动漫电影成片</button>
          <button class="btn btn-sm" id="modeLiveBtn" onclick="setPlayMode('live')">🖼️ 分镜画幅快速预览</button>
          <a id="downloadMp4Btn" class="btn btn-sm btn-amber" href="#" download>📥 下载 MP4 (发微信/投屏电视)</a>
          <button class="btn btn-sm" id="rerenderBtn" onclick="triggerRerender()">🔄 重新配音并合成 1080p MP4</button>
        </div>
      </div>

      <div id="renderProgBanner" style="display:none;padding:10px 20px;background:var(--primary-soft);border-bottom:1px solid #B7DEC9;font-size:13px;color:var(--primary-on-soft);font-weight:600;">
        <span id="renderProgText">正在后台录制夫妻双人自然对话配音并合成 1080p 宽银幕动漫电影...</span>
      </div>

      <div class="screen-stage">
        <video id="mp4Player" controls playsinline preload="metadata"></video>
        <div id="liveStage"></div>
      </div>
    </div>

    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
      <div>
        <strong style="font-size:16px;">✍️ 2D 角色动画分镜 · 夫妻双人台词 · 片尾真实照片彩蛋编辑器</strong>
        <div style="font-size:12.3px;color:var(--ink-3);margin-top:2px;">
          主线故事全程为纯享 2D 角色动态动画（不穿插真图打断沉浸感），真实照片统一在片尾彩蛋播放；可随时修改每一幕台词或往片尾追加真实照片。
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-sm" onclick="addChapterSlide()">➕ 插入新章节幕卡</button>
        <button class="btn btn-sm btn-amber" onclick="openPhotoPicker(-1)">➕ 往片尾彩蛋追加真实照片</button>
        <button class="btn btn-sm btn-primary" onclick="saveCurrentEdits()">💾 保存台词与分镜修改</button>
      </div>
    </div>

    <div id="storyboardGrid" class="slide-list"></div>
  </main>

  <div id="pickerModal" class="modal-bg" onclick="if(event.target===this)closePicker()">
    <div class="modal-box">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;">
        <strong>🖼️ 从家庭相册总库挑选真实记忆照片（将在剧情后半段以白边拍立得相纸温暖同框呈现）</strong>
        <button class="btn btn-sm" onclick="closePicker()">✕ 关闭</button>
      </div>
      <div style="display:flex;gap:8px;">
        <input id="pickerSearch" class="input" placeholder="输入年份、城市或关键词（如 厦门 / 普吉岛 / 曼谷 / 2026 / 东山岛）..." onkeydown="if(event.key==='Enter')searchVaultPhotos()" />
        <button class="btn btn-sm btn-primary" onclick="searchVaultPhotos()">🔍 搜索照片</button>
      </div>
      <div id="pickerGrid" class="picker-grid"></div>
    </div>
  </div>

  <div id="toast" class="toast"></div>

  <script>
    var CIN = {
      episodes: [],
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

    async function loadStore() {
      var res = await fetch("/api/cinema/anime/store");
      var j = await res.json();
      CIN.episodes = (j.store && j.store.episodes) || [];
      renderTabs();
      selectItem(CIN.activeIdx);
    }

    function renderTabs() {
      var html = "";
      for (var i = 0; i < CIN.episodes.length; i++) {
        var ep = CIN.episodes[i];
        var mb = ep.mp4SizeBytes ? (ep.mp4SizeBytes / (1024 * 1024)).toFixed(1) + " MB" : "";
        var scCount = ep.scenes ? ep.scenes.length : 0;
        var isPending = ep.status === "awaiting_wife_photos" && !ep.mp4Exists;
        html += '<div class="film-card ' + (CIN.activeIdx === i ? "active" : "") + '" onclick="selectItem(' + i + ')">'
          + '<div>'
          + '<span class="film-tag ' + (i === 1 ? "rose" : "") + '">' + esc(ep.seasonLabel || ("动漫故事 #" + (i + 1))) + '</span>'
          + '<div class="film-title">' + esc(ep.title) + '</div>'
          + '<div class="film-sub">' + esc(ep.subtitle || "") + '</div>'
          + '</div>'
          + '<div class="film-meta">'
          + '<span>🎞️ 共 ' + scCount + ' 幕电影分镜 · 夫妻双人自然配音</span>'
          + '<strong>' + (ep.mp4Exists ? "✅ 1080p 成片已就绪 (" + mb + ")" : (isPending ? "💞 待导入老婆照片一键生成" : "🔄 点击合成 MP4")) + '</strong>'
          + '</div></div>';
      }
      document.getElementById("filmTabs").innerHTML = html;
    }

    function selectItem(idx) {
      stopLivePreview();
      if (idx >= CIN.episodes.length) idx = 0;
      CIN.activeIdx = idx;
      renderTabs();
      var ep = CIN.episodes[idx];
      if (!ep) return;

      document.getElementById("nowPlayingTitle").textContent = "🎬 " + ep.title;
      document.getElementById("nowPlayingMeta").textContent = "本地文件: vault/" + ep.mp4RelPath;

      var mp4Url = "/api/media/file?rel=" + encodeURIComponent(ep.mp4RelPath) + "&v=" + encodeURIComponent(ep.mp4UpdatedAt || Date.now());
      var dlBtn = document.getElementById("downloadMp4Btn");
      dlBtn.href = mp4Url;
      dlBtn.setAttribute("download", ep.mp4FileName);
      dlBtn.style.display = ep.mp4Exists ? "inline-flex" : "none";

      if (ep.mp4Exists && CIN.mode === "mp4") {
        showMp4Stage(mp4Url);
      } else {
        setPlayMode(ep.mp4Exists ? "mp4" : "live");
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
      document.getElementById("modeMp4Btn").className = "btn btn-sm " + (m === "mp4" ? "btn-primary" : "");
      document.getElementById("modeLiveBtn").className = "btn btn-sm " + (m === "live" ? "btn-primary" : "");
      var ep = CIN.episodes[CIN.activeIdx];
      if (!ep) return;
      if (m === "mp4" && ep.mp4Exists) {
        var mp4Url = "/api/media/file?rel=" + encodeURIComponent(ep.mp4RelPath) + "&v=" + encodeURIComponent(ep.mp4UpdatedAt || Date.now());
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
      var ep = CIN.episodes[CIN.activeIdx];
      if (!ep || !ep.scenes || !ep.scenes.length) return;
      var sc = ep.scenes[CIN.liveSlideIdx % ep.scenes.length];
      var stage = document.getElementById("liveStage");
      var isChapter = sc.mode === "chapter_card" || sc.kind === "act_card" || sc.kind === "cinema_chapter";

      if (isChapter) {
        var bgUrl = resolveMediaUrl(sc.bg || sc.bgArt || "");
        stage.innerHTML = (bgUrl ? '<img class="live-bg-img" style="filter:blur(16px) brightness(0.42);" src="' + bgUrl + '" />' : '')
          + '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:36px;">'
          + '<div style="font-size:14px;font-weight:700;color:#fde68a;letter-spacing:1.2px;margin-bottom:10px;">' + esc(sc.kicker || sc.actNum || "") + '</div>'
          + '<div style="font-size:34px;font-weight:800;margin-bottom:14px;">' + esc(sc.title || "") + '</div>'
          + '<div style="font-size:16px;color:#e2e8f0;max-width:700px;">' + esc(sc.desc || sc.questDesc || "") + '</div>'
          + (ep.status === "awaiting_wife_photos" && !ep.mp4Exists
              ? '<button class="btn btn-primary" style="margin-top:22px;" onclick="expandWifeAnimeSeason()">✨ 立即扫描相册融合生成番外动漫成片</button>'
              : '')
          + '</div>';
      } else {
        var artUrl = resolveMediaUrl(sc.bg || sc.photo || sc.pairedAnimeArt || sc.artFile || sc.relPath || "");
        var stLabel = sc.stamp || sc.memoryStamp || "";
        stage.innerHTML = '<img class="live-bg-img" src="' + artUrl + '" />'
          + '<div style="position:absolute;top:0;left:0;right:0;height:34px;background:#04050a;"></div>'
          + '<div style="position:absolute;bottom:0;left:0;right:0;height:34px;background:#04050a;"></div>'
          + (stLabel ? '<div style="position:absolute;top:46px;left:28px;font-size:13px;font-weight:700;text-shadow:0 2px 6px #000;">' + esc(stLabel) + '</div>' : '')
          + '<div style="position:absolute;left:48px;right:48px;bottom:48px;text-align:center;text-shadow:0 2px 10px #000, 0 0 4px #000;">'
          + '<div style="font-size:19px;font-weight:700;line-height:1.5;">' + esc(sc.dialogue || "") + '</div>'
          + '</div>';
      }

      CIN.liveTimer = setTimeout(function() {
        CIN.liveSlideIdx = (CIN.liveSlideIdx + 1) % ep.scenes.length;
        showLiveSlide();
      }, Math.round(Number(sc.durationSec || 5.2) * 1000));
    }

    function stopLivePreview() {
      if (CIN.liveTimer) {
        clearTimeout(CIN.liveTimer);
        CIN.liveTimer = null;
      }
    }

    function renderStoryboard() {
      var ep = CIN.episodes[CIN.activeIdx];
      if (!ep) return;
      var scenes = ep.scenes || [];
      var html = "";

      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var isChapter = sc.mode === "chapter_card" || sc.kind === "act_card" || sc.kind === "cinema_chapter";
        var isEndingPhoto = sc.mode === "ending_real_photo";
        if (isChapter) {
          html += '<div class="slide-card" style="background:var(--surface-low);">'
            + '<div class="slide-thumb">🎬<br/>章节幕卡<br/>#' + (i + 1) + '</div>'
            + '<div style="flex:1;display:flex;flex-direction:column;gap:6px;">'
            + '<input class="input" value="' + esc(sc.kicker || sc.actNum || "") + '" placeholder="章节序号" onchange="updateField(' + i + ',\'kicker\',this.value)" />'
            + '<input class="input" style="font-weight:700;" value="' + esc(sc.title || "") + '" placeholder="章节主标题" onchange="updateField(' + i + ',\'title\',this.value)" />'
            + '<input class="input" value="' + esc(sc.desc || sc.questDesc || "") + '" placeholder="章节导语" onchange="updateField(' + i + ',\'desc\',this.value)" />'
            + '<div style="display:flex;justify-content:space-between;">'
            + '<button class="btn btn-sm" onclick="moveScene(' + i + ',-1)">↑ 前移</button>'
            + '<button class="btn btn-sm" onclick="moveScene(' + i + ',1)">↓ 后移</button>'
            + '<button class="btn btn-sm btn-rose" onclick="removeScene(' + i + ')">删除</button>'
            + '</div></div></div>';
        } else if (isEndingPhoto) {
          var pUrl = resolveMediaUrl(sc.photo || sc.relPath || "");
          html += '<div class="slide-card" style="border-color:#E6CB97;">'
            + '<div class="slide-thumb" onclick="openPhotoPicker(' + i + ')" style="cursor:pointer;" title="点击更换片尾彩蛋真实照片">'
            + '<img src="' + pUrl + '" loading="lazy" />'
            + '<span style="position:absolute;bottom:0;left:0;right:0;background:rgba(133,81,0,0.86);color:#fff;font-size:10px;padding:2px 0;">片尾真照 #' + (i + 1) + '</span>'
            + '</div>'
            + '<div style="flex:1;display:flex;flex-direction:column;gap:6px;">'
            + '<div style="font-size:11.5px;font-weight:700;color:var(--amber-fg);">📸 片尾真实记忆彩蛋（仅在动画正片结束后播放）</div>'
            + '<input class="input" value="' + esc(sc.stamp || "") + '" placeholder="照片底部时间与纪念文字" onchange="updateField(' + i + ',\'stamp\',this.value)" />'
            + '<div style="display:flex;justify-content:space-between;">'
            + '<button class="btn btn-sm" onclick="openPhotoPicker(' + i + ')">🖼️ 换一张照片</button>'
            + '<button class="btn btn-sm" onclick="moveScene(' + i + ',-1)">↑</button>'
            + '<button class="btn btn-sm" onclick="moveScene(' + i + ',1)">↓</button>'
            + '<button class="btn btn-sm btn-rose" onclick="removeScene(' + i + ')">✕</button>'
            + '</div></div></div>';
        } else {
          var animeThumb = resolveMediaUrl(sc.sp1 || sc.bg || sc.pairedAnimeArt || sc.artFile || "");
          var isWife = sc.voiceRole === "wife" || sc.voiceRole === "female";
          var fx = sc.fx || sc.atmosphere || "";
          html += '<div class="slide-card">'
            + '<div class="slide-thumb">'
            + '<img src="' + animeThumb + '" loading="lazy" />'
            + '<span style="position:absolute;bottom:0;left:0;right:0;background:rgba(27,107,80,0.88);color:#fff;font-size:10px;padding:2px 0;">2D 角色动画 #' + (i + 1) + '</span>'
            + '</div>'
            + '<div style="flex:1;display:flex;flex-direction:column;gap:5px;">'
            + '<div style="display:flex;gap:5px;">'
            + '<select class="select" style="width:52%;font-weight:600;" onchange="updateField(' + i + ',\'voiceRole\',this.value)">'
            + '<option value="male"' + (!isWife ? " selected" : "") + '>🎙️ 男主配音 (老公自然男声)</option>'
            + '<option value="wife"' + (isWife ? " selected" : "") + '>🎙️ 女主配音 (老婆温柔女声)</option>'
            + '</select>'
            + '<select class="select" style="width:48%;" onchange="updateField(' + i + ',\'fx\',this.value)">'
            + '<option value="ginkgo"' + (fx === "ginkgo" ? " selected" : "") + '>🍂 金秋飘落银杏</option>'
            + '<option value="sakura"' + (fx === "sakura" ? " selected" : "") + '>🌸 春风漫天花瓣</option>'
            + '<option value="sea_sparkle"' + (fx === "sea_sparkle" ? " selected" : "") + '>🌊 海岸波光星芒</option>'
            + '<option value="warm_bokeh"' + (fx === "warm_bokeh" ? " selected" : "") + '>🏮 暖夜灯火散景</option>'
            + '<option value="speed_bokeh"' + (fx === "speed_bokeh" ? " selected" : "") + '>🏍️ 追风流光残影</option>'
            + '<option value="rain_fan"' + (fx === "rain_fan" ? " selected" : "") + '>🌧️ 夜雨旋转吊扇</option>'
            + '<option value="code_monitors"' + (fx === "code_monitors" ? " selected" : "") + '>💻 动态代码屏幕</option>'
            + '</select>'
            + '</div>'
            + '<input class="input" value="' + esc(sc.stamp || sc.memoryStamp || "") + '" placeholder="左上角场景角标 (如 泰国曼谷 · 晚高峰坐摩的追风)" onchange="updateField(' + i + ',\'stamp\',this.value)" />'
            + '<textarea class="textarea" placeholder="角色动画配音与电影字幕台词" onchange="updateField(' + i + ',\'dialogue\',this.value)">' + esc(sc.dialogue || "") + '</textarea>'
            + '<div style="display:flex;justify-content:space-between;">'
            + '<button class="btn btn-sm" onclick="moveScene(' + i + ',-1)">↑ 前移</button>'
            + '<button class="btn btn-sm" onclick="moveScene(' + i + ',1)">↓ 后移</button>'
            + '<button class="btn btn-sm btn-rose" onclick="removeScene(' + i + ')">✕ 删除</button>'
            + '</div></div></div>';
        }
      }
      document.getElementById("storyboardGrid").innerHTML = html;
    }

    function updateField(idx, field, val) {
      var ep = CIN.episodes[CIN.activeIdx];
      if (ep && ep.scenes[idx]) ep.scenes[idx][field] = val;
    }

    function moveScene(idx, delta) {
      var ep = CIN.episodes[CIN.activeIdx];
      if (!ep) return;
      var target = idx + delta;
      if (target < 0 || target >= ep.scenes.length) return;
      var tmp = ep.scenes[idx];
      ep.scenes[idx] = ep.scenes[target];
      ep.scenes[target] = tmp;
      renderStoryboard();
    }

    function removeScene(idx) {
      var ep = CIN.episodes[CIN.activeIdx];
      if (!ep) return;
      ep.scenes.splice(idx, 1);
      renderStoryboard();
    }

    function addChapterSlide() {
      var ep = CIN.episodes[CIN.activeIdx];
      if (!ep) return;
      ep.scenes.push({
        mode: "chapter_card",
        kicker: "新章节",
        title: "新的动画篇章",
        desc: "写下这一段岁月的导语",
        durationSec: 3.4
      });
      renderStoryboard();
      toast("已插入新章节幕卡");
    }

    async function saveCurrentEdits() {
      var ep = CIN.episodes[CIN.activeIdx];
      if (!ep) return;
      var res = await fetch("/api/cinema/anime/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ episode: ep })
      });
      var j = await res.json();
      if (j.ok) {
        toast("💾 台词与分镜修改已保存！点击「重新配音并合成」即可更新 MP4。");
      }
    }

    async function triggerRerender() {
      var ep = CIN.episodes[CIN.activeIdx];
      if (!ep) return;
      await saveCurrentEdits();
      var btn = document.getElementById("rerenderBtn");
      var banner = document.getElementById("renderProgBanner");
      var txt = document.getElementById("renderProgText");
      btn.disabled = true;
      banner.style.display = "block";
      txt.textContent = "🎬 正在录制修改后的夫妻双人对话语音并渲染 1080p《" + ep.title + "》（未改动台词自动走本地缓存加速）...";

      try {
        var res = await fetch("/api/cinema/anime/render", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ episodeId: ep.id })
        });
        var j = await res.json();
        if (!j.ok) throw new Error(j.error || "合成失败");
        toast("🎉 1080p 动漫故事电影更新完成！");
        await loadStore();
        setPlayMode("mp4");
      } catch (e) {
        toast("合成提示: " + e.message);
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
      txt.textContent = "💞 正在扫描相册中的老婆/苹果/双人照片，自动编排夫妻双人对白番外剧本并合成 1080p 动漫电影...";

      try {
        var res = await fetch("/api/cinema/anime/expand-wife", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ autoRender: true })
        });
        var j = await res.json();
        if (!j.ok) throw new Error(j.error || "融合失败");
        toast("🎉 已融合 " + j.matchedCount + " 张照片并生成双人番外篇 1080p 动漫电影！");
        CIN.activeIdx = 1;
        await loadStore();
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
          + '<div style="padding:4px 6px;font-size:11px;color:var(--ink-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(badge || it.title) + '</div>'
          + '</div>';
      }
      document.getElementById("pickerGrid").innerHTML = html || '<div style="padding:20px;color:var(--ink-3);">未找到匹配照片</div>';
    }

    function pickVaultPhoto(rel, badge) {
      var ep = CIN.episodes[CIN.activeIdx];
      if (!ep) return;
      if (CIN.pickerTargetSlideIdx >= 0 && ep.scenes[CIN.pickerTargetSlideIdx]) {
        ep.scenes[CIN.pickerTargetSlideIdx].mode = "ending_real_photo";
        ep.scenes[CIN.pickerTargetSlideIdx].photo = rel;
        if (badge) ep.scenes[CIN.pickerTargetSlideIdx].stamp = badge;
      } else {
        ep.scenes.push({
          mode: "ending_real_photo",
          photo: rel,
          stamp: badge || "真实岁月记忆",
          durationSec: 2.9
        });
      }
      closePicker();
      renderStoryboard();
      toast("📸 已追加到片尾真实照片彩蛋区！保存并重新合成即可生效。");
    }

    loadStore();
  </script>
</body>
</html>`;
