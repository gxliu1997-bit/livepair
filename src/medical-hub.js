import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");
const WIN_OCR_EXE = path.join(PROJECT_ROOT, "tools", "winocr.exe");

const MEDICAL_JSON_REL = path.join(".livepair", "medical-records.json");
const MEDICAL_DIR_NAME = "MedicalRecords";

export const RECORD_TYPES = {
  outpatient_inpatient: { key: "outpatient_inpatient", label: "📋 门诊/住院病历", badgeColor: "#38bdf8" },
  lab_test: { key: "lab_test", label: "🧪 检验化验单", badgeColor: "#a855f7" },
  imaging_exam: { key: "imaging_exam", label: "🩻 超声/CT/影像检查", badgeColor: "#f59e0b" },
  prescription_meds: { key: "prescription_meds", label: "💊 处方与用药记录", badgeColor: "#10b981" },
  physical_checkup: { key: "physical_checkup", label: "🩺 体检与健康筛查", badgeColor: "#06b6d4" },
  pediatric_maternal: { key: "pediatric_maternal", label: "👶 妇幼/产检/儿保疫苗", badgeColor: "#ec4899" },
  receipt_insurance: { key: "receipt_insurance", label: "🧾 医疗票据与医保结算", badgeColor: "#94a3b8" },
  symptom_note: { key: "symptom_note", label: "📝 日常症状与护理记录", badgeColor: "#eab308" }
};

export function loadMedicalStore(vaultDir) {
  const file = path.join(vaultDir, MEDICAL_JSON_REL);
  if (!fs.existsSync(file)) {
    return {
      version: 1,
      updatedAt: "",
      familyNotes: {
        allergies: "",
        bloodTypes: "",
        emergencyNotes: ""
      },
      volumes: [],
      records: []
    };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    return {
      version: 1,
      updatedAt: parsed.updatedAt || "",
      familyNotes: parsed.familyNotes || { allergies: "", bloodTypes: "", emergencyNotes: "" },
      volumes: Array.isArray(parsed.volumes) ? parsed.volumes : [],
      records: Array.isArray(parsed.records) ? parsed.records : []
    };
  } catch {
    return {
      version: 1,
      updatedAt: "",
      familyNotes: { allergies: "", bloodTypes: "", emergencyNotes: "" },
      volumes: [],
      records: []
    };
  }
}

function sanitizeSeg(s) {
  return String(s || "未分类")
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "_")
    .trim()
    .slice(0, 56) || "未分类";
}

/**
 * Saves medical-records.json AND regenerates:
 * 1) Zero-extra-space NTFS Hardlinked folder hierarchy: <vault>/MedicalRecords/<成员>/<病种分册>/<日期_标题>
 * 2) Human-readable permanent Markdown dossier: <vault>/MedicalRecords/家庭病历与健康总册.md
 */
export function saveMedicalStore(vaultDir, store) {
  const metaDir = path.join(vaultDir, ".livepair");
  fs.mkdirSync(metaDir, { recursive: true });

  // Sort records newest-first
  store.records.sort((a, b) => String(b.visitDate || "").localeCompare(String(a.visitDate || "")));
  store.updatedAt = new Date().toISOString();

  fs.writeFileSync(path.join(vaultDir, MEDICAL_JSON_REL), JSON.stringify(store, null, 2), "utf8");

  // Rebuild MedicalRecords hardlink tree & Markdown dossier
  syncMedicalHardlinksAndMarkdown(vaultDir, store);
}

export function syncMedicalHardlinksAndMarkdown(vaultDir, store) {
  const medRoot = path.join(vaultDir, MEDICAL_DIR_NAME);
  if (fs.existsSync(medRoot)) {
    fs.rmSync(medRoot, { recursive: true, force: true });
  }
  fs.mkdirSync(medRoot, { recursive: true });

  const volMap = new Map();
  for (const v of store.volumes || []) {
    volMap.set(v.id, v);
  }

  // 1. Create NTFS Hardlinks grouped by Member -> Volume
  for (const rec of store.records || []) {
    const vol = volMap.get(rec.volumeId);
    const memberFolder = sanitizeSeg(rec.member || (vol && vol.member) || "家庭成员");
    const volFolder = sanitizeSeg((vol && vol.title) || rec.conditionName || "常规就诊分册");
    const targetDir = path.join(medRoot, memberFolder, volFolder);

    const attachments = Array.isArray(rec.attachments) ? rec.attachments : [];
    for (let idx = 0; idx < attachments.length; idx++) {
      const att = attachments[idx];
      const rel = typeof att === "string" ? att : att.relPath;
      if (!rel) continue;
      const srcAbs = path.join(vaultDir, rel);
      if (!fs.existsSync(srcAbs)) continue;
      fs.mkdirSync(targetDir, { recursive: true });
      const ext = path.extname(srcAbs);
      const suffix = attachments.length > 1 ? `_P${idx + 1}` : "";
      const destName = `${sanitizeSeg(rec.visitDate || "未知日期")}_${sanitizeSeg(rec.title || "病历单据")}${suffix}${ext}`;
      const destAbs = path.join(targetDir, destName);
      if (!fs.existsSync(destAbs)) {
        try {
          fs.linkSync(srcAbs, destAbs);
        } catch {
          try { fs.copyFileSync(srcAbs, destAbs); } catch {}
        }
      }
    }
  }

  // 2. Generate clean, printable Markdown Dossier
  const md = generateMedicalMarkdownDossier(store);
  fs.writeFileSync(path.join(medRoot, "家庭病历与健康总册.md"), md, "utf8");
}

export function generateMedicalMarkdownDossier(store) {
  const lines = [];
  lines.push("# 🏥 家庭病历与健康档案总册");
  lines.push("");
  lines.push(`> 自动生成与同步时间：\`${new Date().toLocaleString("zh-CN", { hour12: false })}\` · 共收录 **${(store.volumes || []).length}** 个专科/病种分册、**${(store.records || []).length}** 次就诊与检查记录。`);
  lines.push("");

  const fn = store.familyNotes || {};
  if (fn.allergies || fn.bloodTypes || fn.emergencyNotes) {
    lines.push("## 📌 家庭核心健康备忘（过敏史 / 血型 / 慢病提示）");
    if (fn.allergies) lines.push(`- **药物/食物过敏史**：${fn.allergies}`);
    if (fn.bloodTypes) lines.push(`- **家庭成员血型**：${fn.bloodTypes}`);
    if (fn.emergencyNotes) lines.push(`- **重要医嘱备忘**：${fn.emergencyNotes}`);
    lines.push("");
  }

  lines.push("---");
  lines.push("");
  lines.push("## 📚 一、 按病种 / 专科分册目录");
  lines.push("");

  const byVol = new Map();
  for (const r of store.records || []) {
    const k = r.volumeId || "uncategorized";
    if (!byVol.has(k)) byVol.set(k, []);
    byVol.get(k).push(r);
  }

  for (const vol of store.volumes || []) {
    const recs = (byVol.get(vol.id) || []).sort((a, b) => String(b.visitDate).localeCompare(String(a.visitDate)));
    lines.push(`### 📂 【${vol.member || "家庭"}】${vol.title} （共 ${recs.length} 条记录 · 状态：${vol.status || "长期归档"}）`);
    if (vol.summary) lines.push(`- **病情脉络摘要**：${vol.summary}`);
    if (vol.followUpPlan) lines.push(`- **复查与日常注意**：${vol.followUpPlan}`);
    lines.push("");

    for (const r of recs) {
      const tMeta = RECORD_TYPES[r.recordType] || RECORD_TYPES.outpatient_inpatient;
      lines.push(`#### 🗓️ ${r.visitDate || "日期未详"} — ${r.title} (${tMeta.label})`);
      const metaBits = [];
      if (r.member) metaBits.push(`**就诊人**：${r.member}`);
      if (r.hospital) metaBits.push(`**医院**：${r.hospital}`);
      if (r.department) metaBits.push(`**科室**：${r.department}`);
      if (metaBits.length) lines.push(`- ${metaBits.join(" ｜ ")}`);
      if (r.diagnosis) lines.push(`- **诊断 / 核心结论**：${r.diagnosis}`);

      if (Array.isArray(r.keyIndicators) && r.keyIndicators.length) {
        const indStrs = r.keyIndicators.map((ind) => {
          const arrow = ind.flag === "high" ? " ↑偏高" : ind.flag === "low" ? " ↓偏低" : "";
          return `\`${ind.name}: ${ind.value}${ind.unit ? " " + ind.unit : ""}${arrow}\`${ind.refRange ? ` (参考 ${ind.refRange})` : ""}`;
        });
        lines.push(`- **关键检验/检查指标**：${indStrs.join(" 、 ")}`);
      }
      if (r.medications) lines.push(`- **处方与用药**：${r.medications}`);
      if (r.doctorAdvice) lines.push(`- **医嘱与复查建议**：${r.doctorAdvice}`);
      if (r.notes) lines.push(`- **个人备注**：${r.notes}`);

      const atts = Array.isArray(r.attachments) ? r.attachments : [];
      if (atts.length) {
        const links = atts.map((a, idx) => {
          const rel = typeof a === "string" ? a : a.relPath;
          return `[原图${idx + 1}](../${rel})`;
        });
        lines.push(`- **原始影像单据**：${links.join(" 、 ")}`);
      }
      lines.push("");
    }
  }

  return lines.join("\n");
}

/**
 * Runs offline Windows Native Chinese OCR on a newly uploaded medical image and parses smart defaults!
 */
export function runOfflineMedicalOcrAndParse(absImagePath) {
  let rawText = "";
  if (process.platform === "win32" && fs.existsSync(WIN_OCR_EXE) && fs.existsSync(absImagePath)) {
    try {
      const stdout = execFileSync(WIN_OCR_EXE, ["single", absImagePath], {
        encoding: "utf8",
        timeout: 15000
      }).trim();
      const parsed = JSON.parse(stdout);
      if (parsed && parsed.ok) rawText = parsed.text || "";
    } catch {
      // Fallback empty OCR
    }
  }

  return {
    rawOcrText: rawText,
    extracted: parseClinicalFieldsFromOcr(rawText)
  };
}

export function parseClinicalFieldsFromOcr(text) {
  const raw = String(text || "");
  // 1. Extract Hospital Name
  const hospMatch = raw.match(/([\u4e00-\u9fa5]{2,16}(?:大学[\u4e00-\u9fa5]{0,10})?(?:医院|妇幼保健院|卫生服务中心|门诊部|体检中心|诊所))/);
  const hospital = hospMatch ? hospMatch[1] : "";

  // 2. Extract Visit Date (YYYY-MM-DD or YYYY年MM月DD日 or YYYY/MM/DD)
  let visitDate = "";
  const dateMatches = raw.match(/(20[12]\d)\s*[年\-/.一]\s*(0?[1-9]|1[0-2])\s*[月\-/.一]\s*(0?[1-9]|[12]\d|3[01])/);
  if (dateMatches) {
    visitDate = `${dateMatches[1]}-${String(dateMatches[2]).padStart(2, "0")}-${String(dateMatches[3]).padStart(2, "0")}`;
  }

  // 3. Extract Department
  const deptMatch = raw.match(/(?:科室|申请科室|就诊科室|科别)[：:\s]*([\u4e00-\u9fa5A-Za-z0-9]{2,14}(?:科|门诊|中心)?)/)
    || raw.match(/(产科|妇科|儿科|新生儿科|急诊科|呼吸内科|消化内科|心血管内科|骨科|皮肤科|眼科|耳鼻咽喉科|口腔科|超声科|放射科|检验科|体检中心|全科)/);
  const department = deptMatch ? deptMatch[1] : "";

  // 4. Infer Record Type
  let recordType = "outpatient_inpatient";
  if (/超声|B超|彩超|CT|核磁|MRI|DR|放射|X线|影像/.test(raw)) recordType = "imaging_exam";
  else if (/检验报告|血常规|尿常规|生化|参考区间|测定值|白细胞|血红蛋白|甲功|肝功/.test(raw)) recordType = "lab_test";
  else if (/处方|用法用量|口服|外用|每日.*次|盒|片|胶囊|颗粒/.test(raw)) recordType = "prescription_meds";
  else if (/体检报告|健康体检|主检/.test(raw)) recordType = "physical_checkup";
  else if (/产检|孕周|胎心|双顶径|股骨长|预防接种|疫苗|儿保/.test(raw)) recordType = "pediatric_maternal";
  else if (/收费票据|医疗门诊收费|医保统筹|个人账户|合计金额/.test(raw)) recordType = "receipt_insurance";

  // 5. Extract Diagnosis snippet
  const diagMatch = raw.match(/(?:临床诊断|初步诊断|诊断意见|超声提示|检查提示|印象|结论)[：:\s]*([^\n]{2,80})/);
  const diagnosis = diagMatch ? diagMatch[1].trim() : "";

  return {
    hospital,
    visitDate,
    department,
    recordType,
    diagnosis
  };
}
