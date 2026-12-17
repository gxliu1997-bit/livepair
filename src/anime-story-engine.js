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
    id: "ep1_family_anime_movie",
    mp4FileName: "01_我们的故事_一家三口动漫电影版.mp4",
    seasonLabel: "正片 · 三角色专属动漫故事电影 (夫妻双人配音)",
    title: "《从寒窗少年到三口之家 · 我们的动漫物语》",
    subtitle: "求学岁月 ➔ 恋爱与厦门看海 ➔ 领证婚礼 ➔ 泰国普吉与曼谷追风 ➔ 宝贝降临",
    accent: "#f59e0b",
    status: "ready",
    scenes: [
      {
        kind: "cinema_chapter",
        actNum: "CHAPTER I",
        title: "我们的动漫故事",
        questDesc: "由真实照片与记忆改编的家庭剧场版动画",
        durationSec: 3.5
      }
    ]
  },
  {
    id: "ep2_wife_coop",
    mp4FileName: "02_女主视角番外篇_待导入老婆相册更新.mp4",
    seasonLabel: "番外续篇 · 待导入老婆手机相册扩充新故事",
    title: "《她的镜头里 · 更多恋爱与旅行番外篇》",
    subtitle: "后续导入老婆手机照片后，可一键提取新照片续写男女双视角动漫故事",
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
      version: 2,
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
    JSON.stringify({ version: 2, updatedAt: new Date().toISOString(), episodes: cleaned }, null, 2),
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
 * Natural Conversational Husband & Wife Voice Acting:
 * - Husband ('male' / 'husband'): zh-CN-YunxiNeural (warm, sincere young husband)
 * - Wife ('wife' / 'female'): zh-CN-XiaoxiaoNeural (warm, affectionate, natural young wife)
 * Cached by SHA-256 in <vault>/.livepair/anime-voice-cache/ for instant re-renders & offline resilience!
 */
export async function synthesizeAnimeVoiceLine(text, voiceRole, outAudioDir, baseName, cacheDir = "") {
  const cleanText = String(text || "").trim();
  if (!cleanText) return null;

  const isWife = voiceRole === "wife" || voiceRole === "female" || voiceRole === "fairy";
  const voiceName = isWife ? "zh-CN-XiaoxiaoNeural" : "zh-CN-YunxiNeural";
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

  // Offline .NET System.Speech fallback
  const txtIn = path.join(targetDir, "line.txt");
  const wavOut = path.join(targetDir, "offline.wav");
  fs.writeFileSync(txtIn, cleanText, "utf8");
  const genderWord = isWife ? "Female" : "Male";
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
 * Ensures 30fps seamless looping atmospheric particle videos exist in <vault>/.livepair/anime-fx/
 * (ginkgo leaves, wedding sakura petals, ocean sun sparkles, warm night-market bokeh, alpine snow)
 */
async function ensureAtmosphereLoopMp4(vaultDir, fxType) {
  const valid = ["ginkgo", "sakura", "sea_sparkle", "warm_bokeh", "snow"];
  if (!fxType || !valid.includes(fxType)) return "";

  const fxDir = path.join(vaultDir, ".livepair", "anime-fx");
  fs.mkdirSync(fxDir, { recursive: true });
  const outMp4 = path.join(fxDir, `fx_${fxType}_v2.mp4`);
  if (fs.existsSync(outMp4) && fs.statSync(outMp4).size > 4096) {
    return outMp4;
  }

  const tmpFrames = fs.mkdtempSync(path.join(os.tmpdir(), `fx_${fxType}_`));
  try {
    execFileSync(ANIME_STORY_EXE, ["--fx", fxType, tmpFrames, "150"], { timeout: 60000 });
    await execFileAsync(resolveFfmpegBin(), [
      "-y",
      "-framerate", "30",
      "-i", path.join(tmpFrames, "f_%04d.jpg"),
      "-vf", "scale=1920:1080:flags=bilinear,format=yuv420p",
      "-c:v", "libx264",
      "-preset", "veryfast",
      "-crf", "21",
      "-an",
      outMp4
    ]);
    return outMp4;
  } finally {
    fs.rmSync(tmpFrames, { recursive: true, force: true });
  }
}

/**
 * Pure, warm, emotional Anime Theatrical Film Acoustic Grand Piano & Cello/Strings Score
 * (Joe Hisaishi / Makoto Shinkai warm slice-of-life progression — ZERO jarring game SFX!)
 */
export function synthesizeAnimeOstAndSfxWav(outWavPath, totalDurationSec) {
  const sampleRate = 44100;
  const totalSamples = Math.max(sampleRate * 5, Math.ceil(totalDurationSec * sampleRate));
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  const m2f = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // Warm nostalgic slice-of-life anime film progression (Cmaj9 -> G/B -> Am9 -> Em7 -> Fmaj7 -> C/E -> Dm9 -> G13)
  const FILM_CHORDS = [
    [48, 55, 60, 64, 67, 71, 74, 79], // Cmaj9
    [47, 55, 59, 62, 67, 71, 74, 79], // G/B
    [45, 52, 57, 60, 64, 69, 72, 76], // Am9
    [40, 47, 55, 59, 64, 67, 71, 74], // Em7
    [41, 48, 57, 60, 64, 69, 72, 76], // Fmaj7
    [40, 48, 55, 60, 64, 67, 72, 76], // C/E
    [38, 45, 53, 57, 60, 65, 69, 74], // Dm9
    [43, 50, 55, 59, 62, 67, 71, 74]  // G6/9
  ];

  function addPianoNote(startSec, midi, durSec, amp, pan = 0) {
    const sIdx = Math.floor(startSec * sampleRate);
    if (sIdx >= totalSamples || sIdx < 0) return;
    const len = Math.min(Math.floor(durSec * sampleRate), totalSamples - sIdx);
    const freq = m2f(midi);
    const lG = amp * Math.cos(((pan + 1) * Math.PI) / 4);
    const rG = amp * Math.sin(((pan + 1) * Math.PI) / 4);
    const attLen = Math.max(1, Math.floor(0.014 * sampleRate));

    for (let i = 0; i < len; i++) {
      const t = i / sampleRate;
      const att = i < attLen ? i / attLen : 1.0;
      const env = att * (0.68 * Math.exp(-t * 1.85) + 0.32 * Math.exp(-t * 0.55));
      const rel = i > len - 2200 ? (len - i) / 2200 : 1.0;
      const wave =
        0.66 * Math.sin(2 * Math.PI * freq * t) +
        0.22 * Math.sin(2 * Math.PI * (freq * 2.0004) * t) * Math.exp(-t * 2.3) +
        0.09 * Math.sin(2 * Math.PI * (freq * 3.0) * t) * Math.exp(-t * 3.8) +
        0.03 * Math.sin(2 * Math.PI * (freq * 4.0) * t) * Math.exp(-t * 5.2);
      const v = wave * env * rel;
      left[sIdx + i] += v * lG;
      right[sIdx + i] += v * rG;
    }
  }

  function addWarmStrings(startSec, midi, durSec, amp, pan = 0) {
    const sIdx = Math.floor(startSec * sampleRate);
    if (sIdx >= totalSamples) return;
    const len = Math.min(Math.floor(durSec * sampleRate), totalSamples - sIdx);
    const freq = m2f(midi);
    const lG = amp * Math.cos(((pan + 1) * Math.PI) / 4);
    const rG = amp * Math.sin(((pan + 1) * Math.PI) / 4);

    for (let i = 0; i < len; i++) {
      const t = i / sampleRate;
      const att = Math.min(1.0, t / 0.85);
      const rel = Math.min(1.0, (len - i) / (sampleRate * 0.9));
      const vib = 1.0 + 0.0012 * Math.sin(2 * Math.PI * 4.8 * t);
      const wave =
        0.65 * Math.sin(2 * Math.PI * freq * vib * t) +
        0.25 * Math.sin(2 * Math.PI * freq * 2.0 * vib * t) * 0.45 +
        0.10 * Math.sin(2 * Math.PI * freq * 0.999 * t);
      const v = wave * att * rel;
      left[sIdx + i] += v * lG;
      right[sIdx + i] += v * rG;
    }
  }

  const barSec = 3.2;
  const totalBars = Math.ceil(totalDurationSec / barSec);
  const arpPattern = [0, 1, 2, 3, 4, 5, 6, 4];
  const melodyContour = [7, 6, 5, 6, 7, 5, 4, 5];

  for (let b = 0; b < totalBars; b++) {
    const t0 = b * barSec;
    const c = FILM_CHORDS[b % FILM_CHORDS.length];

    // Warm cello & string pad foundation
    addWarmStrings(t0, c[0], barSec * 1.06, 0.075, -0.2);
    addWarmStrings(t0, c[2], barSec * 1.06, 0.055, 0.22);
    addWarmStrings(t0, c[3], barSec * 1.06, 0.045, -0.12);

    // Gentle rolling acoustic piano accompaniment
    const eighth = barSec / 8;
    for (let s = 0; s < 8; s++) {
      const n = c[arpPattern[s]];
      addPianoNote(t0 + s * eighth, n, eighth * 3.0, s === 0 ? 0.13 : 0.085, (s - 3.5) * 0.1);
    }

    // Tender upper piano motif every 2nd beat
    const melNote = c[melodyContour[b % melodyContour.length]];
    addPianoNote(t0 + eighth * 2, melNote, barSec * 0.55, 0.095, 0.16);
    if (b % 2 === 1) {
      addPianoNote(t0 + eighth * 6, c[6], barSec * 0.42, 0.08, -0.14);
    }
  }

  // Smooth fade-in (1.4s) & fade-out (3.0s)
  const fi = Math.min(totalSamples, Math.floor(1.4 * sampleRate));
  const fo = Math.min(totalSamples, Math.floor(3.0 * sampleRate));
  for (let i = 0; i < fi; i++) {
    const g = i / fi;
    left[i] *= g;
    right[i] *= g;
  }
  for (let i = 0; i < fo; i++) {
    const idx = totalSamples - 1 - i;
    if (idx >= 0) {
      const g = i / fo;
      left[idx] *= g;
      right[idx] *= g;
    }
  }

  const pcmBuf = Buffer.alloc(44 + totalSamples * 4);
  pcmBuf.write("RIFF", 0);
  pcmBuf.writeUInt32LE(36 + totalSamples * 4, 4);
  pcmBuf.write("WAVE", 8);
  pcmBuf.write("fmt ", 12);
  pcmBuf.writeUInt32LE(16, 16);
  pcmBuf.writeUInt16LE(1, 20);
  pcmBuf.writeUInt16LE(2, 22);
  pcmBuf.writeUInt32LE(sampleRate, 24);
  pcmBuf.writeUInt32LE(sampleRate * 4, 28);
  pcmBuf.writeUInt16LE(4, 32);
  pcmBuf.writeUInt16LE(16, 34);
  pcmBuf.write("data", 36);
  pcmBuf.writeUInt32LE(totalSamples * 4, 40);

  let off = 44;
  for (let i = 0; i < totalSamples; i++) {
    const l = Math.max(-0.96, Math.min(0.96, Math.tanh(left[i])));
    const r = Math.max(-0.96, Math.min(0.96, Math.tanh(right[i])));
    pcmBuf.writeInt16LE(Math.round(l * 32767), off);
    pcmBuf.writeInt16LE(Math.round(r * 32767), off + 2);
    off += 4;
  }
  fs.writeFileSync(outWavPath, pcmBuf);
  return outWavPath;
}

function buildZoompanExpr(motion, frames) {
  const d = Math.max(30, frames);
  const step = (0.075 / d).toFixed(7);
  if (motion === "zoom_out") {
    return `scale=3840:2160,zoompan=z='if(eq(on,1),1.085,max(1.002,zoom-${step}))':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${d}:s=1920x1080:fps=30`;
  }
  if (motion === "pan_right") {
    return `scale=3840:2160,zoompan=z='1.075':x='(iw-iw/zoom)*(on/${d})':y='ih/2-(ih/zoom/2)':d=${d}:s=1920x1080:fps=30`;
  }
  if (motion === "pan_left") {
    return `scale=3840:2160,zoompan=z='1.075':x='(iw-iw/zoom)*(1-on/${d})':y='ih/2-(ih/zoom/2)':d=${d}:s=1920x1080:fps=30`;
  }
  return `scale=3840:2160,zoompan=z='min(zoom+${step},1.085)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${d}:s=1920x1080:fps=30`;
}

/**
 * Full-HD 1080p 30fps Theatrical Anime Story Film Renderer:
 * - Natural Husband & Wife Dual-Voice Narration & Dialogue
 * - 30fps Living Atmospheric Particle Layers (falling ginkgo, wedding petals, ocean sparkles, Bangkok night bokeh, alpine snow)
 * - Organic 2D Anime Scene -> Untouched Real Photograph Polaroid Keepsake Cross-Dissolves
 * - Zero RPG/game UI clutter, pure theatrical cinema widescreen framing & warm acoustic piano/strings score!
 */
export async function renderAnimeEpisodeToMp4(vaultDir, episodeId, onProgress = null) {
  const store = loadAnimeEpisodesStore(vaultDir);
  const ep = store.episodes.find((e) => e.id === episodeId) || store.episodes[0];
  if (!ep) throw new Error(`未找到动漫剧集: ${episodeId}`);
  if (!Array.isArray(ep.scenes) || !ep.scenes.length) {
    throw new Error("该剧集暂无分镜场景，请先导入素材生成剧本");
  }

  const ffmpeg = resolveFfmpegBin();
  const moviesDir = path.join(vaultDir, MOVIES_DIR_NAME);
  fs.mkdirSync(moviesDir, { recursive: true });
  const animeAssetsDir = path.join(vaultDir, ".livepair", "anime-assets");

  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), `livepair_animefilm_${ep.id}_`));
  try {
    const preparedScenes = [];
    const manifestItems = [];

    if (onProgress) onProgress({ pct: 5, message: "正在录制夫妻双人自然对话配音..." });
    const voiceRoot = path.join(workDir, "voices");
    const voiceCacheDir = path.join(vaultDir, ".livepair", "anime-voice-cache");
    fs.mkdirSync(voiceRoot, { recursive: true });

    const resolveAsset = (relOrName) => {
      if (!relOrName) return "";
      const inAssets = path.join(animeAssetsDir, relOrName);
      if (fs.existsSync(inAssets)) return inAssets;
      const inVault = path.resolve(vaultDir, relOrName);
      if (fs.existsSync(inVault)) return inVault;
      return "";
    };

    // Pre-ensure any requested 30fps atmospheric particle loops
    const fxMap = {};
    const requestedFx = new Set(ep.scenes.map((s) => s.atmosphere).filter(Boolean));
    for (const fx of requestedFx) {
      fxMap[fx] = await ensureAtmosphereLoopMp4(vaultDir, fx);
    }

    for (let i = 0; i < ep.scenes.length; i++) {
      const sc = ep.scenes[i];
      const tag = String(i).padStart(3, "0");
      const isChapter = sc.kind === "act_card" || sc.kind === "cinema_chapter";
      let voicePath = null;
      let voiceDur = 0;

      if (sc.dialogue && !isChapter) {
        voicePath = await synthesizeAnimeVoiceLine(sc.dialogue, sc.voiceRole || "male", voiceRoot, `v_${tag}`, voiceCacheDir);
        voiceDur = voicePath ? probeAudioDurationSec(voicePath) : 0;
      }

      const hasEchoPhoto = (sc.kind === "memory_portal" || sc.kind === "cinema_story_echo") && !!resolveAsset(sc.relPath);
      const minDur = isChapter ? Number(sc.durationSec || 3.4) : hasEchoPhoto ? 6.4 : 5.2;
      const finalDur = Number(Math.max(minDur, voiceDur > 0 ? voiceDur + 1.05 : Number(sc.durationSec || minDur)).toFixed(2));
      const fxMp4 = sc.atmosphere && fxMap[sc.atmosphere] ? fxMap[sc.atmosphere] : "";

      if (isChapter) {
        const outBg = path.join(workDir, `ch_${tag}.jpg`);
        manifestItems.push({
          kind: "cinema_chapter",
          outBg,
          actNum: sc.actNum || "",
          title: sc.title || "",
          questDesc: sc.questDesc || "",
          bgArtPath: resolveAsset(sc.bgArt || "")
        });
        preparedScenes.push({ ...sc, kind: "cinema_chapter", tag, finalDur, voicePath: null, outBg, fxMp4: "" });
      } else if (!hasEchoPhoto) {
        const srcAbs = resolveAsset(sc.artFile || sc.pairedAnimeArt || sc.relPath);
        if (!srcAbs) continue;
        const outBg = path.join(workDir, `kf_${tag}.jpg`);
        const outOverlay = path.join(workDir, `ov_${tag}.png`);
        manifestItems.push({
          kind: "cinema_anime",
          srcPath: srcAbs,
          outBg,
          outOverlay,
          dialogue: sc.dialogue || "",
          memoryStamp: sc.memoryStamp || "",
          voiceRole: sc.voiceRole || "male"
        });
        preparedScenes.push({ ...sc, kind: "cinema_anime", tag, finalDur, voicePath, outBg, outOverlay, fxMp4 });
      } else {
        const realPhotoAbs = resolveAsset(sc.relPath);
        const animeArtAbs = resolveAsset(sc.pairedAnimeArt || sc.artFile || "");
        const outAnimeBg = path.join(workDir, `anm_${tag}.jpg`);
        const outRealBg = path.join(workDir, `echo_${tag}.jpg`);
        const outOverlay = path.join(workDir, `ov_${tag}.png`);

        manifestItems.push({
          kind: "cinema_story_echo",
          animeArtPath: animeArtAbs,
          srcPath: realPhotoAbs,
          polaroidNote: sc.polaroidNote || sc.memoryStamp || "",
          outAnimeBg,
          outRealBg,
          outOverlay,
          dialogue: sc.dialogue || "",
          memoryStamp: sc.memoryStamp || "",
          voiceRole: sc.voiceRole || "male"
        });
        preparedScenes.push({
          ...sc,
          kind: "cinema_story_echo",
          tag,
          finalDur,
          voicePath,
          outAnimeBg,
          outRealBg,
          outOverlay,
          fxMp4
        });
      }
    }

    if (onProgress) onProgress({ pct: 24, message: "正在绘制宽银幕动漫电影画幅与真实拍立得回忆纪念卡..." });
    const manifestFile = path.join(workDir, "cinema_anime_manifest.json");
    fs.writeFileSync(manifestFile, JSON.stringify({ items: manifestItems }), "utf8");
    execFileSync(ANIME_STORY_EXE, [manifestFile], { encoding: "utf8", timeout: 180000 });

    if (onProgress) onProgress({ pct: 35, message: "正在合成 1080p 30fps 动态粒子与电影运镜分镜..." });
    const clipPaths = new Array(preparedScenes.length);
    const voiceClipPaths = new Array(preparedScenes.length);

    let cursor = 0;
    let doneCount = 0;
    const concurrency = Math.min(4, Math.max(2, Math.floor(os.cpus().length / 3)));

    async function worker() {
      while (cursor < preparedScenes.length) {
        const idx = cursor++;
        const s = preparedScenes[idx];
        const dur = s.finalDur;
        const frames = Math.round(dur * 30);
        const fadeOutSt = Math.max(0.5, dur - 0.45).toFixed(2);
        const clipOut = path.join(workDir, `vclip_${s.tag}.mp4`);
        const vAudioOut = path.join(workDir, `vaud_${s.tag}.wav`);
        clipPaths[idx] = clipOut;
        voiceClipPaths[idx] = vAudioOut;

        if (s.voicePath && fs.existsSync(s.voicePath)) {
          await execFileAsync(ffmpeg, [
            "-y",
            "-i", s.voicePath,
            "-af", `adelay=360|360,apad=whole_dur=${dur.toFixed(3)}`,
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

        if (s.kind === "cinema_chapter") {
          const zp = buildZoompanExpr("zoom_in", frames);
          await execFileAsync(ffmpeg, [
            "-y",
            "-i", s.outBg,
            "-vf", `${zp},fade=t=in:st=0:d=0.50,fade=t=out:st=${fadeOutSt}:d=0.45,format=yuv420p`,
            "-t", dur.toFixed(2),
            "-r", "30",
            "-c:v", "libx264",
            "-preset", "veryfast",
            "-crf", "18",
            "-an",
            clipOut
          ]);
        } else if (s.kind === "cinema_anime") {
          const zp = buildZoompanExpr(s.motion || "zoom_in", frames);
          if (s.fxMp4 && fs.existsSync(s.fxMp4)) {
            const fc =
              `[0:v]${zp},format=gbrp[bg];` +
              `[1:v]trim=duration=${dur.toFixed(2)},setpts=PTS-STARTPTS,format=gbrp[fx];` +
              `[bg][fx]blend=all_mode=screen:all_opacity=0.38,format=yuv420p[lit];` +
              `[lit][2:v]overlay=0:0:format=auto,fade=t=in:st=0:d=0.42,fade=t=out:st=${fadeOutSt}:d=0.42,format=yuv420p[v]`;
            await execFileAsync(ffmpeg, [
              "-y",
              "-i", s.outBg,
              "-stream_loop", "-1", "-t", dur.toFixed(2), "-i", s.fxMp4,
              "-loop", "1", "-t", dur.toFixed(2), "-i", s.outOverlay,
              "-filter_complex", fc,
              "-map", "[v]",
              "-t", dur.toFixed(2),
              "-r", "30",
              "-c:v", "libx264",
              "-preset", "veryfast",
              "-crf", "18",
              "-an",
              clipOut
            ]);
          } else {
            const fc = `[0:v]${zp}[bg];[bg][1:v]overlay=0:0:format=auto,fade=t=in:st=0:d=0.42,fade=t=out:st=${fadeOutSt}:d=0.42,format=yuv420p[v]`;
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
              "-crf", "18",
              "-an",
              clipOut
            ]);
          }
        } else {
          // CINEMA STORY ECHO: Starts on full-screen living 2D Anime Scene (~58%), then gently reveals untouched Real Polaroid Keepsake (~42%)!
          const xfadeDur = 0.88;
          const animePartDur = Math.max(3.2, Math.min(dur - 2.3, dur * 0.58));
          const realPartDur = dur - animePartDur + xfadeDur;
          const xfadeOffset = (animePartDur - xfadeDur).toFixed(2);
          const f1 = Math.ceil(animePartDur * 30) + 6;
          const f2 = Math.ceil(realPartDur * 30) + 6;
          const zp1 = buildZoompanExpr(s.motion || "pan_right", f1);
          const zp2 = buildZoompanExpr("zoom_in", f2);

          if (s.fxMp4 && fs.existsSync(s.fxMp4)) {
            const fc =
              `[0:v]${zp1},trim=duration=${animePartDur.toFixed(2)},setpts=PTS-STARTPTS[a];` +
              `[1:v]${zp2},trim=duration=${realPartDur.toFixed(2)},setpts=PTS-STARTPTS[b];` +
              `[a][b]xfade=transition=fade:duration=${xfadeDur}:offset=${xfadeOffset},format=gbrp[bg];` +
              `[2:v]trim=duration=${dur.toFixed(2)},setpts=PTS-STARTPTS,format=gbrp[fx];` +
              `[bg][fx]blend=all_mode=screen:all_opacity=0.34,format=yuv420p[lit];` +
              `[lit][3:v]overlay=0:0:format=auto,fade=t=in:st=0:d=0.40,fade=t=out:st=${fadeOutSt}:d=0.42,format=yuv420p[v]`;

            await execFileAsync(ffmpeg, [
              "-y",
              "-i", s.outAnimeBg,
              "-i", s.outRealBg,
              "-stream_loop", "-1", "-t", dur.toFixed(2), "-i", s.fxMp4,
              "-loop", "1", "-t", dur.toFixed(2), "-i", s.outOverlay,
              "-filter_complex", fc,
              "-map", "[v]",
              "-t", dur.toFixed(2),
              "-r", "30",
              "-c:v", "libx264",
              "-preset", "veryfast",
              "-crf", "18",
              "-an",
              clipOut
            ]);
          } else {
            const fc =
              `[0:v]${zp1},trim=duration=${animePartDur.toFixed(2)},setpts=PTS-STARTPTS[a];` +
              `[1:v]${zp2},trim=duration=${realPartDur.toFixed(2)},setpts=PTS-STARTPTS[b];` +
              `[a][b]xfade=transition=fade:duration=${xfadeDur}:offset=${xfadeOffset}[bg];` +
              `[bg][2:v]overlay=0:0:format=auto,fade=t=in:st=0:d=0.40,fade=t=out:st=${fadeOutSt}:d=0.42,format=yuv420p[v]`;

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
              "-crf", "18",
              "-an",
              clipOut
            ]);
          }
        }

        doneCount++;
        if (onProgress) {
          onProgress({
            pct: 36 + Math.round((doneCount / preparedScenes.length) * 52),
            message: `正在渲染动漫电影镜头 (${doneCount}/${preparedScenes.length})...`
          });
        }
      }
    }

    await Promise.all(Array.from({ length: concurrency }, () => worker()));

    const totalTimelineSec = preparedScenes.reduce((acc, s) => acc + s.finalDur, 0);
    if (onProgress) onProgress({ pct: 90, message: "正在录制原声钢琴大提琴电影配乐并混音夫妻对话..." });
    const ostWav = path.join(workDir, "anime_film_ost.wav");
    synthesizeAnimeOstAndSfxWav(ostWav, totalTimelineSec + 1.5);

    const vList = path.join(workDir, "vconcat.txt");
    const aList = path.join(workDir, "aconcat.txt");
    fs.writeFileSync(vList, clipPaths.map((p) => `file '${p.replace(/\\/g, "/")}'`).join("\n"), "utf8");
    fs.writeFileSync(aList, voiceClipPaths.map((p) => `file '${p.replace(/\\/g, "/")}'`).join("\n"), "utf8");

    const fullVoiceWav = path.join(workDir, "full_voice.wav");
    await execFileAsync(ffmpeg, ["-y", "-f", "concat", "-safe", "0", "-i", aList, "-c", "copy", fullVoiceWav]);

    const tmpFinalMp4 = path.join(workDir, "episode_final.mp4");
    const outFinalMp4 = path.join(moviesDir, ep.mp4FileName);

    await execFileAsync(ffmpeg, [
      "-y",
      "-f", "concat",
      "-safe", "0",
      "-i", vList,
      "-i", fullVoiceWav,
      "-i", ostWav,
      "-filter_complex", "[1:a]volume=1.42[vo];[2:a]volume=0.30[bgm];[vo][bgm]amix=inputs=2:duration=first:dropout_transition=0[aout]",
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

    if (onProgress) onProgress({ pct: 100, message: "动漫故事电影合成完成！" });
    return {
      ok: true,
      episodeId: ep.id,
      title: ep.title,
      mp4FileName: ep.mp4FileName,
      mp4AbsPath: outFinalMp4,
      mp4RelPath: `${MOVIES_DIR_NAME}/${ep.mp4FileName}`,
      sizeBytes: st.size,
      durationSec: Math.round(totalTimelineSec),
      scenesCount: preparedScenes.length
    };
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

/**
 * Auto-expands Wife's Perspective Bonus Film when new wife/iPhone photos are imported into the vault!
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

  const sampled = [];
  if (cleanWifeOrCouple.length > 0) {
    const target = Math.min(14, cleanWifeOrCouple.length);
    const step = cleanWifeOrCouple.length / target;
    for (let i = 0; i < target; i++) {
      sampled.push(cleanWifeOrCouple[Math.floor(i * step)]);
    }
  }

  const animeBackdrops = [
    "story_05_pottery_date.jpg",
    "story_07_xiamen_coast.jpg",
    "story_09_dongshan_sunset.jpg",
    "story_11_lawn_wedding.jpg",
    "story_12_phuket_cocktails.jpg",
    "story_14_bangkok_toast_nightmarket.jpg",
    "story_18_family_greenway_finale.jpg"
  ];

  const scenes = [
    {
      kind: "cinema_chapter",
      actNum: "BONUS STORY · 她的镜头里",
      title: "《她眼中的四季与山海》",
      questDesc: `已融合新导入的 ${cleanWifeOrCouple.length} 张照片编排双人番外故事`,
      bgArt: "story_11_lawn_wedding.jpg",
      durationSec: 3.5
    }
  ];

  const dialoguePairs = [
    { role: "wife", line: "翻开我手机里的相册才发现，原来从刚在一起那会儿，我就悄悄存下了这么多瞬间。" },
    { role: "male", line: "哈哈，好多照片我当时都没注意你在拍，现在回看每一张都是最暖的回忆。" },
    { role: "wife", line: "不管是去海边吹风、去夜市找好吃的，还是周末在家发呆，只要两个人在一块儿就很开心。" },
    { role: "male", line: "走过这么多城市和山海，最幸运的就是每一次出发和回家，身边都是你。" },
    { role: "wife", line: "现在又多了咱们的小宝贝，以后我的相册里，大概全都是你们爷俩的笑脸啦。" },
    { role: "male", line: "那以后换我多给你和宝贝拍，把咱们一家三口的每一年都拍成好看的故事。" }
  ];

  sampled.forEach((it, idx) => {
    const dt = String(it.displayTime || "").slice(0, 10);
    const loc = it.locationCity || "温暖记忆";
    const pair = dialoguePairs[idx % dialoguePairs.length];
    scenes.push({
      kind: "cinema_story_echo",
      pairedAnimeArt: animeBackdrops[idx % animeBackdrops.length],
      relPath: it.primaryRelPath,
      voiceRole: pair.role,
      speaker: pair.role === "wife" ? "老婆" : "我",
      atmosphere: idx % 2 === 0 ? "warm_bokeh" : "sakura",
      memoryStamp: `${dt} · ${loc}`,
      polaroidNote: `${dt} · ${loc}`,
      dialogue: pair.line
    });
  });

  return {
    matchedCount: cleanWifeOrCouple.length,
    sampledCount: sampled.length,
    scenes
  };
}
