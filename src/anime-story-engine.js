import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { execFileSync, execFile } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");
const ANIME_STORY_EXE = path.join(PROJECT_ROOT, "tools", "animestory.exe");
const PORTABLE_FFMPEG = "E:/agy/.toolchains/ffmpeg/bin/ffmpeg.exe";
const PORTABLE_FFPROBE = "E:/agy/.toolchains/ffmpeg/bin/ffprobe.exe";
const MSEDGE_TTS_PKG = "E:/agy/.toolchains/tts/package.json";

const ANIME_EPISODES_REL = path.join(".livepair", "anime-episodes.json");
const MOVIES_DIR_NAME = "AI_Movies";

export function resolveFfmpegBin() {
  return fs.existsSync(PORTABLE_FFMPEG) ? PORTABLE_FFMPEG : "ffmpeg";
}

export function resolveFfprobeBin() {
  return fs.existsSync(PORTABLE_FFPROBE) ? PORTABLE_FFPROBE : "ffprobe";
}

export const GENERIC_ANIME_EPISODES = [
  {
    id: "ep1_main_quest",
    mp4FileName: "01_次元主线物语_动漫故事版.mp4",
    seasonLabel: "第一季 · 男主个人主线番剧 (已完结)",
    title: "次元回忆录：我的主线冒险物语",
    subtitle: "2D 动漫过场原画 × 真实照片次元破壁 × RPG 主线任务 × 全程中文声优配音",
    accent: "#38bdf8",
    status: "ready",
    scenes: [
      {
        kind: "act_card",
        actNum: "ANIME EPISODE 01 · MAIN QUEST",
        title: "次元回忆录：我的主线冒险物语",
        questDesc: "一部由真实照片破壁幻化的二次元人生故事",
        durationSec: 3.4
      }
    ]
  },
  {
    id: "ep2_wife_coop",
    mp4FileName: "02_双人羁绊物语_待导入老婆相册更新.mp4",
    seasonLabel: "第二季 · 女主与双人羁绊篇 (待导入老婆照片扩充)",
    title: "双人副本：跨越山海的羁绊物语",
    subtitle: "导入老婆手机照片后，可一键融合双视角照片自动续写并生成第二季完整动漫故事",
    accent: "#f472b6",
    status: "awaiting_wife_photos",
    scenes: []
  }
];

export function loadAnimeEpisodesStore(vaultDir) {
  const file = path.join(vaultDir, ANIME_EPISODES_REL);
  let store = null;
  if (fs.existsSync(file)) {
    try {
      store = JSON.parse(fs.readFileSync(file, "utf8"));
    } catch {
      store = null;
    }
  }
  if (!store || !Array.isArray(store.episodes) || !store.episodes.length) {
    store = {
      version: 1,
      updatedAt: new Date().toISOString(),
      episodes: JSON.parse(JSON.stringify(GENERIC_ANIME_EPISODES))
    };
    saveAnimeEpisodesStore(vaultDir, store);
  }
  const moviesDir = path.join(vaultDir, MOVIES_DIR_NAME);
  return {
    ...store,
    moviesDir,
    episodes: store.episodes.map((ep) => {
      const mp4Abs = path.join(moviesDir, ep.mp4FileName);
      const exists = fs.existsSync(mp4Abs);
      const st = exists ? fs.statSync(mp4Abs) : null;
      return {
        ...ep,
        mp4RelPath: `${MOVIES_DIR_NAME}/${ep.mp4FileName}`,
        mp4Exists: exists,
        mp4SizeBytes: st ? st.size : 0,
        mp4UpdatedAt: st ? st.mtime.toISOString() : ""
      };
    })
  };
}

export function saveAnimeEpisodesStore(vaultDir, store) {
  const metaDir = path.join(vaultDir, ".livepair");
  fs.mkdirSync(metaDir, { recursive: true });
  const cleaned = (store.episodes || []).map((ep) => {
    const { mp4RelPath, mp4Exists, mp4SizeBytes, mp4UpdatedAt, ...rest } = ep;
    return rest;
  });
  fs.writeFileSync(
    path.join(vaultDir, ANIME_EPISODES_REL),
    JSON.stringify({ version: 1, updatedAt: new Date().toISOString(), episodes: cleaned }, null, 2),
    "utf8"
  );
}

function execFileAsync(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    execFile(cmd, args, { maxBuffer: 30 * 1024 * 1024, ...opts }, (err, stdout, stderr) => {
      if (err) {
        reject(new Error(`${cmd} failed: ${stderr || err.message}`));
        return;
      }
      resolve({ stdout, stderr });
    });
  });
}

export function probeAudioDurationSec(audioPath) {
  if (!fs.existsSync(audioPath)) return 0;
  try {
    const out = execFileSync(
      resolveFfprobeBin(),
      ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", audioPath],
      { encoding: "utf8", timeout: 10000 }
    ).trim();
    const val = parseFloat(out);
    return Number.isFinite(val) && val > 0 ? val : 0;
  } catch {
    return 0;
  }
}

/**
 * Synthesizes anime character voiceover:
 * Primary: Microsoft Neural Anime Seiyuu Voices (zh-CN-YunxiNeural male / zh-CN-XiaoyiNeural fairy female) with 3x backoff retry
 * Fallback: 100% Offline Windows WinRT SpeechSynthesizer (Microsoft Kangkang / Yaoyao)
 */
export async function synthesizeAnimeVoiceLine(text, voiceRole, outAudioDir, baseName, cacheDir = "") {
  const cleanText = String(text || "").trim();
  if (!cleanText) return null;

  const isFairy = voiceRole === "fairy" || voiceRole === "female";
  const voiceName = isFairy ? "zh-CN-XiaoyiNeural" : "zh-CN-YunxiNeural";
  const cacheHash = crypto.createHash("sha256").update(`${voiceName}::${cleanText}`).digest("hex").slice(0, 20);
  if (cacheDir) {
    fs.mkdirSync(cacheDir, { recursive: true });
    const cachedMp3 = path.join(cacheDir, `${cacheHash}.mp3`);
    const cachedWav = path.join(cacheDir, `${cacheHash}.wav`);
    if (fs.existsSync(cachedMp3) && fs.statSync(cachedMp3).size > 256) return cachedMp3;
    if (fs.existsSync(cachedWav) && fs.statSync(cachedWav).size > 256) return cachedWav;
  }

  const targetDir = path.join(outAudioDir, baseName);
  fs.mkdirSync(targetDir, { recursive: true });

  if (fs.existsSync(MSEDGE_TTS_PKG)) {
    const req = createRequire(MSEDGE_TTS_PKG);
    const mod = req("msedge-tts");
    const delays = [0, 1800, 4000, 8000];
    for (let attempt = 0; attempt < delays.length; attempt++) {
      if (delays[attempt] > 0) await new Promise((r) => setTimeout(r, delays[attempt]));
      let tts = null;
      try {
        tts = new mod.MsEdgeTTS();
        await tts.setMetadata(voiceName, mod.OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
        const { audioFilePath } = await tts.toFile(targetDir, cleanText);
        try { if (typeof tts.close === "function") tts.close(); } catch {}
        if (audioFilePath && fs.existsSync(audioFilePath) && fs.statSync(audioFilePath).size > 256) {
          if (cacheDir) {
            const cachedOut = path.join(cacheDir, `${cacheHash}.mp3`);
            try { fs.copyFileSync(audioFilePath, cachedOut); return cachedOut; } catch {}
          }
          return audioFilePath;
        }
      } catch {
        try { if (tts && typeof tts.close === "function") tts.close(); } catch {}
      }
    }
  }

  // Offline .NET System.Speech fallback (reads UTF-8 from temp file cleanly)
  const txtIn = path.join(targetDir, "line.txt");
  const wavOut = path.join(targetDir, "offline.wav");
  fs.writeFileSync(txtIn, cleanText, "utf8");
  const genderWord = isFairy ? "Female" : "Male";
  const ps = `
    Add-Type -AssemblyName System.Speech
    $s = New-Object System.Speech.Synthesis.SpeechSynthesizer
    foreach ($vi in $s.GetInstalledVoices()) {
      if ($vi.VoiceInfo.Culture.Name -like 'zh*' -and $vi.VoiceInfo.Gender.ToString() -eq '${genderWord}') {
        $s.SelectVoice($vi.VoiceInfo.Name); break
      }
    }
    $txt = [System.IO.File]::ReadAllText('${txtIn.replace(/\//g, "\\")}', [System.Text.Encoding]::UTF8)
    $s.SetOutputToWaveFile('${wavOut.replace(/\//g, "\\")}')
    $s.Speak($txt)
    $s.Dispose()
  `;
  execFileSync("powershell.exe", ["-NoProfile", "-Command", ps], { timeout: 20000 });
  if (fs.existsSync(wavOut) && fs.statSync(wavOut).size > 256) {
    if (cacheDir) {
      const cachedOut = path.join(cacheDir, `${cacheHash}.wav`);
      try { fs.copyFileSync(wavOut, cachedOut); return cachedOut; } catch {}
    }
    return wavOut;
  }
  return null;
}

/**
 * Composes J-Anime "Royal Road (王道进行: Fmaj7 -> G6 -> Em7 -> Am9 -> Dm7 -> G13 -> Cmaj9)" OST
 * PLUS timed RPG Sound Effects (Act Harp Chime, Dimension-Break Portal Shimmer, Quest Clear / SSR Level-Up Fanfare!)
 */
export function synthesizeAnimeOstAndSfxWav(outWavPath, totalDurationSec, cueEvents = []) {
  const sampleRate = 44100;
  const totalSamples = Math.max(sampleRate * 5, Math.ceil(totalDurationSec * sampleRate));
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  const m2f = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // J-Anime Royal Road Chord Progression (Makoto Shinkai / RADWIMPS style uplifting emotional voicings)
  const ROYAL_ROAD = [
    [41, 48, 57, 60, 64, 69, 72, 76], // Fmaj7
    [43, 50, 59, 62, 67, 71, 74, 79], // G6
    [40, 47, 55, 59, 64, 67, 71, 76], // Em7
    [45, 52, 57, 60, 64, 69, 72, 79], // Am9
    [38, 45, 53, 57, 60, 65, 69, 74], // Dm7
    [43, 50, 55, 59, 62, 67, 71, 76], // G7sus/6
    [48, 55, 60, 64, 67, 71, 74, 79], // Cmaj9
    [48, 55, 60, 64, 67, 72, 76, 81]  // C6/9
  ];

  function addNote(startSec, midi, durSec, amp, pan = 0, brightness = 0.22) {
    const sIdx = Math.floor(startSec * sampleRate);
    if (sIdx >= totalSamples || sIdx < 0) return;
    const len = Math.min(Math.floor(durSec * sampleRate), totalSamples - sIdx);
    const freq = m2f(midi);
    const lG = amp * Math.cos(((pan + 1) * Math.PI) / 4);
    const rG = amp * Math.sin(((pan + 1) * Math.PI) / 4);
    const attLen = Math.max(1, Math.floor(0.01 * sampleRate));

    for (let i = 0; i < len; i++) {
      const t = i / sampleRate;
      const att = i < attLen ? i / attLen : 1.0;
      const env = att * (0.7 * Math.exp(-t * 2.1) + 0.3 * Math.exp(-t * 0.65));
      const rel = i > len - 1800 ? (len - i) / 1800 : 1.0;
      const wave =
        0.62 * Math.sin(2 * Math.PI * freq * t) +
        0.22 * Math.sin(2 * Math.PI * (freq * 2.0005) * t) * Math.exp(-t * 2.5) +
        brightness * Math.sin(2 * Math.PI * (freq * 3.0) * t) * Math.exp(-t * 3.8) +
        brightness * 0.6 * Math.sin(2 * Math.PI * (freq * 4.0) * t) * Math.exp(-t * 5.0);
      const v = wave * env * rel;
      left[sIdx + i] += v * lG;
      right[sIdx + i] += v * rG;
    }
  }

  function addStringPad(startSec, midi, durSec, amp, pan = 0) {
    const sIdx = Math.floor(startSec * sampleRate);
    if (sIdx >= totalSamples) return;
    const len = Math.min(Math.floor(durSec * sampleRate), totalSamples - sIdx);
    const freq = m2f(midi);
    const lG = amp * Math.cos(((pan + 1) * Math.PI) / 4);
    const rG = amp * Math.sin(((pan + 1) * Math.PI) / 4);

    for (let i = 0; i < len; i++) {
      const t = i / sampleRate;
      const env = Math.sin(Math.PI * (i / len));
      const vibrato = 1.0 + 0.0012 * Math.sin(2 * Math.PI * 5.2 * t);
      const wave =
        0.68 * Math.sin(2 * Math.PI * freq * vibrato * t) +
        0.24 * Math.sin(2 * Math.PI * freq * 2 * t) +
        0.08 * Math.sin(2 * Math.PI * freq * 3 * t);
      left[sIdx + i] += wave * env * lG;
      right[sIdx + i] += wave * env * rG;
    }
  }

  // 1. Render Anime Royal Road BGM (at gentle background level so voiceover shines clearly!)
  const beatSec = 0.46; // ~130 BPM energetic warm anime tempo
  const barSec = beatSec * 8;
  const arp = [0, 3, 4, 5, 6, 4, 7, 5];
  let bar = 0;
  for (let t = 0; t < totalDurationSec; t += barSec) {
    const ch = ROYAL_ROAD[bar % ROYAL_ROAD.length];
    addStringPad(t, ch[0], barSec * 1.05, 0.055, -0.2);
    addStringPad(t, ch[2], barSec * 1.05, 0.042, 0.2);
    addStringPad(t, ch[4], barSec * 1.05, 0.032, 0.0);

    for (let b = 0; b < 8; b++) {
      const nt = t + b * beatSec;
      if (nt >= totalDurationSec - 0.4) break;
      const pan = ((b % 4) - 1.5) * 0.25;
      addNote(nt, ch[arp[b]], beatSec * 2.9, b % 4 === 0 ? 0.095 : 0.068, pan, 0.24);
      if (b === 3 || b === 7) {
        addNote(nt + beatSec * 0.5, ch[7], beatSec * 2.0, 0.048, -pan, 0.34);
      }
    }
    bar++;
  }

  // 2. Layer Timed Anime & RPG Sound Effects!
  for (const ev of cueEvents) {
    const t0 = Number(ev.timeSec || 0);
    if (ev.type === "act_chime") {
      // Shimmering anime eyecatch harp arpeggio
      const notes = [60, 67, 72, 76, 79, 84];
      notes.forEach((n, idx) => addNote(t0 + idx * 0.085, n, 1.8, 0.14, (idx - 2.5) * 0.2, 0.45));
    } else if (ev.type === "portal_break") {
      // Magical crystalline dimension-wipe sparkle when 2D anime morphs into real photo!
      const notes = [72, 76, 79, 83, 86, 91];
      notes.forEach((n, idx) => addNote(t0 + idx * 0.055, n, 1.1, 0.095, (idx - 2.5) * 0.25, 0.52));
    } else if (ev.type === "quest_clear") {
      // Classic JRPG Quest Complete / SSR Character Unlocked fanfare!
      const fanfare = [
        { m: 67, d: 0.0, l: 0.35 },
        { m: 72, d: 0.11, l: 0.35 },
        { m: 76, d: 0.22, l: 0.35 },
        { m: 79, d: 0.33, l: 1.35 },
        { m: 84, d: 0.48, l: 1.65 }
      ];
      fanfare.forEach((f, idx) => addNote(t0 + f.d, f.m, f.l, 0.145, (idx - 2) * 0.15, 0.48));
    }
  }

  // Master fade-in & fade-out -> write 16-bit Stereo WAV
  const fadeIn = Math.min(totalSamples, Math.floor(1.0 * sampleRate));
  const fadeOut = Math.min(totalSamples, Math.floor(2.6 * sampleRate));
  const dataBytes = totalSamples * 4;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(dataBytes, 40);

  let off = 44;
  for (let i = 0; i < totalSamples; i++) {
    let g = 0.88;
    if (i < fadeIn) g *= i / fadeIn;
    if (i > totalSamples - fadeOut) g *= (totalSamples - i) / fadeOut;
    const l = Math.tanh(left[i] * g);
    const r = Math.tanh(right[i] * g);
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(l * 30000))), off);
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(r * 30000))), off + 2);
    off += 4;
  }

  fs.mkdirSync(path.dirname(outWavPath), { recursive: true });
  fs.writeFileSync(outWavPath, buf);
}

function buildZoompanExpr(motion, frames) {
  const d = Math.max(30, frames);
  const step = (0.10 / d).toFixed(6);
  if (motion === "zoom_out") {
    return `scale=3840:2160,zoompan=z='if(eq(on,1),1.11,max(1.001,zoom-${step}))':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${d}:s=1920x1080:fps=30`;
  }
  if (motion === "pan_right") {
    return `scale=3840:2160,zoompan=z='1.09':x='(iw-iw/zoom)*(on/${d})':y='ih/2-(ih/zoom/2)':d=${d}:s=1920x1080:fps=30`;
  }
  if (motion === "pan_left") {
    return `scale=3840:2160,zoompan=z='1.09':x='(iw-iw/zoom)*(1-on/${d})':y='ih/2-(ih/zoom/2)':d=${d}:s=1920x1080:fps=30`;
  }
  return `scale=3840:2160,zoompan=z='min(zoom+${step},1.11)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${d}:s=1920x1080:fps=30`;
}

/**
 * Full-HD 1080p 30fps Anime Story Episode Renderer:
 * - Synthesizes Chinese Neural Voiceover per scene & measures exact duration
 * - Builds 2D Anime Keyframes + Cel-Shaded Photo -> Real Photo Dimension-Break Transitions + RPG Quest HUD & Character Dialogue
 * - Mixes Voiceover + J-Anime Royal Road OST + RPG Level-Up/Portal SFX into <vault>/AI_Movies/<mp4FileName>
 */
export async function renderAnimeEpisodeToMp4(vaultDir, episodeId, onProgress = null) {
  const store = loadAnimeEpisodesStore(vaultDir);
  const ep = store.episodes.find((e) => e.id === episodeId);
  if (!ep) throw new Error(`未找到动漫剧集: ${episodeId}`);
  if (!Array.isArray(ep.scenes) || !ep.scenes.length) {
    throw new Error("该剧集暂无分镜场景，请先导入素材生成剧本");
  }

  const ffmpeg = resolveFfmpegBin();
  const moviesDir = path.join(vaultDir, MOVIES_DIR_NAME);
  fs.mkdirSync(moviesDir, { recursive: true });
  const animeAssetsDir = path.join(vaultDir, ".livepair", "anime-assets");

  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), `livepair_anime_${episodeId}_`));
  try {
    const preparedScenes = [];
    const manifestItems = [];

    // Step 1: Synthesize all Chinese voiceovers so every scene matches exact spoken narration length!
    if (onProgress) onProgress({ pct: 5, message: "正在录制中文动漫角色声优配音..." });
    const voiceRoot = path.join(workDir, "voices");
    const voiceCacheDir = path.join(vaultDir, ".livepair", "anime-voice-cache");
    fs.mkdirSync(voiceRoot, { recursive: true });

    for (let i = 0; i < ep.scenes.length; i++) {
      const sc = ep.scenes[i];
      const tag = String(i).padStart(3, "0");
      let voicePath = null;
      let voiceDur = 0;

      if (sc.dialogue && sc.kind !== "act_card") {
        voicePath = await synthesizeAnimeVoiceLine(sc.dialogue, sc.voiceRole || "male", voiceRoot, `v_${tag}`, voiceCacheDir);
        voiceDur = voicePath ? probeAudioDurationSec(voicePath) : 0;
      }

      const minDur = sc.kind === "act_card" ? Number(sc.durationSec || 3.3) : sc.kind === "memory_portal" ? 5.6 : 5.0;
      const finalDur = Number(Math.max(minDur, voiceDur > 0 ? voiceDur + 0.95 : Number(sc.durationSec || minDur)).toFixed(2));

      const resolveAsset = (relOrName) => {
        if (!relOrName) return "";
        const inAssets = path.join(animeAssetsDir, relOrName);
        if (fs.existsSync(inAssets)) return inAssets;
        const inVault = path.resolve(vaultDir, relOrName);
        if (fs.existsSync(inVault)) return inVault;
        return "";
      };

      const avatarAbs = resolveAsset(sc.avatar || "avatar_protagonist.jpg");

      if (sc.kind === "act_card") {
        const outBg = path.join(workDir, `act_${tag}.jpg`);
        manifestItems.push({
          kind: "act_card",
          outBg,
          actNum: sc.actNum || "",
          title: sc.title || "",
          questDesc: sc.questDesc || "",
          bgArtPath: resolveAsset(sc.bgArt || ""),
          accent: sc.accent || ep.accent || "#38bdf8"
        });
        preparedScenes.push({ ...sc, tag, finalDur, voicePath, outBg });
      } else if (sc.kind === "anime_keyframe") {
        const srcAbs = resolveAsset(sc.artFile || sc.relPath);
        if (!srcAbs) continue;
        const outBg = path.join(workDir, `kf_${tag}.jpg`);
        const outOverlay = path.join(workDir, `ov_${tag}.png`);
        manifestItems.push({
          kind: "anime_keyframe",
          srcPath: srcAbs,
          outBg,
          outOverlay,
          questTag: sc.questTag || "",
          questTitle: sc.questTitle || "",
          levelBadge: sc.levelBadge || "",
          unlockBanner: sc.unlockBanner || "",
          speaker: sc.speaker || "主角",
          dialogue: sc.dialogue || "",
          memoryStamp: sc.memoryStamp || "",
          avatarPath: avatarAbs,
          accent: sc.accent || ep.accent || "#38bdf8"
        });
        preparedScenes.push({ ...sc, tag, finalDur, voicePath, outBg, outOverlay });
      } else if (sc.kind === "memory_portal") {
        const realPhotoAbs = resolveAsset(sc.relPath);
        if (!realPhotoAbs) continue;
        const customAnimeAbs = sc.pairedAnimeArt ? resolveAsset(sc.pairedAnimeArt) : "";
        const outAnimeBg = path.join(workDir, `anm_${tag}.jpg`);
        const outRealBg = path.join(workDir, `real_${tag}.jpg`);
        const outOverlay = path.join(workDir, `ov_${tag}.png`);

        manifestItems.push({
          kind: "memory_portal",
          srcPath: realPhotoAbs,
          outAnimeBg,
          outRealBg,
          outOverlay,
          questTag: sc.questTag || "",
          questTitle: sc.questTitle || "",
          levelBadge: sc.levelBadge || "",
          unlockBanner: sc.unlockBanner || "",
          speaker: sc.speaker || "主角",
          dialogue: sc.dialogue || "",
          memoryStamp: sc.memoryStamp || "",
          avatarPath: avatarAbs,
          accent: sc.accent || ep.accent || "#38bdf8"
        });
        preparedScenes.push({
          ...sc,
          tag,
          finalDur,
          voicePath,
          outAnimeBg,
          customAnimeAbs,
          outRealBg,
          outOverlay
        });
      }
    }

    if (onProgress) onProgress({ pct: 24, message: "正在绘制照片二次元动漫彩绘滤镜与 RPG 任务对话框..." });
    const manifestFile = path.join(workDir, "anime_manifest.json");
    fs.writeFileSync(
      manifestFile,
      JSON.stringify({
        accent: ep.accent || "#38bdf8",
        avatarPath: path.join(animeAssetsDir, "avatar_protagonist.jpg"),
        items: manifestItems
      }),
      "utf8"
    );
    execFileSync(ANIME_STORY_EXE, [manifestFile], { encoding: "utf8", timeout: 180000 });

    // If a memory_portal scene specifies a paired 16:9 original anime illustration (e.g. family bike trailer!), resize it onto outAnimeBg!
    for (const ps of preparedScenes) {
      if (ps.kind === "memory_portal" && ps.customAnimeAbs && fs.existsSync(ps.customAnimeAbs)) {
        await execFileAsync(ffmpeg, [
          "-y",
          "-i", ps.customAnimeAbs,
          "-vf", "scale=2240:1260:force_original_aspect_ratio=increase,crop=2240:1260",
          "-q:v", "2",
          ps.outAnimeBg
        ]);
      }
    }

    // Step 2: Render each 1080p 30fps video + synchronized padded voice clip!
    if (onProgress) onProgress({ pct: 34, message: "正在合成 1080p 次元破壁动态运镜分镜..." });
    const clipPaths = new Array(preparedScenes.length);
    const voiceClipPaths = new Array(preparedScenes.length);
    const transitions = ["smoothright", "circleopen", "wiperight", "smoothleft"];

    let cursor = 0;
    let doneCount = 0;
    const concurrency = Math.min(4, Math.max(2, Math.floor(os.cpus().length / 3)));

    async function worker() {
      while (cursor < preparedScenes.length) {
        const idx = cursor++;
        const s = preparedScenes[idx];
        const dur = s.finalDur;
        const frames = Math.round(dur * 30);
        const fadeOutSt = Math.max(0.5, dur - 0.42).toFixed(2);
        const clipOut = path.join(workDir, `vclip_${s.tag}.mp4`);
        const vAudioOut = path.join(workDir, `vaud_${s.tag}.wav`);
        clipPaths[idx] = clipOut;
        voiceClipPaths[idx] = vAudioOut;

        // Build exact-duration 44.1kHz stereo voice segment (voice starts at 0.32s into the scene, padded with silence to exact `dur`)
        if (s.voicePath && fs.existsSync(s.voicePath)) {
          await execFileAsync(ffmpeg, [
            "-y",
            "-i", s.voicePath,
            "-af", `adelay=320|320,apad=whole_dur=${dur.toFixed(3)}`,
            "-t", dur.toFixed(3),
            "-ar", "44100",
            "-ac", "2",
            vAudioOut
          ]);
        } else {
          await execFileAsync(ffmpeg, [
            "-y",
            "-f", "lavfi",
            "-i", "anullsrc=r=44100:cl=stereo",
            "-t", dur.toFixed(3),
            vAudioOut
          ]);
        }

        // Render 1080p 30fps video clip
        if (s.kind === "act_card") {
          const zp = buildZoompanExpr("zoom_in", frames);
          await execFileAsync(ffmpeg, [
            "-y",
            "-i", s.outBg,
            "-vf", `${zp},fade=t=in:st=0:d=0.45,fade=t=out:st=${fadeOutSt}:d=0.42,format=yuv420p`,
            "-t", dur.toFixed(2),
            "-r", "30",
            "-c:v", "libx264",
            "-preset", "veryfast",
            "-crf", "19",
            "-an",
            clipOut
          ]);
        } else if (s.kind === "anime_keyframe") {
          const zp = buildZoompanExpr(s.motion || "zoom_in", frames);
          const fc = `[0:v]${zp}[bg];[bg][1:v]overlay=0:0:format=auto,fade=t=in:st=0:d=0.38,fade=t=out:st=${fadeOutSt}:d=0.40,format=yuv420p[v]`;
          await execFileAsync(ffmpeg, [
            "-y",
            "-i", s.outBg,
            "-loop", "1", "-t", dur.toFixed(2), "-i", s.outOverlay,
            "-filter_complex", fc,
            "-map", "[v]",
            "-t", dur.toFixed(2),
            "-r", "30",
            "-c:v", "libx264",
            "-preset", "veryfast",
            "-crf", "19",
            "-an",
            clipOut
          ]);
        } else {
          // MEMORY PORTAL: Starts as 2D Cel-Shaded Anime Painting -> Glowing Dimension-Break Wipe into Real Photo!
          const xfadeDur = 0.72;
          const animePartDur = Math.min(2.65, Math.max(1.85, dur * 0.36));
          const realPartDur = dur - animePartDur + xfadeDur;
          const xfadeOffset = (animePartDur - xfadeDur).toFixed(2);
          const f1 = Math.ceil(animePartDur * 30) + 5;
          const f2 = Math.ceil(realPartDur * 30) + 5;
          const zp1 = buildZoompanExpr(s.motion || "zoom_in", f1);
          const zp2 = buildZoompanExpr(s.motion || "pan_right", f2);
          const trName = transitions[idx % transitions.length];

          const fc =
            `[0:v]${zp1},trim=duration=${animePartDur.toFixed(2)},setpts=PTS-STARTPTS[a];` +
            `[1:v]${zp2},trim=duration=${realPartDur.toFixed(2)},setpts=PTS-STARTPTS[b];` +
            `[a][b]xfade=transition=${trName}:duration=${xfadeDur}:offset=${xfadeOffset}[bg];` +
            `[bg][2:v]overlay=0:0:format=auto,fade=t=in:st=0:d=0.35,fade=t=out:st=${fadeOutSt}:d=0.40,format=yuv420p[v]`;

          await execFileAsync(ffmpeg, [
            "-y",
            "-i", s.outAnimeBg,
            "-i", s.outRealBg,
            "-loop", "1", "-t", dur.toFixed(2), "-i", s.outOverlay,
            "-filter_complex", fc,
            "-map", "[v]",
            "-t", dur.toFixed(2),
            "-r", "30",
            "-c:v", "libx264",
            "-preset", "veryfast",
            "-crf", "19",
            "-an",
            clipOut
          ]);
        }

        doneCount++;
        if (onProgress) {
          onProgress({
            pct: 35 + Math.round((doneCount / preparedScenes.length) * 52),
            message: `正在渲染次元破壁镜头 (${doneCount}/${preparedScenes.length})...`
          });
        }
      }
    }

    await Promise.all(Array.from({ length: concurrency }, () => worker()));

    // Step 3: Build timed SFX cue sheet & compose J-Anime Royal Road OST + RPG SFX
    let timelineCursor = 0;
    const cueEvents = [];
    for (const s of preparedScenes) {
      if (s.kind === "act_card") {
        cueEvents.push({ timeSec: timelineCursor + 0.15, type: "act_chime" });
      } else {
        if (s.kind === "memory_portal") {
          const portalOffset = Math.min(2.65, Math.max(1.85, s.finalDur * 0.36)) - 0.55;
          cueEvents.push({ timeSec: timelineCursor + Math.max(0.5, portalOffset), type: "portal_break" });
        }
        if (s.unlockBanner) {
          cueEvents.push({ timeSec: timelineCursor + 0.25, type: "quest_clear" });
        }
      }
      timelineCursor += s.finalDur;
    }

    if (onProgress) onProgress({ pct: 90, message: "正在合成日系动漫王道弦乐钢琴 BGM、RPG 升级音效与人声混音..." });
    const ostWav = path.join(workDir, "anime_ost_sfx.wav");
    synthesizeAnimeOstAndSfxWav(ostWav, timelineCursor + 1.2, cueEvents);

    // Concatenate video clips & concatenate synchronized voice clips
    const vList = path.join(workDir, "vconcat.txt");
    const aList = path.join(workDir, "aconcat.txt");
    fs.writeFileSync(vList, clipPaths.map((p) => `file '${p.replace(/\\/g, "/")}'`).join("\n"), "utf8");
    fs.writeFileSync(aList, voiceClipPaths.map((p) => `file '${p.replace(/\\/g, "/")}'`).join("\n"), "utf8");

    const fullVoiceWav = path.join(workDir, "full_voice.wav");
    await execFileAsync(ffmpeg, ["-y", "-f", "concat", "-safe", "0", "-i", aList, "-c", "copy", fullVoiceWav]);

    const tmpFinalMp4 = path.join(workDir, "episode_final.mp4");
    const outFinalMp4 = path.join(moviesDir, ep.mp4FileName);

    // Mix foreground crisp Voiceover (1.35x) + warm Anime OST/SFX (0.34x) -> 192kbps AAC stereo!
    await execFileAsync(ffmpeg, [
      "-y",
      "-f", "concat",
      "-safe", "0",
      "-i", vList,
      "-i", fullVoiceWav,
      "-i", ostWav,
      "-filter_complex", "[1:a]volume=1.40[vo];[2:a]volume=0.34[bgm];[vo][bgm]amix=inputs=2:duration=first:dropout_transition=0[aout]",
      "-map", "0:v",
      "-map", "[aout]",
      "-c:v", "copy",
      "-c:a", "aac",
      "-b:a", "192k",
      "-movflags", "+faststart",
      tmpFinalMp4
    ]);

    fs.copyFileSync(tmpFinalMp4, outFinalMp4);
    const st = fs.statSync(outFinalMp4);

    if (onProgress) onProgress({ pct: 100, message: "动漫故事大片渲染完成！" });
    return {
      ok: true,
      episodeId: ep.id,
      title: ep.title,
      mp4FileName: ep.mp4FileName,
      mp4AbsPath: outFinalMp4,
      mp4RelPath: `${MOVIES_DIR_NAME}/${ep.mp4FileName}`,
      sizeBytes: st.size,
      durationSec: Math.round(timelineCursor),
      scenesCount: preparedScenes.length
    };
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

/**
 * Auto-builds or refreshes Episode 2 ("双人羁绊篇 & 女主视角物语") when the user imports his wife's photos!
 * Detects Apple iPhone / Wife album / couple travel photos and weaves them into an Anime Co-op Quest Storyline!
 */
export function buildWifeCoopEpisodeFromVault(vaultDir, indexItems = []) {
  const cleanWifeOrCouple = indexItems
    .filter((it) => {
      if (it.quarantined) return false;
      const ext = String(it.ext || "").toLowerCase();
      if (ext !== ".jpg" && ext !== ".jpeg" && ext !== ".png") return false;
      if (it.aiCategory === "screenshots_clutter" || it.aiCategory === "documents_receipts") return false;
      if (String(it.ocrText || "").length > 45) return false;
      if (Number(it.totalBytes || 0) < 110 * 1024) return false;
      const isIphoneOrWifeAlbum =
        /apple|iphone/i.test(`${it.make || ""} ${it.model || ""} ${it.deviceFamily || ""}`) ||
        /老婆|妻子|爱人|婚|情侣|家庭/i.test(`${it.album || ""} ${it.eventAlbum || ""}`);
      return isIphoneOrWifeAlbum;
    })
    .sort((a, b) => String(a.displayTime || "").localeCompare(String(b.displayTime || "")));

  // Sample up to 14 milestone shots across time
  const sampled = [];
  if (cleanWifeOrCouple.length > 0) {
    const target = Math.min(14, cleanWifeOrCouple.length);
    const step = cleanWifeOrCouple.length / target;
    for (let i = 0; i < target; i++) {
      sampled.push(cleanWifeOrCouple[Math.floor(i * step)]);
    }
  }

  const scenes = [
    {
      kind: "act_card",
      actNum: "ANIME SEASON 02 · HEROINE & CO-OP QUEST",
      title: "双人副本：跨越山海的羁绊物语",
      questDesc: `已融合相册中 ${cleanWifeOrCouple.length} 张苹果/双人视角照片自动编排剧情`,
      bgArt: "scene_05_couple_promise.jpg",
      accent: "#f472b6",
      durationSec: 3.5
    },
    {
      kind: "anime_keyframe",
      artFile: "scene_05_couple_promise.jpg",
      avatar: "avatar_fairy.jpg",
      voiceRole: "fairy",
      speaker: "时光星灵",
      questTag: "⚔️ 第二季主线 · 双人视角开启",
      questTitle: "解锁女主记忆宝库，拼合完整的爱情地图",
      levelBadge: `已同步 ${cleanWifeOrCouple.length} 枚记忆碎片`,
      unlockBanner: "检测到女主视角照片集，双人羁绊剧集已唤醒！",
      dialogue: "叮！女主视角的记忆宝库已经接入！原来在同一段岁月里，她的镜头下藏着这么多温柔的细节。"
    }
  ];

  const storyTemplates = [
    "这是我们故事刚开始时的珍贵定格，每一次回看都觉得心动如初。",
    "旅途的风吹过山海，只要身边站着彼此，去哪里都是最美的风景。",
    "镜头记录下的烟火日常，一蔬一饭、一颦一笑皆是温柔。",
    "跨过四季更迭，我们在彼此眼里看到了最笃定的未来。",
    "走过热闹的街巷与远方的海岸，把每一次并肩都写进共同的冒险日志。",
    "所有的默契都不需要多言，一个眼神就能懂对方的欢喜。",
    "谢谢你来到我的世界，把平凡的日子点亮成闪闪发光的动漫篇章。"
  ];

  sampled.forEach((it, idx) => {
    const dt = String(it.displayTime || "").slice(0, 10);
    const loc = it.locationCity || "美好记忆";
    scenes.push({
      kind: "memory_portal",
      relPath: it.primaryRelPath,
      avatar: "avatar_protagonist.jpg",
      voiceRole: "male",
      speaker: "男主视角旁白",
      questTag: `⚔️ 双人羁绊任务 (${idx + 1}/${sampled.length})`,
      questTitle: "收集与你同行的四季山海碎片",
      levelBadge: `羁绊同步率 ${Math.min(100, Math.round(((idx + 1) / sampled.length) * 100))}%`,
      memoryStamp: `${dt} · ${loc}`,
      dialogue: storyTemplates[idx % storyTemplates.length],
      accent: "#f472b6"
    });
  });

  scenes.push({
    kind: "anime_keyframe",
    artFile: "scene_07_family_greenway.jpg",
    avatar: "avatar_fairy.jpg",
    voiceRole: "fairy",
    speaker: "时光星灵",
    questTag: "⚔️ 双人主线 · 持续连载中",
    questTitle: "携手守护三口之家，共赴未来每一个十年",
    levelBadge: "永恒契约 · MAX",
    unlockBanner: "双人羁绊物语已更新完毕！",
    dialogue: "双人副本的每一页都闪耀着光芒！今后每次导入新的照片，都可以随时续写属于你们的下一集！"
  });

  return {
    matchedCount: cleanWifeOrCouple.length,
    sampledCount: sampled.length,
    scenes
  };
}
