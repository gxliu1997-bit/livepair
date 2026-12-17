import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { execFileSync, execFile } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");
const ANIME_2D_EXE = path.join(PROJECT_ROOT, "tools", "anime2d.exe");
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
    mp4FileName: "01_我们的动漫故事_纯享角色动画与片尾真照版.mp4",
    seasonLabel: "正片 · 三角色 2D 多层动态动画电影 (主线纯动漫 + 片尾真实照片彩蛋)",
    title: "《从寒窗少年到三口之家 · 我们的动漫故事》",
    subtitle: "三角色登场 ➔ 成电求学 ➔ 陶艺恋爱与厦门海鲜橘子海 ➔ 领证婚礼 ➔ 泰国普吉与曼谷摩的夜市 ➔ 宝贝爬行与秋日骑行 ➔ 片尾真照回放",
    accent: "#1B6B50",
    status: "ready",
    scenes: [
      {
        mode: "chapter_card",
        kicker: "OPENING",
        title: "我们的动漫故事",
        desc: "三角色多层 2D 动画正片 + 片尾真实记忆彩蛋",
        durationSec: 3.4
      }
    ]
  },
  {
    id: "ep2_wife_coop",
    mp4FileName: "02_她的镜头里_双人动漫番外篇.mp4",
    seasonLabel: "番外续篇 · 待导入老婆手机相册扩充新动画与片尾彩蛋",
    title: "《她的镜头里 · 更多恋爱与旅行动画番外》",
    subtitle: "后续导入老婆手机照片后，可一键融合扩充双人角色动画与片尾真实记忆彩蛋",
    accent: "#8F3427",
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
      version: 3,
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
    JSON.stringify({ version: 3, updatedAt: new Date().toISOString(), episodes: cleaned }, null, 2),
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
 * Extracts 30fps normalized RMS speaking amplitude envelope [0..1] from a 44.1kHz stereo 16-bit PCM WAV file!
 * Drives frame-accurate speaking animation on the active anime character sprite.
 */
export function extractVoiceEnvelope30fps(wavPath, totalFrames) {
  const env = new Array(totalFrames).fill(0);
  if (!wavPath || !fs.existsSync(wavPath)) return env;
  try {
    const buf = fs.readFileSync(wavPath);
    if (buf.length <= 64) return env;
    // Find 'data' chunk offset
    let dataOff = 44;
    for (let i = 12; i < Math.min(256, buf.length - 8); i++) {
      if (buf[i] === 0x64 && buf[i + 1] === 0x61 && buf[i + 2] === 0x74 && buf[i + 3] === 0x61) {
        dataOff = i + 8;
        break;
      }
    }
    const bytesPerSampleFrame = 4; // 16-bit stereo
    const samplesPerVideoFrame = Math.floor(44100 / 30); // 1470

    const raw = new Float32Array(totalFrames);
    for (let f = 0; f < totalFrames; f++) {
      const startByte = dataOff + f * samplesPerVideoFrame * bytesPerSampleFrame;
      if (startByte >= buf.length - 4) break;
      const endByte = Math.min(buf.length - 4, startByte + samplesPerVideoFrame * bytesPerSampleFrame);
      let sumSq = 0;
      let count = 0;
      for (let p = startByte; p < endByte; p += 16) {
        const s = buf.readInt16LE(p) / 32768.0;
        sumSq += s * s;
        count++;
      }
      const rms = count > 0 ? Math.sqrt(sumSq / count) : 0;
      raw[f] = Math.min(1.0, rms / 0.13);
    }
    // 3-tap smooth so character motion is supple
    for (let f = 0; f < totalFrames; f++) {
      const prev = f > 0 ? raw[f - 1] : raw[f];
      const next = f + 1 < totalFrames ? raw[f + 1] : raw[f];
      env[f] = Number(((prev * 0.25 + raw[f] * 0.5 + next * 0.25)).toFixed(3));
    }
    return env;
  } catch {
    return env;
  }
}

export async function synthesizeAnimeVoiceLine(text, voiceRole, outAudioDir, baseName, cacheDir = "") {
  const cleanText = String(text || "").trim();
  if (!cleanText) return null;

  const isWife = voiceRole === "wife" || voiceRole === "female";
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

export function synthesizeAnimeOstAndSfxWav(outWavPath, totalDurationSec) {
  const sampleRate = 44100;
  const totalSamples = Math.max(sampleRate * 5, Math.ceil(totalDurationSec * sampleRate));
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  const m2f = (m) => 440 * Math.pow(2, (m - 69) / 12);

  const FILM_CHORDS = [
    [48, 55, 60, 64, 67, 71, 74, 79],
    [47, 55, 59, 62, 67, 71, 74, 79],
    [45, 52, 57, 60, 64, 69, 72, 76],
    [40, 47, 55, 59, 64, 67, 71, 74],
    [41, 48, 57, 60, 64, 69, 72, 76],
    [40, 48, 55, 60, 64, 67, 72, 76],
    [38, 45, 53, 57, 60, 65, 69, 74],
    [43, 50, 55, 59, 62, 67, 71, 74]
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
    addWarmStrings(t0, c[0], barSec * 1.06, 0.075, -0.2);
    addWarmStrings(t0, c[2], barSec * 1.06, 0.055, 0.22);
    addWarmStrings(t0, c[3], barSec * 1.06, 0.045, -0.12);

    const eighth = barSec / 8;
    for (let s = 0; s < 8; s++) {
      const n = c[arpPattern[s]];
      addPianoNote(t0 + s * eighth, n, eighth * 3.0, s === 0 ? 0.13 : 0.085, (s - 3.5) * 0.1);
    }
    const melNote = c[melodyContour[b % melodyContour.length]];
    addPianoNote(t0 + eighth * 2, melNote, barSec * 0.55, 0.095, 0.16);
    if (b % 2 === 1) {
      addPianoNote(t0 + eighth * 6, c[6], barSec * 0.42, 0.08, -0.14);
    }
  }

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

function detectNvencSupport(ffmpegBin) {
  try {
    const out = execFileSync(ffmpegBin, ["-hide_banner", "-encoders"], { encoding: "utf8", timeout: 5000 });
    return out.includes("h264_nvenc");
  } catch {
    return false;
  }
}

/**
 * Renders the 30fps Multi-Layer 2D Animated Character Film + Ending Real-Photo Credits Roll!
 */
export async function renderAnimeEpisodeToMp4(vaultDir, episodeId, onProgress = null) {
  const store = loadAnimeEpisodesStore(vaultDir);
  const ep = store.episodes.find((e) => e.id === episodeId) || store.episodes[0];
  if (!ep) throw new Error(`未找到动漫剧集: ${episodeId}`);
  if (!Array.isArray(ep.scenes) || !ep.scenes.length) {
    throw new Error("该剧集暂无动画场景，请先生成剧本");
  }

  const ffmpeg = resolveFfmpegBin();
  const useNvenc = detectNvencSupport(ffmpeg);
  const moviesDir = path.join(vaultDir, MOVIES_DIR_NAME);
  fs.mkdirSync(moviesDir, { recursive: true });
  const animeAssetsDir = path.join(vaultDir, ".livepair", "anime-assets");

  const resolveAsset = (relOrName) => {
    if (!relOrName) return "";
    const inAssets = path.join(animeAssetsDir, relOrName);
    if (fs.existsSync(inAssets)) return inAssets;
    const inVault = path.resolve(vaultDir, relOrName);
    if (fs.existsSync(inVault)) return inVault;
    return "";
  };

  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), `livepair_anime2d_${ep.id}_`));
  try {
    if (onProgress) onProgress({ pct: 6, message: "正在录制夫妻双人自然对话配音并提取 30fps 语音口型律动包络..." });
    const voiceRoot = path.join(workDir, "voices");
    const voiceCacheDir = path.join(vaultDir, ".livepair", "anime-voice-cache");
    fs.mkdirSync(voiceRoot, { recursive: true });

    const animatorScenes = [];
    const voiceClipPaths = [];

    for (let i = 0; i < ep.scenes.length; i++) {
      const sc = ep.scenes[i];
      const tag = String(i).padStart(3, "0");
      const mode = sc.mode || (sc.kind === "cinema_chapter" || sc.kind === "act_card" ? "chapter_card" : "walk_across");
      const isSilentCard = mode === "chapter_card" || (mode === "ending_real_photo" && !sc.dialogue);

      let rawVoicePath = null;
      let voiceDur = 0;
      if (sc.dialogue && !isSilentCard) {
        rawVoicePath = await synthesizeAnimeVoiceLine(sc.dialogue, sc.voiceRole || "male", voiceRoot, `v_${tag}`, voiceCacheDir);
        voiceDur = rawVoicePath ? probeAudioDurationSec(rawVoicePath) : 0;
      }

      const defaultMin = mode === "chapter_card" ? 3.2 : mode === "ending_real_photo" ? 2.9 : mode === "cast_intro" ? 6.5 : 5.4;
      const finalDur = Number(
        Math.max(Number(sc.durationSec || defaultMin), voiceDur > 0 ? voiceDur + 0.95 : Number(sc.durationSec || defaultMin)).toFixed(2)
      );
      const totalFrames = Math.max(15, Math.round(finalDur * 30));

      // Build exact-duration 44.1kHz stereo WAV for this scene AND extract 30fps RMS envelope!
      const vAudioOut = path.join(workDir, `vaud_${tag}.wav`);
      if (rawVoicePath && fs.existsSync(rawVoicePath)) {
        await execFileAsync(ffmpeg, [
          "-y",
          "-i", rawVoicePath,
          "-af", `adelay=320|320,apad=whole_dur=${finalDur.toFixed(3)}`,
          "-t", finalDur.toFixed(3),
          "-ar", "44100",
          "-ac", "2",
          vAudioOut
        ]);
      } else {
        await execFileAsync(ffmpeg, [
          "-y",
          "-f", "lavfi",
          "-i", "anullsrc=r=44100:cl=stereo",
          "-t", finalDur.toFixed(3),
          vAudioOut
        ]);
      }
      voiceClipPaths.push(vAudioOut);
      const voiceEnv = rawVoicePath ? extractVoiceEnvelope30fps(vAudioOut, totalFrames) : [];

      animatorScenes.push({
        ...sc,
        mode,
        durationSec: finalDur,
        bgPath: resolveAsset(sc.bg || sc.bgArt || ""),
        sp1Path: resolveAsset(sc.sp1 || ""),
        sp2Path: resolveAsset(sc.sp2 || ""),
        sp3Path: resolveAsset(sc.sp3 || ""),
        photoPath: resolveAsset(sc.photo || sc.relPath || ""),
        stamp: sc.stamp || sc.memoryStamp || "",
        kicker: sc.kicker || sc.actNum || "",
        title: sc.title || "",
        desc: sc.desc || sc.questDesc || "",
        fx: sc.fx || sc.atmosphere || "",
        voiceEnv
      });
    }

    const shardCount = Math.min(4, animatorScenes.length);
    if (onProgress) onProgress({ pct: 32, message: `正在并行启动 ${shardCount} 路 30fps 多层角色与视差动画引擎渲染...` });

    const shardMp4s = [];
    const perShard = Math.ceil(animatorScenes.length / shardCount);
    const shardJobs = [];

    for (let s = 0; s < shardCount; s++) {
      const startScene = s * perShard;
      const endScene = Math.min(animatorScenes.length, startScene + perShard);
      if (startScene >= endScene) continue;

      const shardOut = path.join(workDir, `video_shard_${s}.mp4`);
      const shardSpec = path.join(workDir, `spec_shard_${s}.json`);
      shardMp4s.push(shardOut);

      fs.writeFileSync(
        shardSpec,
        JSON.stringify({
          ffmpegBin: ffmpeg,
          outVideoMp4: shardOut,
          useNvenc: useNvenc && shardCount <= 3,
          startScene,
          endScene,
          scenes: animatorScenes
        }),
        "utf8"
      );

      shardJobs.push(execFileAsync(ANIME_2D_EXE, [shardSpec], { timeout: 300000 }));
    }

    await Promise.all(shardJobs);

    const silentVideoMp4 = path.join(workDir, "video_2d_raw.mp4");
    if (shardMp4s.length === 1) {
      fs.copyFileSync(shardMp4s[0], silentVideoMp4);
    } else {
      const sList = path.join(workDir, "sconcat.txt");
      fs.writeFileSync(sList, shardMp4s.map((p) => `file '${p.replace(/\\/g, "/")}'`).join("\n"), "utf8");
      await execFileAsync(ffmpeg, ["-y", "-f", "concat", "-safe", "0", "-i", sList, "-c", "copy", silentVideoMp4]);
    }

    const totalTimelineSec = animatorScenes.reduce((acc, s) => acc + s.durationSec, 0);
    if (onProgress) onProgress({ pct: 86, message: "正在合成原声钢琴弦乐电影配乐并混音夫妻双人对话..." });

    const ostWav = path.join(workDir, "ost.wav");
    synthesizeAnimeOstAndSfxWav(ostWav, totalTimelineSec + 1.5);

    const aList = path.join(workDir, "aconcat.txt");
    fs.writeFileSync(aList, voiceClipPaths.map((p) => `file '${p.replace(/\\/g, "/")}'`).join("\n"), "utf8");
    const fullVoiceWav = path.join(workDir, "full_voice.wav");
    await execFileAsync(ffmpeg, ["-y", "-f", "concat", "-safe", "0", "-i", aList, "-c", "copy", fullVoiceWav]);

    const tmpFinalMp4 = path.join(workDir, "final_movie.mp4");
    const outFinalMp4 = path.join(moviesDir, ep.mp4FileName);

    await execFileAsync(ffmpeg, [
      "-y",
      "-i", silentVideoMp4,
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

    if (onProgress) onProgress({ pct: 100, message: "2D 角色动画电影与片尾真实记忆彩蛋合成完成！" });
    return {
      ok: true,
      episodeId: ep.id,
      title: ep.title,
      mp4FileName: ep.mp4FileName,
      mp4AbsPath: outFinalMp4,
      mp4RelPath: `${MOVIES_DIR_NAME}/${ep.mp4FileName}`,
      sizeBytes: st.size,
      durationSec: Math.round(totalTimelineSec),
      scenesCount: animatorScenes.length
    };
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

/**
 * Expands Season 2 / Bonus Anime Episode when wife's photos are imported:
 * Pure 2D character animation scenes first, followed by newly imported real photos ONLY in the ending credits roll!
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
      return (
        /apple|iphone/i.test(`${it.make || ""} ${it.model || ""} ${it.deviceFamily || ""}`) ||
        /老婆|妻子|爱人|婚|情侣|家庭/i.test(`${it.album || ""} ${it.eventAlbum || ""}`)
      );
    })
    .sort((a, b) => String(a.displayTime || "").localeCompare(String(b.displayTime || "")));

  const sampled = [];
  if (cleanWifeOrCouple.length > 0) {
    const target = Math.min(8, cleanWifeOrCouple.length);
    const step = cleanWifeOrCouple.length / target;
    for (let i = 0; i < target; i++) sampled.push(cleanWifeOrCouple[Math.floor(i * step)]);
  }

  const scenes = [
    {
      mode: "chapter_card",
      kicker: "番外篇 · 她的视角",
      title: "《她眼中的四季与山海》",
      desc: "主线纯享 2D 角色动画 + 片尾新导入真实记忆回放",
      bg: "bg_09_wedding_lawn.jpg",
      fx: "sakura",
      durationSec: 3.4
    },
    {
      mode: "walk_across",
      bg: "bg_06_xiamen_coast.jpg",
      sp1: "spr_06_couple_xiamen_walk.jpg",
      startX: 520,
      endX: 1280,
      charH: 790,
      feetY: 1015,
      fx: "sea_sparkle",
      voiceRole: "wife",
      stamp: "她的视角 · 海边漫步",
      dialogue: "翻开我手机里的相册才发现，原来从刚谈恋爱去海边吹风开始，我就悄悄记录了这么多关于我们的细节。"
    },
    {
      mode: "duo_stage",
      bg: "bg_10_phuket_sunset.jpg",
      sp1: "spr_10a_meiqi_cocktail.jpg",
      sp2: "spr_10b_xin_cocktail.jpg",
      leftIsWife: true,
      clink: true,
      fx: "sea_sparkle",
      voiceRole: "male",
      stamp: "双人旅途 · 落日碰杯",
      dialogue: "走过这么多城市与海岸，最开心的就是每一次碰杯、每一次出发，对面坐着的永远是你。"
    },
    {
      mode: "side_scroll_ride",
      bg: "bg_15_autumn_greenway.jpg",
      sp1: "spr_15_family_bike_trailer.jpg",
      scrollSpeed: 230,
      charH: 730,
      feetY: 995,
      fx: "ginkgo",
      voiceRole: "wife",
      stamp: "三口之家 · 追风日常",
      dialogue: "现在小拖车里又多了咱们的宝贝，接下来就把我们手机里珍藏的真实照片，在片尾一幕幕放出来吧！"
    },
    {
      mode: "chapter_card",
      kicker: "片尾彩蛋 · 真实记忆回放",
      title: "动画背后的真实瞬间",
      desc: `已收录新导入相册中的 ${sampled.length} 张精选真实原片`,
      bg: "bg_00_intro_sky_meadow.jpg",
      fx: "warm_bokeh",
      durationSec: 3.0
    }
  ];

  sampled.forEach((it) => {
    const dt = String(it.displayTime || "").slice(0, 10);
    const loc = it.locationCity || "美好瞬间";
    scenes.push({
      mode: "ending_real_photo",
      photo: it.primaryRelPath,
      stamp: `${dt} · ${loc}`,
      dialogue: "",
      durationSec: 2.8
    });
  });

  return {
    matchedCount: cleanWifeOrCouple.length,
    sampledCount: sampled.length,
    scenes
  };
}
