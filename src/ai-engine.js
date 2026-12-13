import fs from "node:fs";
import { resolveLocationDetails } from "./china-world-gazetteer.js";

/**
 * LivePair v3.5 Local AI Curation, Multi-Day Trip Clustering, DSLR GPS Interpolation & Semantic Search Engine.
 * - 100% Offline Layer (0ms):
 *   1) 300+ China Prefecture Cities + Iconic Scenic Landmarks + Global Destinations (city + province/country hierarchy)
 *   2) Companion Photo GPS Interpolation (±3h window assigns Canon DSLR / WeChat travel photos to the active trip!)
 *   3) Continuous Multi-Day Away-From-Home Trip Auto-Album Builder (merges cross-month & multi-stop journeys cleanly!)
 *   4) Burst + Same-Second (1) Transcode Clone Folding (crowns true HEIC/RAW/High-Res original as ⭐ Best Shot)
 *   5) Camera Gear Family Detection (Canon/Nikon/Sony DSLR vs iPhone vs vivo/Android)
 */

export const AI_CATEGORIES = {
  live_moments: { key: "live_moments", folder: "实况与动态精选", label: "◉ 实况与动态", en: "Live & Motion" },
  people_family: { key: "people_family", folder: "家庭与日常原片", label: "👨‍👩‍👧 家庭与日常", en: "Family & Daily" },
  travel_scenery: { key: "travel_scenery", folder: "旅行与异地足迹", label: "✈️ 旅行与足迹", en: "Travel & Places" },
  documents_receipts: { key: "documents_receipts", folder: "证件票据与资料", label: "🪪 证件与票据", en: "Docs & Receipts" },
  videos_4k: { key: "videos_4k", folder: "影像与长视频", label: "🎬 视频影像", en: "Videos" },
  screenshots_clutter: { key: "screenshots_clutter", folder: "截图与待筛杂图", label: "🧹 截图与杂图", en: "Screenshots & Clutter" }
};

export function resolveLocationCity(gps) {
  return resolveLocationDetails(gps).city;
}

function getSeasonTag(monthNum) {
  if (monthNum >= 3 && monthNum <= 5) return "春天";
  if (monthNum >= 6 && monthNum <= 8) return "夏天";
  if (monthNum >= 9 && monthNum <= 11) return "秋天";
  return "冬天";
}

function getTimeOfDayTag(hour) {
  if (hour === undefined || hour === null || Number.isNaN(hour)) return "";
  if (hour >= 5 && hour < 9) return "清晨";
  if (hour >= 9 && hour < 17) return "白天";
  if (hour >= 17 && hour < 20) return "傍晚";
  return "夜晚";
}

export function classifyDeviceGear(make, model) {
  const combined = `${make || ""} ${model || ""}`.trim();
  if (!combined) return { family: "", tags: [] };
  if (/canon|nikon|sony|ilce|fujifilm|panasonic|lumix|leica|hasselblad|olympus|om-d|pentax|ricoh|eos/i.test(combined)) {
    const brand = /canon|eos/i.test(combined) ? "Canon 佳能单反" : /nikon/i.test(combined) ? "Nikon 尼康相机" : /sony|ilce/i.test(combined) ? "Sony 索尼微单" : "专业相机";
    return { family: brand, tags: ["单反相机", "专业相机", brand, model || make].filter(Boolean) };
  }
  if (/dji|hasselblad.*mavic|osmo/i.test(combined)) {
    return { family: "DJI 无人机/云台", tags: ["无人机", "DJI", model || make].filter(Boolean) };
  }
  if (/apple|iphone|ipad/i.test(combined)) {
    return { family: "iPhone", tags: ["iPhone", "苹果原片", model || "iPhone"].filter(Boolean) };
  }
  if (/vivo|v2405/i.test(combined)) {
    return { family: "vivo", tags: ["Android", "vivo", model || "vivo"].filter(Boolean) };
  }
  if (/google|pixel/i.test(combined)) {
    return { family: "Pixel", tags: ["Android", "Pixel", model || "Pixel"].filter(Boolean) };
  }
  if (/xiaomi|redmi/i.test(combined)) {
    return { family: "小米", tags: ["Android", "小米", model || "小米"].filter(Boolean) };
  }
  if (/huawei|honor/i.test(combined)) {
    return { family: "华为/荣耀", tags: ["Android", "华为", model || make].filter(Boolean) };
  }
  if (/oppo|oneplus|realme/i.test(combined)) {
    return { family: "OPPO/一加", tags: ["Android", "OPPO", model || make].filter(Boolean) };
  }
  return { family: make || model, tags: ["Android", make || model].filter(Boolean) };
}

function normalizeCloneStem(title) {
  return String(title || "")
    .toLowerCase()
    .replace(/\(\d+\)$/, "")
    .replace(/_\d+$/, "")
    .trim();
}

export function analyzeItemOffline(entry) {
  // Rebuild clean deterministic tags while preserving any Vision AI custom tags
  const preservedVisionTags = Array.isArray(entry.visionTags) ? entry.visionTags : [];
  const tags = new Set(preservedVisionTags);

  const titleLow = String(entry.title || "").toLowerCase();
  const albumLow = String(entry.album || "").toLowerCase();
  const ext = String(entry.ext || "").toLowerCase();

  // 1. Always re-resolve GPS against latest 300+ city & scenic landmark gazetteer!
  const loc = entry.gps ? resolveLocationDetails(entry.gps) : { city: "", region: "", aliases: "" };
  const city = loc.city || "";
  const region = loc.region || "";
  if (city) tags.add(city);
  if (region && region !== city) tags.add(region);
  if (loc.aliases) {
    for (const al of loc.aliases.split(/\s+/)) {
      if (al) tags.add(al);
    }
  }

  const monthNum = Number(String(entry.yearMonth || "").split("-")[1] || 1);
  tags.add(getSeasonTag(monthNum));
  const hourNum = Number(String(entry.displayTime || "").slice(11, 13));
  if (!Number.isNaN(hourNum)) {
    const tod = getTimeOfDayTag(hourNum);
    if (tod) tags.add(tod);
  }

  // 2. Device gear & format tags
  const gear = classifyDeviceGear(entry.make, entry.model);
  for (const gt of gear.tags) tags.add(gt);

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

  const isRawOrHeic = ext === ".dng" || ext === ".cr2" || ext === ".cr3" || ext === ".nef" || ext === ".arw" || ext === ".heic" || ext === ".heif";
  if (ext === ".dng" || ext === ".cr2" || ext === ".cr3" || ext === ".nef" || ext === ".arw") {
    tags.add("RAW原片");
  } else if (ext === ".heic" || ext === ".heif") {
    tags.add("HEIC无损");
  }

  if (entry.isFavorite) {
    tags.add("收藏");
    tags.add("Favorite");
  }
  if (entry.album) tags.add(entry.album);

  // 3. Detect Screenshots, Documents/Certificates, Social-Saved Images, or Clutter
  const isNamedScreenshot =
    /screenshot|screen_shot|截屏|截图|^scr_/i.test(titleLow) ||
    /截图|screenshot/i.test(albumLow);

  const ratio =
    entry.width > 0 && entry.height > 0
      ? Math.max(entry.width, entry.height) / Math.min(entry.width, entry.height)
      : 0;
  const isScreenAspectNoExif =
    !entry.make &&
    !entry.model &&
    ratio >= 1.98 &&
    ratio <= 2.38 &&
    (ext === ".png" || (ext === ".jpg" && entry.totalBytes < 900 * 1024));

  const isTinySticker =
    entry.unitType === "photo" &&
    !entry.make &&
    !entry.gps &&
    entry.totalBytes > 0 &&
    entry.totalBytes < 35 * 1024 &&
    (entry.width === 0 || Math.max(entry.width, entry.height) <= 540) &&
    !/mmexport|img_|pxl_|dsc/i.test(titleLow);

  const isDocNamed =
    /身份证|护照|户口|保单|合同|发票|收据|病例|体检|营业执照|奖状|证书|证明|车票|机票|行程单|passport|invoice|receipt|idcard|cert_|_cert|certificate|doc_/i.test(
      `${entry.title} ${entry.album} ${entry.ocrText || ""} ${entry.aiCaption || ""}`
    );

  // Detect social-app saved image (e.g. 1440x1080 stripped EXIF saved from WeChat/Xiaohongshu)
  const isSocialSaved =
    !entry.make &&
    !entry.model &&
    !isNamedScreenshot &&
    !isTinySticker &&
    entry.unitType === "photo" &&
    (entry.dateSource === "filename_epoch" || ((entry.width === 1440 || entry.height === 1440 || entry.width === 1080) && entry.totalBytes < 1500 * 1024));
  if (isSocialSaved) tags.add("社交保存");

  const hasCloneParenSuffix = /\(\d+\)$/.test(String(entry.title || ""));

  let aiCategory = entry.aiVisionLockedCategory || "";
  if (!aiCategory) {
    if (isDocNamed) {
      aiCategory = "documents_receipts";
      tags.add("证件票据");
    } else if (isNamedScreenshot || isScreenAspectNoExif || isTinySticker) {
      aiCategory = "screenshots_clutter";
      tags.add(isTinySticker ? "表情小图" : "屏幕截图");
    } else if (entry.unitType === "video") {
      aiCategory = "videos_4k";
    } else if (entry.unitType === "live_photo" || entry.unitType === "motion_photo") {
      aiCategory = city ? "travel_scenery" : "live_moments";
    } else if (city) {
      aiCategory = "travel_scenery";
    } else {
      aiCategory = "people_family";
    }
  }

  // 4. Compute Curation Quality Score (0..99)
  let score = 62;
  if (gear.tags.includes("单反相机")) score += 18;
  else if (entry.make || entry.model) score += 12;
  if (entry.unitType === "live_photo" || entry.unitType === "motion_photo") score += 14;
  if (isRawOrHeic) score += 5;
  if (entry.isFavorite) score += 15;
  if (city) score += 6;
  const mp = (Number(entry.width || 0) * Number(entry.height || 0)) / 1_000_000;
  if (mp >= 12) score += 8;
  else if (mp >= 3) score += 4;
  if (entry.totalBytes >= 2 * 1024 * 1024) score += 5;
  if (hasCloneParenSuffix && !entry.make) score -= 8; // Penalize stripped-EXIF (1) clone copies vs true originals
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
    deviceFamily: gear.family || (isSocialSaved ? "社交/网络保存" : "其他来源"),
    locationCity: city,
    locationRegion: region,
    locationInferred: false,
    aiCategory,
    aiCategoryLabel: AI_CATEGORIES[aiCategory]?.label || "家庭原片",
    aiCategoryFolder: AI_CATEGORIES[aiCategory]?.folder || "家庭与日常原片",
    qualityScore: score,
    curationStatus,
    aiTags: Array.from(tags)
  };
}

function shortPlaceLabel(cityName) {
  if (!cityName) return "";
  // Turn "甘孜·塔公草原(墨石公园)" -> "塔公草原", "漳州·东山岛" -> "东山岛", "荔波·小七孔" -> "荔波小七孔"
  let s = String(cityName).replace(/\([^)]*\)/g, "").trim();
  if (s.includes("·")) {
    const parts = s.split("·");
    const prefix = parts[0];
    const sub = parts[1];
    if (["甘孜", "阿坝", "凉山", "黔南", "黔东南", "黔西南", "漳州", "龙岩", "宁德", "安顺", "北京", "天津", "重庆"].includes(prefix)) {
      return sub;
    }
    return prefix + sub;
  }
  return s;
}

/**
 * Runs global multi-item intelligence across the whole vault:
 * 1) Home-City identification (e.g. 成都) so daily home photos aren't misclassified as travel_scenery!
 * 2) Companion Photo GPS Interpolation (±3h window assigns Canon DSLR / no-GPS travel photos to the active trip!)
 * 3) Burst + Same-Second (1) Transcode Clone Folding (<= 4s same camera OR matching base stem)
 * 4) Continuous Multi-Day Away-From-Home Trip Auto-Album Builder (merges cross-month & multi-city journeys!)
 */
export function rebuildVaultIntelligence(rawItems) {
  const active = rawItems.map((it) => analyzeItemOffline(it));
  const chron = [...active].sort((a, b) => a.timestampMs - b.timestampMs);

  // 1. Identify Home City (dominant city with >= 10 items and > 35% of GPS items when >= 2 cities exist)
  const cityFreq = {};
  let totalGpsItems = 0;
  for (const it of chron) {
    if (it.locationCity && !it.locationCity.startsWith("GPS(")) {
      cityFreq[it.locationCity] = (cityFreq[it.locationCity] || 0) + 1;
      totalGpsItems++;
    }
  }
  const sortedCities = Object.entries(cityFreq).sort((a, b) => b[1] - a[1]);
  const homeCity =
    sortedCities.length >= 2 && sortedCities[0][1] >= 10 && sortedCities[0][1] / Math.max(1, totalGpsItems) >= 0.3
      ? sortedCities[0][0]
      : "";

  // Reclassify home-city daily static photos as people_family (instead of travel_scenery) so "旅行与异地足迹" is 100% pure away-from-home travel!
  if (homeCity) {
    for (const it of chron) {
      if (it.locationCity === homeCity && it.aiCategory === "travel_scenery" && !it.aiVisionLockedCategory) {
        it.aiCategory = (it.unitType === "live_photo" || it.unitType === "motion_photo") ? "live_moments" : "people_family";
        it.aiCategoryLabel = AI_CATEGORIES[it.aiCategory].label;
        it.aiCategoryFolder = AI_CATEGORIES[it.aiCategory].folder;
      }
    }
  }

  // 2. Companion Photo GPS Interpolation (±3 hours) for DSLR / edited travel photos lacking GPS
  const awayAnchors = chron.filter(
    (it) => !it.quarantined && it.locationCity && it.locationCity !== homeCity && !it.locationCity.startsWith("GPS(")
  );
  if (awayAnchors.length > 0) {
    let anchorPtr = 0;
    const THREE_HOURS_MS = 3 * 3600 * 1000;
    for (const it of chron) {
      if (it.quarantined || it.locationCity || it.aiCategory === "screenshots_clutter" || it.aiCategory === "documents_receipts") {
        continue;
      }
      while (anchorPtr + 1 < awayAnchors.length && awayAnchors[anchorPtr + 1].timestampMs <= it.timestampMs) {
        anchorPtr++;
      }
      let nearest = awayAnchors[anchorPtr];
      if (anchorPtr + 1 < awayAnchors.length) {
        const nextA = awayAnchors[anchorPtr + 1];
        if (Math.abs(nextA.timestampMs - it.timestampMs) < Math.abs(nearest.timestampMs - it.timestampMs)) {
          nearest = nextA;
        }
      }
      if (nearest && Math.abs(nearest.timestampMs - it.timestampMs) <= THREE_HOURS_MS) {
        it.locationCity = nearest.locationCity;
        it.locationRegion = nearest.locationRegion;
        it.locationInferred = true;
        if (!it.aiTags.includes(nearest.locationCity)) it.aiTags.push(nearest.locationCity);
        if (nearest.locationRegion && !it.aiTags.includes(nearest.locationRegion)) it.aiTags.push(nearest.locationRegion);
        if (!it.aiTags.includes("行程定位推断")) it.aiTags.push("行程定位推断");
        if (it.aiCategory === "people_family" && !it.aiVisionLockedCategory) {
          it.aiCategory = "travel_scenery";
          it.aiCategoryLabel = AI_CATEGORIES.travel_scenery.label;
          it.aiCategoryFolder = AI_CATEGORIES.travel_scenery.folder;
        }
      }
    }
  }

  // 3. Burst & Same-Second (1) Transcode Clone Folding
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
    const startStem = normalizeCloneStem(start.title);
    const group = [start];
    let j = i + 1;
    while (j < chron.length) {
      const cand = chron[j];
      if (cand.unitType === "video" || cand.aiCategory === "screenshots_clutter" || cand.quarantined) break;
      const dt = Math.abs(cand.timestampMs - chron[j - 1].timestampMs);
      const sameNonEmptyCam = Boolean(start.model && cand.model && cand.model === start.model);
      const sameEmptyCam = !start.model && !cand.model;
      const sameCloneStem = dt <= 2000 && normalizeCloneStem(cand.title) === startStem;

      if ((dt <= 4000 && (sameNonEmptyCam || sameEmptyCam)) || sameCloneStem) {
        group.push(cand);
        j++;
      } else {
        break;
      }
    }

    if (group.length >= 2) {
      const gid = `burst_${start.yearMonth}_${burstSeq++}`;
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

  // 4. Continuous Multi-Day Away-From-Home Trip Clustering (gap <= 72h merges cross-city & cross-month trips!)
  for (const it of chron) it.eventAlbum = "";

  const awayItems = chron.filter(
    (it) => !it.quarantined && it.aiCategory !== "screenshots_clutter" && it.locationCity && it.locationCity !== homeCity
  );

  const TRIP_GAP_MS = 72 * 3600 * 1000;
  let tIdx = 0;
  while (tIdx < awayItems.length) {
    const trip = [awayItems[tIdx]];
    let nextIdx = tIdx + 1;
    while (nextIdx < awayItems.length && awayItems[nextIdx].timestampMs - awayItems[nextIdx - 1].timestampMs <= TRIP_GAP_MS) {
      trip.push(awayItems[nextIdx]);
      nextIdx++;
    }

    const startYm = trip[0].yearMonth;
    const placeCounts = {};
    const regionCounts = {};
    for (const item of trip) {
      placeCounts[item.locationCity] = (placeCounts[item.locationCity] || 0) + 1;
      if (item.locationRegion) {
        regionCounts[item.locationRegion] = (regionCounts[item.locationRegion] || 0) + 1;
      }
    }

    const distinctCities = Object.entries(placeCounts)
      .sort((a, b) => b[1] - a[1])
      .map((e) => e[0]);
    const distinctRegions = Object.entries(regionCounts)
      .sort((a, b) => b[1] - a[1])
      .map((e) => e[0]);

    let tripName = "";
    if (distinctCities.length === 1) {
      tripName = `${startYm} ${distinctCities[0]}足迹`;
    } else {
      const topStops = Array.from(new Set(distinctCities.map(shortPlaceLabel))).slice(0, 3);
      if (distinctRegions.length === 1 && distinctRegions[0] && !topStops.includes(distinctRegions[0])) {
        tripName = `${startYm} ${distinctRegions[0]}(${topStops.join("·")})之旅`;
      } else {
        tripName = `${startYm} ${topStops.join("·")}之旅`;
      }
    }

    for (const item of trip) {
      item.eventAlbum = tripName;
      if (!item.aiTags.includes(tripName)) item.aiTags.push(tripName);
      if (!item.aiTags.includes("旅行足迹")) item.aiTags.push("旅行足迹");
    }

    tIdx = nextIdx;
  }

  // Fallback holiday / anniversary albums for home-city or non-GPS items
  for (const it of chron) {
    if (it.quarantined || it.aiCategory === "screenshots_clutter" || it.eventAlbum) continue;
    if (it.isoDate.endsWith("-05-20") || it.isoDate.endsWith("-02-14")) {
      it.eventAlbum = `${it.year} 纪念日精选`;
    } else if (it.isoDate.slice(5, 10) >= "10-01" && it.isoDate.slice(5, 10) <= "10-07") {
      it.eventAlbum = `${it.year} 国庆日常`;
    } else if (it.isoDate.slice(5, 10) >= "01-01" && it.isoDate.slice(5, 10) <= "01-03") {
      it.eventAlbum = `${it.year} 元旦跨年`;
    }
  }

  return chron.sort((a, b) => b.timestampMs - a.timestampMs);
}

const QUERY_SYNONYMS = {
  实况: ["live_photo", "livephoto", "实况照片"],
  live: ["live_photo", "livephoto"],
  动态: ["motion_photo", "live_photo", "动态照片"],
  视频: ["video", "videos_4k", "视频"],
  录像: ["video", "videos_4k"],
  单反: ["单反相机", "专业相机", "canon", "nikon", "sony", "eos"],
  佳能: ["canon", "eos", "佳能"],
  相机: ["单反相机", "专业相机", "canon"],
  老婆: ["iphone", "apple", "苹果原片"],
  苹果: ["iphone", "apple", "heic"],
  老公: ["android", "vivo", "google", "pixel", "xiaomi", "huawei"],
  安卓: ["android", "vivo", "motion_photo"],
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
  旅行: ["travel_scenery", "旅行足迹", "之旅", "足迹"],
  旅游: ["travel_scenery", "旅行足迹", "之旅", "足迹"],
  川西: ["川西", "甘孜", "阿坝", "康定", "塔公", "四姑娘山", "新都桥", "丹巴", "色达", "九鼎山"],
  海岛: ["东山岛", "普吉岛", "皮皮岛", "三亚", "陵水", "平潭岛", "巴厘岛", "冲绳"],
  长城: ["慕田峪", "八达岭", "长城"],
  土楼: ["南靖土楼", "永定土楼", "土楼"],
  微信: ["微信相册", "filename_epoch", "mmexport", "社交保存"]
};

export function queryVaultItems(items, options = {}) {
  const qRaw = String(options.query || "").trim();
  const year = options.year || "all";
  const unitType = options.unitType || "all";
  const album = options.album || "all";
  const aiCategory = options.aiCategory || "all";
  const eventAlbum = options.eventAlbum || "all";
  const city = options.city || "all";
  const gear = options.gear || "all";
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
    if (city !== "all" && it.locationCity !== city) return false;
    if (gear !== "all" && (it.deviceFamily || "其他来源") !== gear) return false;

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
      it.locationRegion || "",
      it.deviceFamily || "",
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
