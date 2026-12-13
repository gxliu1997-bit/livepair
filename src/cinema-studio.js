import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync, execFile } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");
const CINEMA_FRAME_EXE = path.join(PROJECT_ROOT, "tools", "cinemaframe.exe");
const PORTABLE_FFMPEG = "E:/agy/.toolchains/ffmpeg/bin/ffmpeg.exe";

const CINEMA_JSON_REL = path.join(".livepair", "cinema-projects.json");
const MOVIES_DIR_NAME = "AI_Movies";

export function resolveFfmpegPath() {
  if (fs.existsSync(PORTABLE_FFMPEG)) return PORTABLE_FFMPEG;
  return "ffmpeg";
}

export const DEFAULT_FILMS = [
  {
    id: "film_me",
    mp4FileName: "01_关于我的故事.mp4",
    title: "少年与山海 · 关于我的故事",
    subtitle: "个人成长、旅途足迹与生活热爱纪念短片",
    mood: "inspire",
    theme: { accent: "#38bdf8", bgTop: "#091326", bgBottom: "#172a46" },
    slides: [
      {
        kind: "chapter",
        kicker: "FILM 01 · PERSONAL CHRONICLE",
        title: "少年与山海 · 关于我的故事",
        subtitle: "致敬一路奔跑与热爱生活的自己",
        durationSec: 3.8
      }
    ]
  },
  {
    id: "film_couple",
    mp4FileName: "02_我和老婆的山海岁月.mp4",
    title: "山海皆可平 · 我们的岁月情书",
    subtitle: "相识相知、跨越山海与四季相伴纪念短片",
    mood: "romance",
    theme: { accent: "#f472b6", bgTop: "#1f0c1d", bgBottom: "#311630" },
    slides: [
      {
        kind: "chapter",
        kicker: "FILM 02 · OUR LOVE STORY",
        title: "山海皆可平 · 我们的岁月情书",
        subtitle: "谢谢你陪我走过四季山海",
        durationSec: 3.8
      }
    ]
  },
  {
    id: "film_child",
    mp4FileName: "03_宝贝成长纪念册.mp4",
    title: "欢迎来到这个世界 · 宝贝成长纪念册",
    subtitle: "初生啼哭、百日萌趣与成长第一次纪念短片",
    mood: "lullaby",
    theme: { accent: "#fbbf24", bgTop: "#1c1608", bgBottom: "#2d2210" },
    slides: [
      {
        kind: "chapter",
        kicker: "FILM 03 · GROWING UP",
        title: "欢迎来到这个世界 · 宝贝成长纪念册",
        subtitle: "愿你一生健康、快乐、自由、悠然",
        durationSec: 3.8
      }
    ]
  }
];

export function getMoviesOutputDir(vaultDir) {
  return path.join(vaultDir, MOVIES_DIR_NAME);
}

export function enrichFilmStatus(vaultDir, film) {
  const mp4Abs = path.join(getMoviesOutputDir(vaultDir), film.mp4FileName);
  const exists = fs.existsSync(mp4Abs);
  const stat = exists ? fs.statSync(mp4Abs) : null;
  const totalSec = (film.slides || []).reduce((acc, s) => acc + Number(s.durationSec || 4.4), 0);
  return {
    ...film,
    mp4RelPath: `${MOVIES_DIR_NAME}/${film.mp4FileName}`,
    mp4Exists: exists,
    mp4SizeBytes: stat ? stat.size : 0,
    mp4UpdatedAt: stat ? stat.mtime.toISOString() : "",
    estimatedDurationSec: Math.round(totalSec)
  };
}

export function loadCinemaStore(vaultDir) {
  const file = path.join(vaultDir, CINEMA_JSON_REL);
  let store = null;
  if (fs.existsSync(file)) {
    try {
      store = JSON.parse(fs.readFileSync(file, "utf8"));
    } catch {
      store = null;
    }
  }
  if (!store || !Array.isArray(store.films) || !store.films.length) {
    store = {
      version: 1,
      updatedAt: new Date().toISOString(),
      films: JSON.parse(JSON.stringify(DEFAULT_FILMS))
    };
    saveCinemaStore(vaultDir, store);
  }
  return {
    ...store,
    moviesDir: getMoviesOutputDir(vaultDir),
    films: store.films.map((f) => enrichFilmStatus(vaultDir, f))
  };
}

export function saveCinemaStore(vaultDir, store) {
  const metaDir = path.join(vaultDir, ".livepair");
  fs.mkdirSync(metaDir, { recursive: true });
  const cleanFilms = (store.films || []).map((f) => {
    const { mp4RelPath, mp4Exists, mp4SizeBytes, mp4UpdatedAt, estimatedDurationSec, ...persisted } = f;
    return persisted;
  });
  const payload = {
    version: 1,
    updatedAt: new Date().toISOString(),
    films: cleanFilms
  };
  fs.writeFileSync(path.join(vaultDir, CINEMA_JSON_REL), JSON.stringify(payload, null, 2), "utf8");
}

/**
 * Pure Node.js Stereo Felt-Piano & Warm Strings/Music-Box WAV Synthesizer (44.1kHz, 16-bit Stereo)
 * 100% royalty-free, rich chord voicings tailored to each film's emotional arc!
 */
export function synthesizeAmbientPianoWav(outWavPath, durationSec, mood = "inspire") {
  const sampleRate = 44100;
  const totalSamples = Math.max(sampleRate * 4, Math.ceil(durationSec * sampleRate));
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  // MIDI note to Hz
  const m2f = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // Emotional chord progressions (MIDI notes: [bass, padLow, padMid, arp1, arp2, arp3, arp4, melodyTop])
  const PROGRESSIONS = {
    inspire: {
      beatSec: 0.56, // ~107 BPM eighth/quarter arpeggio feel
      chords: [
        // Cmaj9 -> G/B -> Am7 -> Fmaj7 -> Cadd9 -> Gsus4 -> Dm7 -> G9
        [48, 55, 60, 64, 67, 71, 74, 79],
        [47, 55, 59, 62, 67, 71, 74, 79],
        [45, 52, 57, 60, 64, 67, 72, 76],
        [41, 48, 57, 60, 65, 69, 72, 77],
        [48, 55, 60, 64, 67, 72, 74, 81],
        [43, 50, 55, 60, 62, 67, 71, 74],
        [50, 57, 60, 65, 69, 72, 76, 77],
        [43, 50, 59, 62, 65, 67, 74, 79]
      ]
    },
    romance: {
      beatSec: 0.62, // Warm romantic Fmaj7 -> Dm9 -> Bbmaj7 -> C9
      chords: [
        [41, 48, 57, 60, 65, 69, 72, 77],
        [40, 48, 55, 60, 64, 67, 72, 76],
        [50, 57, 60, 65, 69, 72, 76, 81],
        [45, 52, 57, 60, 64, 69, 72, 76],
        [46, 53, 58, 62, 65, 69, 74, 77],
        [41, 48, 57, 60, 65, 69, 72, 76],
        [43, 50, 58, 62, 67, 70, 74, 79],
        [48, 55, 58, 64, 67, 72, 74, 76]
      ]
    },
    lullaby: {
      beatSec: 0.58, // Tender music-box + felt piano Gmaj7 -> D/F# -> Em7 -> Cadd9
      chords: [
        [43, 50, 59, 62, 67, 71, 74, 79],
        [42, 50, 57, 62, 66, 69, 74, 78],
        [40, 47, 55, 59, 64, 67, 71, 76],
        [38, 45, 54, 59, 62, 66, 69, 74],
        [48, 55, 60, 64, 67, 71, 74, 79],
        [43, 50, 59, 62, 67, 71, 74, 78],
        [45, 52, 57, 60, 64, 67, 72, 76],
        [50, 57, 60, 66, 69, 74, 78, 81]
      ]
    }
  };

  const cfg = PROGRESSIONS[mood] || PROGRESSIONS.inspire;
  const beatSec = cfg.beatSec;
  const barSec = beatSec * 8;

  function addPianoNote(startTimeSec, midiNote, durSec, amp, pan = 0, bellMix = 0.15) {
    const startIdx = Math.floor(startTimeSec * sampleRate);
    if (startIdx >= totalSamples) return;
    const len = Math.min(Math.floor(durSec * sampleRate), totalSamples - startIdx);
    const freq = m2f(midiNote);
    const lGain = amp * Math.cos(((pan + 1) * Math.PI) / 4);
    const rGain = amp * Math.sin(((pan + 1) * Math.PI) / 4);
    const attackSamples = Math.max(1, Math.floor(0.014 * sampleRate));

    for (let i = 0; i < len; i++) {
      const t = i / sampleRate;
      const att = i < attackSamples ? i / attackSamples : 1.0;
      const env = att * (0.72 * Math.exp(-t * 1.65) + 0.28 * Math.exp(-t * 0.55));
      const releaseTail = i > len - 2200 ? (len - i) / 2200 : 1.0;
      // Warm felt piano harmonics + subtle detuned chorus + bell shimmer
      const s =
        0.64 * Math.sin(2 * Math.PI * freq * t) +
        0.21 * Math.sin(2 * Math.PI * (freq * 2.0006) * t) * Math.exp(-t * 2.4) +
        0.09 * Math.sin(2 * Math.PI * (freq * 3.001) * t) * Math.exp(-t * 3.6) +
        bellMix * Math.sin(2 * Math.PI * (freq * 4.0) * t) * Math.exp(-t * 5.2);
      const val = s * env * releaseTail;
      left[startIdx + i] += val * lGain;
      right[startIdx + i] += val * rGain;
    }
  }

  function addWarmPad(startTimeSec, midiNote, durSec, amp, pan = 0) {
    const startIdx = Math.floor(startTimeSec * sampleRate);
    if (startIdx >= totalSamples) return;
    const len = Math.min(Math.floor(durSec * sampleRate), totalSamples - startIdx);
    const freq = m2f(midiNote);
    const lGain = amp * Math.cos(((pan + 1) * Math.PI) / 4);
    const rGain = amp * Math.sin(((pan + 1) * Math.PI) / 4);

    for (let i = 0; i < len; i++) {
      const t = i / sampleRate;
      const norm = i / len;
      const env = Math.sin(Math.PI * norm); // Smooth swell in & out
      const s = 0.75 * Math.sin(2 * Math.PI * freq * t) + 0.25 * Math.sin(2 * Math.PI * freq * 2 * t);
      left[startIdx + i] += s * env * lGain;
      right[startIdx + i] += s * env * rGain;
    }
  }

  const arpPattern = [0, 3, 4, 5, 6, 4, 7, 5];
  const bellMix = mood === "lullaby" ? 0.28 : 0.12;
  let barIdx = 0;

  for (let t = 0; t < durationSec; t += barSec) {
    const chord = cfg.chords[barIdx % cfg.chords.length];
    // Warm sustained bass & mid pad
    addWarmPad(t, chord[0], barSec * 1.04, 0.085, -0.15);
    addWarmPad(t, chord[1], barSec * 1.04, 0.065, 0.15);
    addWarmPad(t, chord[2], barSec * 1.04, 0.055, 0.0);

    // Expressive arpeggiated piano notes across the 8 beats of the bar
    for (let b = 0; b < 8; b++) {
      const noteTime = t + b * beatSec;
      if (noteTime >= durationSec - 0.5) break;
      const noteMidi = chord[arpPattern[b]];
      const vel = b === 0 ? 0.155 : b === 4 ? 0.135 : b === 6 ? 0.125 : 0.105;
      const pan = ((b % 4) - 1.5) * 0.22;
      addPianoNote(noteTime, noteMidi, beatSec * 3.4, vel, pan, bellMix);

      // Gentle upper octave grace note on beat 2 & 6 every other bar
      if (barIdx % 2 === 1 && (b === 2 || b === 6)) {
        addPianoNote(noteTime + beatSec * 0.5, chord[7], beatSec * 2.6, 0.075, -pan, bellMix + 0.08);
      }
    }
    barIdx++;
  }

  // Apply master fade-in (1.4s), master fade-out (2.8s), and soft limiter -> write 16-bit Stereo WAV
  const fadeInSamples = Math.min(totalSamples, Math.floor(1.4 * sampleRate));
  const fadeOutSamples = Math.min(totalSamples, Math.floor(2.8 * sampleRate));

  const dataBytes = totalSamples * 4; // 2 channels * 2 bytes
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(2, 22); // Stereo
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(dataBytes, 40);

  let offset = 44;
  for (let i = 0; i < totalSamples; i++) {
    let gain = 0.92;
    if (i < fadeInSamples) gain *= i / fadeInSamples;
    if (i > totalSamples - fadeOutSamples) gain *= (totalSamples - i) / fadeOutSamples;

    const l = Math.tanh(left[i] * gain);
    const r = Math.tanh(right[i] * gain);
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(l * 30500))), offset);
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(r * 30500))), offset + 2);
    offset += 4;
  }

  fs.mkdirSync(path.dirname(outWavPath), { recursive: true });
  fs.writeFileSync(outWavPath, buf);
}

function execFileAsync(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    execFile(cmd, args, { maxBuffer: 25 * 1024 * 1024, ...opts }, (err, stdout, stderr) => {
      if (err) {
        reject(new Error(`${cmd} failed: ${stderr || err.message}`));
        return;
      }
      resolve({ stdout, stderr });
    });
  });
}

function buildZoompanFilter(motion, frames) {
  // Upscale to 3840x2160 first to eliminate FFmpeg sub-pixel rounding jitter, then smooth Ken Burns @ 1920x1080 30fps!
  const d = Math.max(30, frames);
  const step = (0.11 / d).toFixed(6);
  if (motion === "zoom_out") {
    return `scale=3840:2160,zoompan=z='if(eq(on,1),1.12,max(1.001,zoom-${step}))':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${d}:s=1920x1080:fps=30`;
  }
  if (motion === "pan_right") {
    return `scale=3840:2160,zoompan=z='1.10':x='(iw-iw/zoom)*(on/${d})':y='ih/2-(ih/zoom/2)':d=${d}:s=1920x1080:fps=30`;
  }
  if (motion === "pan_left") {
    return `scale=3840:2160,zoompan=z='1.10':x='(iw-iw/zoom)*(1-on/${d})':y='ih/2-(ih/zoom/2)':d=${d}:s=1920x1080:fps=30`;
  }
  // Default: gentle zoom_in
  return `scale=3840:2160,zoompan=z='min(zoom+${step},1.12)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${d}:s=1920x1080:fps=30`;
}

/**
 * Full-HD 1080p 30fps Animated Short Film Renderer
 */
export async function renderCinemaFilmToMp4(vaultDir, filmId, onProgress = null) {
  const store = loadCinemaStore(vaultDir);
  const film = store.films.find((f) => f.id === filmId);
  if (!film) throw new Error(`未找到短片项目: ${filmId}`);

  const ffmpeg = resolveFfmpegPath();
  const moviesDir = getMoviesOutputDir(vaultDir);
  fs.mkdirSync(moviesDir, { recursive: true });

  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), `livepair_cinema_${filmId}_`));
  try {
    // 1. Build frame & subtitle manifest for cinemaframe.exe
    const validSlides = [];
    const manifestItems = [];

    for (let i = 0; i < (film.slides || []).length; i++) {
      const s = film.slides[i];
      const tag = String(i).padStart(3, "0");
      const outBg = path.join(workDir, `bg_${tag}.jpg`);
      const outOverlay = path.join(workDir, `ov_${tag}.png`);

      if (s.kind === "chapter") {
        manifestItems.push({
          kind: "chapter",
          outBg,
          kicker: s.kicker || "",
          title: s.title || "",
          subtitle: s.subtitle || ""
        });
        validSlides.push({ ...s, idx: i, tag, outBg, outOverlay: null });
      } else {
        const srcAbs = path.resolve(vaultDir, String(s.relPath || ""));
        if (!fs.existsSync(srcAbs)) continue;
        manifestItems.push({
          kind: "photo",
          srcPath: srcAbs,
          outBg,
          outOverlay,
          badge: s.badge || "",
          caption: s.caption || "",
          subCaption: s.subCaption || ""
        });
        validSlides.push({ ...s, idx: i, tag, outBg, outOverlay });
      }
    }

    if (!validSlides.length) {
      throw new Error("该短片没有可用的有效照片分镜");
    }

    const manifestPath = path.join(workDir, "manifest.json");
    fs.writeFileSync(
      manifestPath,
      JSON.stringify({
        accent: (film.theme && film.theme.accent) || "#38bdf8",
        bgTop: (film.theme && film.theme.bgTop) || "#091326",
        bgBottom: (film.theme && film.theme.bgBottom) || "#172a46",
        items: manifestItems
      }),
      "utf8"
    );

    if (onProgress) onProgress({ stage: "frames", pct: 8, message: "正在高清排版照片画幅与电影字幕图层..." });
    execFileSync(CINEMA_FRAME_EXE, [manifestPath], { encoding: "utf8", timeout: 120000 });

    // 2. Synthesize warm stereo piano soundtrack matching exact total duration
    const totalDurationSec = validSlides.reduce((acc, s) => acc + Number(s.durationSec || 4.4), 0);
    const wavPath = path.join(workDir, "soundtrack.wav");
    if (onProgress) onProgress({ stage: "audio", pct: 16, message: "正在合成无版权立体声钢琴与弦乐伴奏..." });
    synthesizeAmbientPianoWav(wavPath, totalDurationSec + 1.0, film.mood || "inspire");

    // 3. Render each 1080p 30fps Ken Burns clip with 4-worker concurrency
    const clipPaths = new Array(validSlides.length);
    let completedClips = 0;
    const concurrency = Math.min(4, Math.max(2, Math.floor(os.cpus().length / 3)));

    let cursor = 0;
    async function worker() {
      while (cursor < validSlides.length) {
        const myIdx = cursor++;
        const s = validSlides[myIdx];
        const dur = Number(s.durationSec || (s.kind === "chapter" ? 3.5 : 4.5));
        const frames = Math.round(dur * 30);
        const fadeOutStart = Math.max(0.5, dur - 0.48).toFixed(2);
        const clipOut = path.join(workDir, `clip_${s.tag}.mp4`);
        clipPaths[myIdx] = clipOut;

        let args;
        if (s.kind === "chapter" || !s.outOverlay) {
          const zp = buildZoompanFilter("zoom_in", frames);
          const vf = `${zp},fade=t=in:st=0:d=0.48,fade=t=out:st=${fadeOutStart}:d=0.48,format=yuv420p`;
          args = [
            "-y",
            "-i", s.outBg,
            "-vf", vf,
            "-t", dur.toFixed(2),
            "-r", "30",
            "-c:v", "libx264",
            "-preset", "veryfast",
            "-crf", "19",
            "-an",
            clipOut
          ];
        } else {
          const zp = buildZoompanFilter(s.motion || "zoom_in", frames);
          const fc = `[0:v]${zp}[bg];[bg][1:v]overlay=0:0:format=auto,fade=t=in:st=0:d=0.42,fade=t=out:st=${fadeOutStart}:d=0.45,format=yuv420p[v]`;
          args = [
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
          ];
        }

        await execFileAsync(ffmpeg, args);
        completedClips++;
        if (onProgress) {
          const pct = 18 + Math.round((completedClips / validSlides.length) * 72);
          onProgress({
            stage: "clips",
            pct,
            message: `正在渲染 1080p 动态运镜分镜 (${completedClips}/${validSlides.length})...`
          });
        }
      }
    }

    await Promise.all(Array.from({ length: concurrency }, () => worker()));

    // 4. Concatenate clips & mux stereo AAC piano soundtrack into final faststart MP4
    const concatListFile = path.join(workDir, "concat.txt");
    const concatLines = clipPaths.map((p) => `file '${p.replace(/\\/g, "/").replace(/'/g, "'\\''")}'`);
    fs.writeFileSync(concatListFile, concatLines.join("\n"), "utf8");

    const outMp4Abs = path.join(moviesDir, film.mp4FileName);
    const tmpMp4Abs = path.join(workDir, "final_out.mp4");

    if (onProgress) onProgress({ stage: "mux", pct: 94, message: "正在混音封装最终 1080p MP4 成片..." });
    await execFileAsync(ffmpeg, [
      "-y",
      "-f", "concat",
      "-safe", "0",
      "-i", concatListFile,
      "-i", wavPath,
      "-c:v", "copy",
      "-c:a", "aac",
      "-b:a", "192k",
      "-shortest",
      "-movflags", "+faststart",
      tmpMp4Abs
    ]);

    fs.copyFileSync(tmpMp4Abs, outMp4Abs);
    const st = fs.statSync(outMp4Abs);

    if (onProgress) onProgress({ stage: "done", pct: 100, message: "渲染完成！" });
    return {
      ok: true,
      filmId: film.id,
      title: film.title,
      mp4FileName: film.mp4FileName,
      mp4AbsPath: outMp4Abs,
      mp4RelPath: `${MOVIES_DIR_NAME}/${film.mp4FileName}`,
      sizeBytes: st.size,
      durationSec: Math.round(totalDurationSec),
      slidesRendered: validSlides.length
    };
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}
