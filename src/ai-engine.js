import fs from "node:fs";

/**
 * LivePair Local AI Curation, Classification, Event Grouping & Semantic Search Engine.
 * - Layer 1 (0ms, 100% Offline): EXIF GPS reverse-city resolver, Burst/Similar shot folding + Best-Shot picker,
 *   Screenshot & clutter detector, Spatiotemporal Trip/Event auto-album builder, and bilingual NL semantic query engine.
 * - Layer 2 (Local NVIDIA GPU Ollama Vision / Optional BYOK Gemini Vision): Deep pixel scene tagging + in-image OCR.
 */

export const AI_CATEGORIES = {
  live_moments: { key: "live_moments", folder: "实况与动态精选", label: "◉ 实况与动态", en: "Live & Motion" },
  people_family: { key: "people_family", folder: "家庭与日常原片", label: "👨‍👩‍👧 家庭与日常", en: "Family & Daily" },
  travel_scenery: { key: "travel_scenery", folder: "旅行与异地足迹", label: "✈️ 旅行与足迹", en: "Travel & Places" },
  documents_receipts: { key: "documents_receipts", folder: "证件票据与资料", label: "🪪 证件与票据", en: "Docs & Receipts" },
  videos_4k: { key: "videos_4k", folder: "影像与长视频", label: "🎬 视频影像", en: "Videos" },
  screenshots_clutter: { key: "screenshots_clutter", folder: "截图与待筛杂图", label: "🧹 截图与杂图", en: "Screenshots & Clutter" }
};

const CITY_GAZETTEER = [
  { name: "深圳", en: "Shenzhen", lat: 22.5431, lng: 114.0579, rKm: 55 },
  { name: "广州", en: "Guangzhou", lat: 23.1291, lng: 113.2644, rKm: 55 },
  { name: "香港", en: "Hong Kong", lat: 22.3193, lng: 114.1694, rKm: 40 },
  { name: "澳门", en: "Macau", lat: 22.1987, lng: 113.5439, rKm: 22 },
  { name: "北京", en: "Beijing", lat: 39.9042, lng: 116.4074, rKm: 75 },
  { name: "上海", en: "Shanghai", lat: 31.2304, lng: 121.4737, rKm: 65 },
  { name: "杭州", en: "Hangzhou", lat: 30.2741, lng: 120.1551, rKm: 55 },
  { name: "成都", en: "Chengdu", lat: 30.5728, lng: 104.0668, rKm: 60 },
  { name: "重庆", en: "Chongqing", lat: 29.563, lng: 106.5516, rKm: 65 },
  { name: "武汉", en: "Wuhan", lat: 30.5928, lng: 114.3055, rKm: 55 },
  { name: "西安", en: "Xi'an", lat: 34.3416, lng: 108.9398, rKm: 55 },
  { name: "南京", en: "Nanjing", lat: 32.0603, lng: 118.7969, rKm: 50 },
  { name: "苏州", en: "Suzhou", lat: 31.2989, lng: 120.5853, rKm: 45 },
  { name: "长沙", en: "Changsha", lat: 28.2282, lng: 112.9388, rKm: 50 },
  { name: "厦门", en: "Xiamen", lat: 24.4798, lng: 118.0894, rKm: 40 },
  { name: "三亚", en: "Sanya", lat: 18.2528, lng: 109.5119, rKm: 55 },
  { name: "大理", en: "Dali", lat: 25.6065, lng: 100.2676, rKm: 55 },
  { name: "丽江", en: "Lijiang", lat: 26.8721, lng: 100.2299, rKm: 55 },
  { name: "青岛", en: "Qingdao", lat: 36.0671, lng: 120.3826, rKm: 55 },
  { name: "拉萨", en: "Lhasa", lat: 29.6525, lng: 91.1721, rKm: 60 },
  { name: "乌鲁木齐", en: "Urumqi", lat: 43.8256, lng: 87.6168, rKm: 65 },
  { name: "台北", en: "Taipei", lat: 25.033, lng: 121.5654, rKm: 45 },
  { name: "东京", en: "Tokyo", lat: 35.6762, lng: 139.6503, rKm: 65 },
  { name: "大阪", en: "Osaka", lat: 34.6937, lng: 135.5023, rKm: 40 },
  { name: "京都", en: "Kyoto", lat: 35.0116, lng: 135.7681, rKm: 35 },
  { name: "冲绳", en: "Okinawa", lat: 26.2124, lng: 127.6809, rKm: 65 },
  { name: "首尔", en: "Seoul", lat: 37.5665, lng: 126.978, rKm: 55 },
  { name: "新加坡", en: "Singapore", lat: 1.3521, lng: 103.8198, rKm: 40 },
  { name: "曼谷", en: "Bangkok", lat: 13.7563, lng: 100.5018, rKm: 55 },
  { name: "普吉岛", en: "Phuket", lat: 7.8804, lng: 98.3923, rKm: 50 },
  { name: "巴厘岛", en: "Bali", lat: -8.4095, lng: 115.1889, rKm: 70 },
  { name: "吉隆坡", en: "Kuala Lumpur", lat: 3.139, lng: 101.6869, rKm: 50 },
  { name: "悉尼", en: "Sydney", lat: -33.8688, lng: 151.2093, rKm: 60 },
  { name: "伦敦", en: "London", lat: 51.5072, lng: -0.1276, rKm: 60 },
  { name: "巴黎", en: "Paris", lat: 48.8566, lng: 2.3522, rKm: 55 },
  { name: "纽约", en: "New York", lat: 40.7128, lng: -74.006, rKm: 65 },
  { name: "旧金山", en: "San Francisco", lat: 37.7749, lng: -122.4194, rKm: 65 },
  { name: "洛杉矶", en: "Los Angeles", lat: 34.0522, lng: -118.2437, rKm: 75 }
];

function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function resolveLocationCity(gps) {
  if (!gps || typeof gps.lat !== "number" || typeof gps.lng !== "number") return "";
  let best = null;
  let bestDist = Infinity;
  for (const c of CITY_GAZETTEER) {
    const d = haversineKm(gps.lat, gps.lng, c.lat, c.lng);
    if (d <= c.rKm && d < bestDist) {
      best = c;
      bestDist = d;
    }
  }
  if (best) return best.name;
  return `GPS(${gps.lat.toFixed(2)},${gps.lng.toFixed(2)})`;
}

function getSeasonTag(monthNum) {
  if (monthNum >= 3 && monthNum <= 5) return "春天";
  if (monthNum >= 6 && monthNum <= 8) return "夏天";
  if (monthNum >= 9 && monthNum <= 11) return "秋天";
  return "冬天";
}

function getTimeOfDayTag(hour) {
  if (hour === undefined || hour === null) return "";
  if (hour >= 5 && hour < 9) return "清晨";
  if (hour >= 9 && hour < 17) return "白天";
  if (hour >= 17 && hour < 20) return "傍晚";
  return "夜晚";
}

export function analyzeItemOffline(entry) {
  const tags = new Set(Array.isArray(entry.aiTags) ? entry.aiTags : []);
  const titleLow = String(entry.title || "").toLowerCase();
  const albumLow = String(entry.album || "").toLowerCase();
  const ext = String(entry.ext || "").toLowerCase();

  // 1. Location & Time tags
  const city = entry.locationCity || resolveLocationCity(entry.gps);
  if (city) tags.add(city);

  const monthNum = Number(String(entry.yearMonth || "").split("-")[1] || 1);
  tags.add(getSeasonTag(monthNum));
  const hourNum = Number(String(entry.displayTime || "").slice(11, 13));
  if (!Number.isNaN(hourNum)) {
    const tod = getTimeOfDayTag(hourNum);
    if (tod) tags.add(tod);
  }

  // 2. Device & format tags
  if (/apple|iphone|ipad/i.test(`${entry.make} ${entry.model}`)) {
    tags.add("iPhone");
    tags.add("苹果原片");
  } else if (entry.make || entry.model) {
    tags.add("Android");
    tags.add(entry.make || entry.model);
  }

  if (entry.unitType === "live_photo") {
    tags.add("LivePhoto");
    tags.add("实况照片");
  } else if (entry.unitType === "motion_photo") {
    tags.add("MotionPhoto");
    tags.add("动态照片");
  } else if (entry.unitType === "video") {
    tags.add("视频");
    if (entry.totalBytes > 25 * 1024 * 1024) tags.add("高清长视频");
  }

  if (ext === ".dng" || ext === ".cr3" || ext === ".nef" || ext === ".arw") {
    tags.add("RAW原片");
  } else if (ext === ".heic" || ext === ".heif") {
    tags.add("HEIC无损");
  }

  if (entry.isFavorite) {
    tags.add("收藏");
    tags.add("Favorite");
  }
  if (entry.album) tags.add(entry.album);

  // 3. Detect Screenshots, Documents, or Clutter
  const isNamedScreenshot =
    /screenshot|screen_shot|截屏|截图|^scr_/i.test(titleLow) ||
    /截图|screenshot/i.test(albumLow);

  const ratio = entry.width > 0 && entry.height > 0
    ? Math.max(entry.width, entry.height) / Math.min(entry.width, entry.height)
    : 0;
  const isScreenAspectPng = ext === ".png" && !entry.make && ratio >= 1.95 && ratio <= 2.35;
  const isTinySticker =
    entry.unitType === "photo" &&
    !entry.make &&
    !entry.gps &&
    entry.totalBytes > 0 &&
    entry.totalBytes < 32 * 1024 &&
    (entry.width === 0 || Math.max(entry.width, entry.height) <= 512) &&
    !/mmexport|img_|pxl_|dsc/i.test(titleLow);

  const isDocNamed = /身份证|护照|户口|保单|合同|发票|收据|病例|体检|营业执照|passport|invoice|receipt|idcard|doc_/i.test(
    `${entry.title} ${entry.album} ${entry.ocrText || ""} ${entry.aiCaption || ""}`
  );

  // Preserve deep Vision AI category if already vision-classified as documents_receipts
  let aiCategory = entry.aiVisionLockedCategory || "";
  if (!aiCategory) {
    if (isDocNamed) {
      aiCategory = "documents_receipts";
      tags.add("证件票据");
    } else if (isNamedScreenshot || isScreenAspectPng || isTinySticker) {
      aiCategory = "screenshots_clutter";
      tags.add(isTinySticker ? "表情小图" : "屏幕截图");
    } else if (entry.unitType === "video") {
      aiCategory = "videos_4k";
    } else if (entry.unitType === "live_photo" || entry.unitType === "motion_photo") {
      aiCategory = city ? "travel_scenery" : "live_moments";
    } else if (city) {
      aiCategory = "travel_scenery";
      tags.add("旅行足迹");
    } else {
      aiCategory = "people_family";
    }
  }

  // 4. Compute Curation Quality Score (0..100)
  let score = 62;
  if (entry.make || entry.model) score += 12;
  if (entry.unitType === "live_photo" || entry.unitType === "motion_photo") score += 14;
  if (entry.isFavorite) score += 15;
  if (city) score += 6;
  const mp = (Number(entry.width || 0) * Number(entry.height || 0)) / 1_000_000;
  if (mp >= 10) score += 8;
  else if (mp >= 2) score += 4;
  if (entry.totalBytes >= 1.5 * 1024 * 1024) score += 5;
  if (aiCategory === "screenshots_clutter") score -= 35;
  score = Math.max(5, Math.min(99, Math.round(score)));

  const curationStatus =
    aiCategory === "screenshots_clutter"
      ? "clutter"
      : score >= 82
        ? "featured"
        : "normal";

  return {
    ...entry,
    locationCity: city,
    aiCategory,
    aiCategoryLabel: AI_CATEGORIES[aiCategory]?.label || "家庭原片",
    aiCategoryFolder: AI_CATEGORIES[aiCategory]?.folder || "家庭与日常原片",
    qualityScore: score,
    curationStatus,
    aiTags: Array.from(tags)
  };
}

/**
 * Runs global multi-item intelligence across the whole vault:
 * 1) Burst photo detection (<= 4s same camera) -> picks ⭐ Best Shot & folds redundant burst shots
 * 2) Spatiotemporal Trip / Event Auto-Grouping (e.g. "2025-10 东京足迹")
 */
export function rebuildVaultIntelligence(rawItems) {
  const active = rawItems.map((it) => analyzeItemOffline(it));

  // Sort chronologically ascending for burst & trip windowing
  const chron = [...active].sort((a, b) => a.timestampMs - b.timestampMs);

  // 1. Burst clustering (photos within 4 seconds from same device/album)
  let burstSeq = 1;
  let i = 0;
  while (i < chron.length) {
    const start = chron[i];
    if (start.unitType === "video" || start.aiCategory === "screenshots_clutter" || start.quarantined) {
      start.burstGroupId = "";
      start.isBurstBest = false;
      start.burstSize = 1;
      i++;
      continue;
    }
    const group = [start];
    let j = i + 1;
    while (j < chron.length) {
      const cand = chron[j];
      const dt = Math.abs(cand.timestampMs - chron[j - 1].timestampMs);
      const sameCam = (cand.model || "") === (start.model || "") && cand.unitType !== "video";
      if (dt <= 4000 && sameCam && cand.aiCategory !== "screenshots_clutter" && !cand.quarantined) {
        group.push(cand);
        j++;
      } else {
        break;
      }
    }

    if (group.length >= 2) {
      const gid = `burst_${start.yearMonth}_${burstSeq++}`;
      // Pick highest qualityScore (tie-break by byte size = sharpest JPEG/HEIC detail!)
      let bestItem = group[0];
      for (const g of group) {
        if (
          g.qualityScore > bestItem.qualityScore ||
          (g.qualityScore === bestItem.qualityScore && g.totalBytes > bestItem.totalBytes)
        ) {
          bestItem = g;
        }
      }
      for (const g of group) {
        g.burstGroupId = gid;
        g.burstSize = group.length;
        if (g.id === bestItem.id) {
          g.isBurstBest = true;
          if (g.curationStatus === "normal") g.curationStatus = "featured";
          if (!g.aiTags.includes("连拍最佳")) g.aiTags.push("连拍最佳");
        } else {
          g.isBurstBest = false;
          g.curationStatus = "burst_extra";
        }
      }
    } else {
      start.burstGroupId = "";
      start.isBurstBest = false;
      start.burstSize = 1;
    }
    i = j;
  }

  // 2. Spatiotemporal Trip / Event auto-album clustering
  // Determine "Home City" (most frequent city across vault) if multiple cities exist
  const cityFreq = {};
  for (const it of chron) {
    if (it.locationCity && !it.locationCity.startsWith("GPS(")) {
      cityFreq[it.locationCity] = (cityFreq[it.locationCity] || 0) + 1;
    }
  }
  const sortedCities = Object.entries(cityFreq).sort((a, b) => b[1] - a[1]);
  const homeCity = sortedCities.length >= 2 && sortedCities[0][1] >= 5 ? sortedCities[0][0] : "";

  for (const it of chron) {
    if (it.quarantined || it.aiCategory === "screenshots_clutter") {
      it.eventAlbum = "";
      continue;
    }
    if (it.locationCity && it.locationCity !== homeCity) {
      it.eventAlbum = `${it.yearMonth} ${it.locationCity}足迹`;
      if (!it.aiTags.includes(it.eventAlbum)) it.aiTags.push(it.eventAlbum);
    } else if (it.isoDate.endsWith("-05-20") || it.isoDate.endsWith("-02-14")) {
      it.eventAlbum = `${it.year} 纪念日精选`;
    } else if (it.isoDate.slice(5, 10) >= "10-01" && it.isoDate.slice(5, 10) <= "10-07") {
      it.eventAlbum = `${it.year} 国庆假期`;
    } else if (it.isoDate.slice(5, 10) >= "01-01" && it.isoDate.slice(5, 10) <= "01-03") {
      it.eventAlbum = `${it.year} 元旦跨年`;
    } else {
      it.eventAlbum = "";
    }
  }

  // Return sorted newest-first
  return chron.sort((a, b) => b.timestampMs - a.timestampMs);
}

const QUERY_SYNONYMS = {
  实况: ["live_photo", "livephoto", "实况照片"],
  live: ["live_photo", "livephoto"],
  动态: ["motion_photo", "live_photo", "动态照片"],
  视频: ["video", "videos_4k", "视频"],
  录像: ["video", "videos_4k"],
  老婆: ["iphone", "apple", "苹果原片"],
  苹果: ["iphone", "apple", "heic"],
  老公: ["android", "google", "pixel", "xiaomi", "huawei", "samsung"],
  安卓: ["android", "motion_photo"],
  精选: ["featured", "连拍最佳", "收藏"],
  最佳: ["featured", "连拍最佳"],
  收藏: ["收藏", "favorite"],
  截图: ["screenshots_clutter", "屏幕截图"],
  杂图: ["clutter", "burst_extra", "screenshots_clutter"],
  废片: ["clutter", "burst_extra"],
  连拍: ["burst_extra", "连拍最佳"],
  证件: ["documents_receipts", "证件票据"],
  票据: ["documents_receipts", "证件票据"],
  发票: ["documents_receipts", "发票"],
  旅行: ["travel_scenery", "旅行足迹", "足迹"],
  旅游: ["travel_scenery", "旅行足迹", "足迹"],
  微信: ["微信相册", "filename_epoch", "mmexport"]
};

/**
 * Natural-language multi-keyword & negation query engine.
 * Supports queries like: "2025 实况 -截图", "东京", "老婆 精选", "证件", "微信 2023"
 */
export function queryVaultItems(items, options = {}) {
  const qRaw = String(options.query || "").trim();
  const year = options.year || "all";
  const unitType = options.unitType || "all";
  const album = options.album || "all";
  const aiCategory = options.aiCategory || "all";
  const eventAlbum = options.eventAlbum || "all";
  const hideClutterAndBurst = Boolean(options.hideClutterAndBurst);
  const onlyQuarantined = Boolean(options.onlyQuarantined);

  const tokens = qRaw
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean);

  return items.filter((it) => {
    if (onlyQuarantined) {
      if (!it.quarantined) return false;
    } else if (it.quarantined) {
      return false;
    }

    if (hideClutterAndBurst && (it.curationStatus === "clutter" || it.curationStatus === "burst_extra")) {
      return false;
    }
    if (year !== "all" && it.year !== year) return false;
    if (unitType !== "all" && it.unitType !== unitType) return false;
    if (album !== "all" && (it.album || "相机胶卷") !== album) return false;
    if (aiCategory !== "all" && it.aiCategory !== aiCategory) return false;
    if (eventAlbum !== "all" && it.eventAlbum !== eventAlbum) return false;

    if (!tokens.length) return true;

    const searchableBlob = [
      it.title,
      it.ext,
      it.primaryRelPath,
      it.year,
      it.yearMonth,
      it.isoDate,
      it.album,
      it.eventAlbum,
      it.locationCity,
      it.make,
      it.model,
      it.unitType,
      it.aiCategory,
      it.aiCategoryLabel,
      it.curationStatus,
      it.dateSource,
      it.aiCaption || "",
      it.ocrText || "",
      ...(it.aiTags || [])
    ]
      .join(" ")
      .toLowerCase();

    for (const rawTok of tokens) {
      const isNeg = rawTok.startsWith("-") || rawTok.startsWith("排除");
      const cleanTok = rawTok.replace(/^(-|排除)/, "").toLowerCase();
      if (!cleanTok) continue;

      const candidates = [cleanTok, ...(QUERY_SYNONYMS[cleanTok] || []).map((s) => s.toLowerCase())];
      const matched = candidates.some((c) => searchableBlob.includes(c));
      if (isNeg && matched) return false;
      if (!isNeg && !matched) return false;
    }
    return true;
  });
}

/**
 * Probes local NVIDIA GPU Ollama daemon (http://127.0.0.1:11434) for vision models.
 */
export async function detectLocalOllamaVision() {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 1200);
    const res = await fetch("http://127.0.0.1:11434/api/tags", { signal: ctrl.signal });
    clearTimeout(timer);
    if (!res.ok) return { available: false, models: [], visionModel: "" };
    const data = await res.json();
    const names = (data.models || []).map((m) => String(m.name || ""));
    const visionModel =
      names.find((n) => /qwen2\.5vl|qwen2-vl|qwen3-vl|minicpm-v|llava|llama3\.2-vision|gemma3/i.test(n)) || "";
    return { available: true, models: names, visionModel };
  } catch {
    return { available: false, models: [], visionModel: "" };
  }
}

/**
 * Runs deep multimodal Vision + OCR on a JPG/PNG/WEBP file via either:
 * 1) Local NVIDIA GPU Ollama Vision model (100% offline, 0 cost), OR
 * 2) User-supplied Google Gemini API key.
 */
export async function runVisionDeepTagging(absImagePath, config = {}) {
  const b64 = fs.readFileSync(absImagePath).toString("base64");
  const prompt =
    '请用中文简要分析这张家庭照片并提取图中文字，严格只输出JSON：{"caption":"一句话描述画面","tags":["标签1","标签2","标签3"],"ocrText":"图中所有可见文字(无则空字符串)","category":"people_family|travel_scenery|documents_receipts|screenshots_clutter"}';

  if (config.provider === "ollama" && config.ollamaModel) {
    const res = await fetch("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: config.ollamaModel,
        prompt,
        images: [b64],
        stream: false
      })
    });
    if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
    const j = await res.json();
    return parseVisionJson(j.response || "");
  }

  if (config.geminiApiKey) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(config.geminiApiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inline_data: { mime_type: "image/jpeg", data: b64 } }
              ]
            }
          ]
        })
      }
    );
    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
    const j = await res.json();
    const txt = j.candidates?.[0]?.content?.parts?.[0]?.text || "";
    return parseVisionJson(txt);
  }

  throw new Error("未检测到本地 Ollama 视觉模型且未配置 Gemini API Key");
}

function parseVisionJson(rawText) {
  const m = String(rawText || "").match(/\{[\s\S]*\}/);
  if (!m) {
    return { caption: String(rawText || "").slice(0, 80), tags: [], ocrText: "", category: "" };
  }
  try {
    const p = JSON.parse(m[0]);
    return {
      caption: String(p.caption || "").slice(0, 140),
      tags: Array.isArray(p.tags) ? p.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 8) : [],
      ocrText: String(p.ocrText || "").slice(0, 500),
      category: AI_CATEGORIES[p.category] ? p.category : ""
    };
  } catch {
    return { caption: String(rawText || "").slice(0, 80), tags: [], ocrText: "", category: "" };
  }
}
