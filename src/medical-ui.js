export const MEDICAL_HUB_HTML = String.raw`<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>家庭病历与健康档案中心 — 按病种分册 · 时间轴 · 离线 OCR 长期维护</title>
  <style>
    :root {
      --bg: #070d19;
      --panel: #111827;
      --panel-2: #1e293b;
      --border: #283548;
      --text: #f8fafc;
      --muted: #94a3b8;
      --brand: #38bdf8;
      --emerald: #10b981;
      --gold: #f59e0b;
      --purple: #a855f7;
      --rose: #f43f5e;
      --radius: 14px;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: radial-gradient(circle at 12% 0%, #0f2942 0%, var(--bg) 48%);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
      min-height: 100vh;
    }
    .topbar {
      position: sticky;
      top: 0;
      z-index: 40;
      background: rgba(7, 13, 25, 0.92);
      backdrop-filter: blur(14px);
      border-bottom: 1px solid var(--border);
      padding: 12px 22px;
      display: flex;
      align-items: center;
      justify-content: space-between;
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
    .nav-links {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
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
    .btn-sm { padding: 5px 10px; font-size: 12px; border-radius: 8px; }
    .btn-emerald { background: linear-gradient(135deg, #059669, #0d9488); border-color: #059669; color: #fff; }
    .btn-brand { background: linear-gradient(135deg, #0284c7, #2563eb); border-color: #0284c7; color: #fff; }
    .btn-purple { background: linear-gradient(135deg, #7c3aed, #9333ea); border-color: #7c3aed; color: #fff; }
    .btn-rose { background: rgba(244, 63, 94, 0.15); border-color: rgba(244, 63, 94, 0.5); color: #fda4af; }
    .container {
      max-width: 1280px;
      margin: 0 auto;
      padding: 18px 20px 64px;
    }
    .memo-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      margin-bottom: 16px;
    }
    @media (max-width: 860px) {
      .memo-grid { grid-template-columns: 1fr; }
    }
    .memo-card {
      background: rgba(17, 24, 39, 0.9);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 12px 14px;
    }
    .memo-lbl {
      font-size: 11.8px;
      font-weight: 700;
      color: var(--muted);
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 4px;
    }
    .memo-val {
      font-size: 13px;
      color: #e2e8f0;
      line-height: 1.5;
    }
    .filter-bar {
      background: rgba(17, 24, 39, 0.94);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 14px 16px;
      margin-bottom: 18px;
    }
    .pill-row {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
      align-items: center;
    }
    .pill {
      border: 1px solid var(--border);
      background: #0b1120;
      color: var(--muted);
      padding: 5px 12px;
      border-radius: 999px;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
    }
    .pill.active {
      background: rgba(56, 189, 248, 0.16);
      border-color: var(--brand);
      color: var(--brand);
    }
    .input, .select, .textarea {
      background: #0b1120;
      border: 1px solid var(--border);
      color: var(--text);
      padding: 9px 12px;
      border-radius: 10px;
      font-size: 13.5px;
      font-family: inherit;
      outline: none;
      width: 100%;
    }
    .input:focus, .select:focus, .textarea:focus { border-color: var(--brand); }
    .section-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      margin: 18px 0 10px;
    }
    /* Disease Volumes Shelf */
    .vol-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 13px;
      margin-bottom: 22px;
    }
    .vol-card {
      background: rgba(17, 24, 39, 0.92);
      border: 1.5px solid var(--border);
      border-radius: 14px;
      padding: 14px 16px;
      cursor: pointer;
      transition: transform 0.15s, border-color 0.15s;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .vol-card:hover { transform: translateY(-2px); border-color: #475569; }
    .vol-card.active {
      border-color: var(--brand);
      background: linear-gradient(145deg, rgba(2, 132, 199, 0.16), rgba(17, 24, 39, 0.96));
      box-shadow: 0 4px 18px rgba(56, 189, 248, 0.15);
    }
    .vol-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 8px;
    }
    .member-tag {
      font-size: 11px;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 6px;
      background: rgba(56, 189, 248, 0.15);
      color: #7dd3fc;
    }
    .member-tag.wife { background: rgba(236, 72, 153, 0.16); color: #f9a8d4; }
    .member-tag.child { background: rgba(245, 158, 11, 0.18); color: #fcd34d; }
    .status-tag {
      font-size: 11px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 999px;
      background: rgba(16, 185, 129, 0.15);
      color: #6ee7b7;
    }
    .status-tag.watch { background: rgba(245, 158, 11, 0.16); color: #fcd34d; }
    .status-tag.active { background: rgba(244, 63, 94, 0.18); color: #fda4af; }
    .vol-title {
      font-size: 15.5px;
      font-weight: 800;
      margin: 8px 0 5px;
    }
    .vol-sum {
      font-size: 12.2px;
      color: var(--muted);
      line-height: 1.5;
      margin-bottom: 10px;
    }
    .vol-foot {
      font-size: 11.5px;
      color: #cbd5e1;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid rgba(40, 53, 72, 0.55);
      padding-top: 8px;
    }
    /* Clinical Timeline */
    .timeline {
      position: relative;
      padding-left: 22px;
      border-left: 2px solid #1e293b;
      margin-left: 8px;
    }
    .rec-card {
      position: relative;
      background: rgba(17, 24, 39, 0.94);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 16px 18px;
      margin-bottom: 16px;
    }
    .rec-card::before {
      content: "";
      position: absolute;
      left: -29px;
      top: 20px;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: var(--brand);
      border: 3px solid var(--bg);
    }
    .rec-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 10px;
    }
    .rec-date {
      font-size: 14px;
      font-weight: 800;
      color: var(--brand);
      font-variant-numeric: tabular-nums;
    }
    .rec-title {
      font-size: 16px;
      font-weight: 800;
      margin: 4px 0;
    }
    .rec-hosp {
      font-size: 12.5px;
      color: #cbd5e1;
    }
    .diag-box {
      background: #0b1120;
      border-left: 3px solid var(--brand);
      padding: 9px 12px;
      border-radius: 0 9px 9px 0;
      font-size: 13.2px;
      line-height: 1.55;
      margin-bottom: 10px;
    }
    .ind-row {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
      margin-bottom: 10px;
    }
    .ind-chip {
      font-size: 12px;
      padding: 4px 10px;
      border-radius: 8px;
      background: #1e293b;
      border: 1px solid #334155;
      color: #e2e8f0;
    }
    .ind-chip.high {
      background: rgba(244, 63, 94, 0.15);
      border-color: rgba(244, 63, 94, 0.55);
      color: #fecdd3;
      font-weight: 700;
    }
    .ind-chip.low {
      background: rgba(245, 158, 11, 0.15);
      border-color: rgba(245, 158, 11, 0.55);
      color: #fde68a;
      font-weight: 700;
    }
    .att-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 10px;
    }
    .att-thumb {
      width: 118px;
      height: 118px;
      border-radius: 10px;
      overflow: hidden;
      border: 1px solid #334155;
      background: #050811;
      cursor: zoom-in;
      position: relative;
    }
      .att-thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      image-orientation: from-image;
    }
    @media print {
      .topbar, .filter-bar, .btn { display: none !important; }
      body { background: #fff !important; color: #000 !important; }
      .vol-card, .rec-card, .memo-card, .diag-box { background: #fff !important; color: #000 !important; border-color: #cbd5e1 !important; }
      .memo-val, .rec-hosp, .vol-sum { color: #334155 !important; }
    }
    .att-lbl {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      background: rgba(0,0,0,0.72);
      font-size: 10.5px;
      color: #cbd5e1;
      padding: 2px 5px;
      text-align: center;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    /* Modals */
    .modal-bg {
      position: fixed;
      inset: 0;
      z-index: 80;
      background: rgba(3, 7, 18, 0.86);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .modal-bg.open { display: flex; }
    .modal-box {
      width: 100%;
      max-width: 720px;
      max-height: 90vh;
      overflow-y: auto;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 20px;
    }
    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    @media (max-width: 640px) {
      .form-grid { grid-template-columns: 1fr; }
    }
    .field { margin-bottom: 11px; }
    .label { display: block; font-size: 12px; font-weight: 700; color: #cbd5e1; margin-bottom: 4px; }
    .toast {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 120;
      background: #0284c7;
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
      <span style="font-size:22px;">🏥</span>
      <span>家庭病历与健康档案中心</span>
      <span style="font-size:11.5px;color:#34d399;background:rgba(16,185,129,0.14);padding:2px 9px;border-radius:999px;">100% 本地私有 · 病种分册 · 离线中文 OCR</span>
    </div>
    <div class="nav-links">
      <button class="btn btn-emerald" onclick="openRecordModal(null)">📸 拍单/传图自动 OCR 录入</button>
      <button class="btn btn-brand" onclick="openVolumeModal(null)">📂 新建病种分册</button>
      <button class="btn" onclick="window.print()">🖨️ 打印当前病历页</button>
      <a class="btn" href="/api/medical/export-md" target="_blank">📥 导出总册 (.md)</a>
      <a class="btn btn-purple" href="/cinema">🎬 AI 家庭短片影院</a>
      <a class="btn" href="/">🔙 返回相册总库</a>
    </div>
  </header>

  <main class="container">
    <!-- Family Health Core Notes -->
    <div class="memo-grid">
      <div class="memo-card">
        <div class="memo-lbl"><span>⚠️ 药物 / 食物过敏史</span><button class="btn btn-sm" onclick="editFamilyMemo()">编辑</button></div>
        <div class="memo-val" id="memoAllergies">暂无记录（点击右上角随时补充）</div>
      </div>
      <div class="memo-card">
        <div class="memo-lbl"><span>🩸 成员血型与基础特征</span><button class="btn btn-sm" onclick="editFamilyMemo()">编辑</button></div>
        <div class="memo-val" id="memoBlood">暂无记录</div>
      </div>
      <div class="memo-card">
        <div class="memo-lbl"><span>📌 近期复查与用药提醒</span><button class="btn btn-sm" onclick="editFamilyMemo()">编辑</button></div>
        <div class="memo-val" id="memoNotes">日常就诊后点击顶部「拍单自动 OCR 录入」即可永久归入对应分册</div>
      </div>
    </div>

    <!-- Member, Type & Search Filter Bar -->
    <div class="filter-bar">
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
        <input id="searchInput" class="input" style="flex:1;min-width:240px;" placeholder="🔍 全文检索：输入疾病名、医院、指标（如 血常规/超声/幽门螺杆菌/黄疸）、药品名或报告单文字..." oninput="renderAll()" />
        <select id="typeFilter" class="select" style="max-width:200px;" onchange="renderAll()">
          <option value="all">全部单据类型</option>
          <option value="outpatient_inpatient">📋 门诊/住院病历</option>
          <option value="lab_test">🧪 检验化验单</option>
          <option value="imaging_exam">🩻 超声/CT/影像检查</option>
          <option value="prescription_meds">💊 处方与用药记录</option>
          <option value="physical_checkup">🩺 体检与健康筛查</option>
          <option value="pediatric_maternal">👶 妇幼/产检/儿保疫苗</option>
          <option value="receipt_insurance">🧾 医疗票据与医保结算</option>
          <option value="symptom_note">📝 日常症状与护理记录</option>
        </select>
        <select id="sortOrder" class="select" style="max-width:165px;" onchange="renderAll()">
          <option value="desc">⏳ 最新就诊在前</option>
          <option value="asc">⏳ 按病程先后顺序</option>
        </select>
      </div>
      <div class="pill-row" id="memberPills"></div>
    </div>

    <!-- Section 1: Disease / Specialty Volumes Shelf -->
    <div class="section-head">
      <div>
        <strong style="font-size:16.5px;">📚 一、 病种与专科分册（点击分册可单独查阅该病完整脉络）</strong>
        <span id="volStatsText" style="font-size:12.5px;color:var(--muted);margin-left:8px;"></span>
      </div>
      <button class="btn btn-sm" id="clearVolFilterBtn" style="display:none;" onclick="selectVolume('all')">显示全部分册时间轴</button>
    </div>
    <div id="volumesGrid" class="vol-grid"></div>

    <!-- Section 2: Chronological Clinical Timeline -->
    <div class="section-head">
      <div>
        <strong style="font-size:16.5px;" id="timelineHeading">⏳ 二、 就诊与检查全景时间轴</strong>
        <span id="recCountText" style="font-size:12.5px;color:var(--muted);margin-left:8px;"></span>
      </div>
      <button class="btn btn-sm btn-emerald" onclick="openRecordModal(null)">➕ 在当前分册新增记录</button>
    </div>
    <div id="timelineBox" class="timeline"></div>
  </main>

  <!-- Add / Edit Medical Record Modal (with Instant Offline OCR Upload!) -->
  <div id="recModal" class="modal-bg" onclick="if(event.target===this)closeRecModal()">
    <div class="modal-box">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <strong style="font-size:16px;" id="recModalTitle">📸 新增病历 / 检查单记录</strong>
        <button class="btn btn-sm" onclick="closeRecModal()">✕</button>
      </div>

      <!-- Smart Photo Upload + Auto Offline Chinese OCR Box -->
      <div style="background:#0b1120;border:1px dashed #38bdf8;border-radius:12px;padding:12px;margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div style="font-size:12.5px;color:#bae6fd;">
            <strong>⚡ 拍单自动识别</strong>：上传 1 张或多张医院报告/化验单/处方照片，本机离线 OCR 将自动提取医院、日期、科室与全文并原画归档！
          </div>
          <label class="btn btn-sm btn-brand" style="cursor:pointer;">
            📤 选择报告照片自动识别
            <input type="file" id="ocrUploadInput" multiple accept="image/*" style="display:none;" onchange="handleMedicalImageUpload(event)" />
          </label>
        </div>
        <div id="ocrUploadStatus" style="font-size:12px;color:var(--emerald);margin-top:6px;display:none;"></div>
        <div id="modalAttList" class="att-grid"></div>
      </div>

      <input type="hidden" id="f_recId" />
      <div class="form-grid">
        <div class="field">
          <label class="label">就诊成员</label>
          <select id="f_member" class="select" onchange="refreshModalVolumeDropdown()">
            <option value="本人">👨 本人 (我)</option>
            <option value="老婆">👩 老婆</option>
            <option value="小孩">👶 小孩 (宝宝)</option>
            <option value="家人">👴 父母/其他家人</option>
          </select>
        </div>
        <div class="field">
          <label class="label">归属病种/专科分册</label>
          <select id="f_volumeId" class="select"></select>
        </div>
        <div class="field">
          <label class="label">就诊 / 检查日期</label>
          <input type="date" id="f_visitDate" class="input" />
        </div>
        <div class="field">
          <label class="label">单据类型</label>
          <select id="f_recordType" class="select">
            <option value="outpatient_inpatient">📋 门诊/住院病历</option>
            <option value="lab_test">🧪 检验化验单</option>
            <option value="imaging_exam">🩻 超声/CT/影像检查</option>
            <option value="prescription_meds">💊 处方与用药记录</option>
            <option value="physical_checkup">🩺 体检与健康筛查</option>
            <option value="pediatric_maternal">👶 妇幼/产检/儿保疫苗</option>
            <option value="receipt_insurance">🧾 医疗票据与医保结算</option>
            <option value="symptom_note">📝 日常症状与护理记录</option>
          </select>
        </div>
        <div class="field">
          <label class="label">就诊医院 / 机构</label>
          <input id="f_hospital" class="input" placeholder="如：四川大学华西医院 / 华西第二医院" />
        </div>
        <div class="field">
          <label class="label">就诊科室</label>
          <input id="f_department" class="input" placeholder="如：消化内科 / 产科 / 儿科" />
        </div>
      </div>

      <div class="field">
        <label class="label">记录标题（简明概括本次就诊或检查项目）</label>
        <input id="f_title" class="input" placeholder="如：血常规与C反应蛋白检查 / 门诊复查" />
      </div>

      <div class="field">
        <label class="label">临床诊断 / 检查核心结论</label>
        <textarea id="f_diagnosis" class="textarea" rows="2" placeholder="医生诊断结论或影像/体检核心提示..."></textarea>
      </div>

      <div class="field">
        <label class="label">关键化验/检查指标（每行一项，格式：指标名: 数值 单位 | 状态[高/低/正常]，如 白细胞: 11.8 10^9/L | 高）</label>
        <textarea id="f_indicators" class="textarea" rows="3" placeholder="例如：&#10;白细胞计数(WBC): 11.8 ×10^9/L | 高&#10;血红蛋白(HGB): 138 g/L | 正常"></textarea>
      </div>

      <div class="form-grid">
        <div class="field">
          <label class="label">处方与用药记录</label>
          <textarea id="f_medications" class="textarea" rows="2" placeholder="药品名称、剂量、频次与疗程..."></textarea>
        </div>
        <div class="field">
          <label class="label">医嘱、复查安排与个人备注</label>
          <textarea id="f_advice" class="textarea" rows="2" placeholder="多久后复查、饮食禁忌或症状变化..."></textarea>
        </div>
      </div>

      <div class="field">
        <label class="label">报告全文 OCR 存档（可供全文关键词搜索）</label>
        <textarea id="f_ocrText" class="textarea" rows="3" style="font-size:12px;color:#94a3b8;" placeholder="上传图片后自动填入..."></textarea>
      </div>

      <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:12px;">
        <button class="btn" onclick="closeRecModal()">取消</button>
        <button class="btn btn-emerald" onclick="saveRecordForm()">💾 保存病历记录</button>
      </div>
    </div>
  </div>

  <!-- Add / Edit Disease Volume Modal -->
  <div id="volModal" class="modal-bg" onclick="if(event.target===this)closeVolModal()">
    <div class="modal-box" style="max-width:520px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <strong style="font-size:16px;" id="volModalTitle">📂 新建 / 编辑病种专科分册</strong>
        <button class="btn btn-sm" onclick="closeVolModal()">✕</button>
      </div>
      <input type="hidden" id="v_id" />
      <div class="form-grid">
        <div class="field">
          <label class="label">所属成员</label>
          <select id="v_member" class="select">
            <option value="本人">👨 本人 (我)</option>
            <option value="老婆">👩 老婆</option>
            <option value="小孩">👶 小孩 (宝宝)</option>
            <option value="家庭">👨‍👩‍👧 家庭综合</option>
          </select>
        </div>
        <div class="field">
          <label class="label">当前状态</label>
          <select id="v_status" class="select">
            <option value="定期复查">🟡 定期复查 / 随访</option>
            <option value="治疗关注中">🔴 治疗 / 重点关注中</option>
            <option value="已康复归档">🟢 已康复 / 正常归档</option>
          </select>
        </div>
      </div>
      <div class="field">
        <label class="label">病种 / 专科分册名称</label>
        <input id="v_title" class="input" placeholder="如：幽门螺杆菌与胃肠调理 / 孕产全周期档案 / 宝宝发热与儿科记录" />
      </div>
      <div class="field">
        <label class="label">病情脉络摘要</label>
        <textarea id="v_summary" class="textarea" rows="3" placeholder="简述该分册的起因、关键节点或整体情况..."></textarea>
      </div>
      <div class="field">
        <label class="label">后续复查计划与日常注意事项</label>
        <input id="v_plan" class="input" placeholder="如：每年体检复查超声 / 注意清淡饮食" />
      </div>
      <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:12px;">
        <button class="btn" onclick="closeVolModal()">取消</button>
        <button class="btn btn-brand" onclick="saveVolumeForm()">💾 保存分册</button>
      </div>
    </div>
  </div>

  <!-- High-Res Zoomable Medical Scan Lightbox -->
  <div id="imgZoomModal" class="modal-bg" onclick="if(event.target===this)closeZoomModal()">
    <div style="width:96vw;height:92vh;display:flex;flex-direction:column;background:#050811;border:1px solid #334155;border-radius:14px;overflow:hidden;">
      <div style="padding:10px 16px;background:#111827;display:flex;justify-content:space-between;align-items:center;gap:10px;">
        <strong id="zoomCaption" style="font-size:13.5px;">原始病历影像查看（支持滚轮/双指缩放或点击放大 200% 看清化验单细字）</strong>
        <div style="display:flex;gap:8px;">
          <button class="btn btn-sm" onclick="rotateZoomImg()">🔄 旋转 90°</button>
          <button class="btn btn-sm" onclick="toggleZoomScale()">🔍 切换 100% / 200% 放大</button>
          <a id="zoomRawLink" class="btn btn-sm btn-brand" href="#" target="_blank">在新窗口打开原图</a>
          <button class="btn btn-sm" onclick="closeZoomModal()">✕ 关闭</button>
        </div>
      </div>
      <div style="flex:1;overflow:auto;display:flex;align-items: flex-start;justify-content:center;padding:16px;">
        <img id="zoomImg" src="" style="max-width:100%;height:auto;border-radius:6px;image-orientation:from-image;transition:max-width 0.15s, transform 0.15s;" />
      </div>
    </div>
  </div>

  <div id="toast" class="toast"></div>

  <script>
    var TYPE_META = {
      outpatient_inpatient: { label: "📋 门诊/住院病历", color: "#38bdf8" },
      lab_test: { label: "🧪 检验化验单", color: "#c084fc" },
      imaging_exam: { label: "🩻 超声/CT/影像", color: "#fbbf24" },
      prescription_meds: { label: "💊 处方与用药", color: "#34d399" },
      physical_checkup: { label: "🩺 体检筛查", color: "#22d3ee" },
      pediatric_maternal: { label: "👶 妇幼/产检/儿保", color: "#f472b6" },
      receipt_insurance: { label: "🧾 票据与医保", color: "#94a3b8" },
      symptom_note: { label: "📝 症状与护理", color: "#facc15" }
    };

    var MED = {
      store: { familyNotes: {}, volumes: [], records: [] },
      filterMember: "all",
      filterVolume: "all",
      modalAttachments: [],
      zoomed2x: false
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
      clearTimeout(window.__mtt);
      window.__mtt = setTimeout(function() { el.style.display = "none"; }, 3200);
    }

    async function api(url, opts) {
      var res = await fetch(url, opts || {});
      var j = await res.json().catch(function() { return {}; });
      if (!res.ok || j.ok === false) throw new Error(j.error || ("HTTP " + res.status));
      return j;
    }

    async function loadStore() {
      var res = await api("/api/medical/store");
      MED.store = res.store || { familyNotes: {}, volumes: [], records: [] };
      renderAll();
    }

    function setMemberFilter(m) {
      MED.filterMember = m;
      MED.filterVolume = "all";
      renderAll();
    }

    function selectVolume(volId) {
      MED.filterVolume = MED.filterVolume === volId ? "all" : volId;
      renderAll();
    }

    function renderAll() {
      var fn = MED.store.familyNotes || {};
      document.getElementById("memoAllergies").textContent = fn.allergies || "暂无记录（点击编辑可填写家人药物/食物过敏信息）";
      document.getElementById("memoBlood").textContent = fn.bloodTypes || "暂无记录（点击编辑可填写血型与基础健康信息）";
      document.getElementById("memoNotes").textContent = fn.emergencyNotes || "就诊后点击右上角「拍单自动 OCR 录入」即可归入对应病种分册";

      var recs = MED.store.records || [];
      var vols = MED.store.volumes || [];

      // Member counts
      var mCounts = { all: recs.length, "本人": 0, "老婆": 0, "小孩": 0, "家人": 0 };
      for (var i = 0; i < recs.length; i++) {
        var mb = recs[i].member || "本人";
        mCounts[mb] = (mCounts[mb] || 0) + 1;
      }

      var members = [
        { k: "all", lbl: "👨‍👩‍👧 全部家庭成员 (" + mCounts.all + ")" },
        { k: "本人", lbl: "👨 我 / 本人 (" + (mCounts["本人"] || 0) + ")" },
        { k: "老婆", lbl: "👩 老婆 (" + (mCounts["老婆"] || 0) + ")" },
        { k: "小孩", lbl: "👶 小孩 / 宝宝 (" + (mCounts["小孩"] || 0) + ")" }
      ];
      if (mCounts["家人"] > 0) {
        members.push({ k: "家人", lbl: "👴 其他家人 (" + mCounts["家人"] + ")" });
      }
      var mpHtml = "";
      for (var m = 0; m < members.length; m++) {
        var it = members[m];
        mpHtml += '<button class="pill ' + (MED.filterMember === it.k ? "active" : "") + '" onclick="setMemberFilter(\'' + it.k + '\')">' + it.lbl + '</button>';
      }
      document.getElementById("memberPills").innerHTML = mpHtml;

      // Filter volumes by member
      var visibleVols = vols.filter(function(v) {
        if (MED.filterMember === "all") return true;
        if (v.member === MED.filterMember || v.member === "家庭") return true;
        return recs.some(function(r) { return r.volumeId === v.id && r.member === MED.filterMember; });
      });

      document.getElementById("volStatsText").textContent = "共 " + visibleVols.length + " 册";
      document.getElementById("clearVolFilterBtn").style.display = MED.filterVolume !== "all" ? "inline-flex" : "none";

      var vHtml = "";
      for (var vIdx = 0; vIdx < visibleVols.length; vIdx++) {
        var vol = visibleVols[vIdx];
        var vRecs = recs.filter(function(r) { return r.volumeId === vol.id; });
        var dates = vRecs.map(function(r) { return r.visitDate || ""; }).filter(Boolean).sort();
        var spanStr = dates.length ? (dates[0] === dates[dates.length - 1] ? dates[0] : (dates[0] + " ~ " + dates[dates.length - 1])) : "暂无记录";
        var mCls = vol.member === "老婆" ? "wife" : (vol.member === "小孩" ? "child" : "");
        var stCls = /关注|治疗/.test(vol.status || "") ? "active" : (/复查|随访/.test(vol.status || "") ? "watch" : "");

        vHtml += '<div class="vol-card ' + (MED.filterVolume === vol.id ? "active" : "") + '" onclick="selectVolume(\'' + esc(vol.id) + '\')">'
          + '<div>'
          + '<div class="vol-top">'
          + '<span class="member-tag ' + mCls + '">' + esc(vol.member || "家庭") + '</span>'
          + '<div style="display:flex;gap:6px;align-items:center;">'
          + '<span class="status-tag ' + stCls + '">' + esc(vol.status || "归档") + '</span>'
          + '<button class="btn btn-sm" style="padding:2px 7px;font-size:11px;" onclick="event.stopPropagation();openVolumeModal(\'' + esc(vol.id) + '\')">✏️</button>'
          + '</div></div>'
          + '<div class="vol-title">📂 ' + esc(vol.title) + '</div>'
          + '<div class="vol-sum">' + esc(vol.summary || "点击查看该分册下的全部历次检查、指标与用药脉络") + '</div>'
          + (vol.followUpPlan ? '<div style="font-size:11.5px;color:#38bdf8;margin-bottom:8px;">🔔 ' + esc(vol.followUpPlan) + '</div>' : '')
          + '</div>'
          + '<div class="vol-foot"><span>🗓️ ' + esc(spanStr) + '</span><strong>' + vRecs.length + ' 次记录 →</strong></div>'
          + '</div>';
      }
      document.getElementById("volumesGrid").innerHTML = vHtml || '<div style="padding:20px;color:var(--muted);font-size:13px;">当前筛选下暂无病种分册，可点击右上角「新建病种分册」。</div>';

      // Filter records
      var q = String(document.getElementById("searchInput").value || "").trim().toLowerCase();
      var tFilter = document.getElementById("typeFilter").value;
      var sOrder = document.getElementById("sortOrder").value;

      var volLookup = {};
      for (var vk = 0; vk < vols.length; vk++) volLookup[vols[vk].id] = vols[vk];

      var filteredRecs = recs.filter(function(r) {
        if (MED.filterMember !== "all" && r.member !== MED.filterMember) return false;
        if (MED.filterVolume !== "all" && r.volumeId !== MED.filterVolume) return false;
        if (tFilter !== "all" && r.recordType !== tFilter) return false;
        if (!q) return true;
        var vObj = volLookup[r.volumeId] || {};
        var indBlob = (r.keyIndicators || []).map(function(k) { return k.name + " " + k.value + " " + (k.unit || ""); }).join(" ");
        var blob = [
          r.visitDate, r.member, vObj.title, r.conditionName, r.hospital, r.department,
          r.title, r.diagnosis, indBlob, r.medications, r.doctorAdvice, r.notes, r.rawOcrText
        ].join(" ").toLowerCase();
        return blob.indexOf(q) >= 0;
      });

      filteredRecs.sort(function(a, b) {
        var cmp = String(a.visitDate || "").localeCompare(String(b.visitDate || ""));
        return sOrder === "asc" ? cmp : -cmp;
      });

      var activeVolObj = MED.filterVolume !== "all" ? volLookup[MED.filterVolume] : null;
      document.getElementById("timelineHeading").textContent = activeVolObj
        ? ("⏳ 二、 【" + activeVolObj.title + "】专项病程时间轴")
        : "⏳ 二、 就诊与检查全景时间轴";
      document.getElementById("recCountText").textContent = "匹配 " + filteredRecs.length + " 条记录";

      var rHtml = "";
      for (var ri = 0; ri < filteredRecs.length; ri++) {
        var rec = filteredRecs[ri];
        var vInfo = volLookup[rec.volumeId];
        var vTitle = vInfo ? vInfo.title : (rec.conditionName || "未分册");
        var tm = TYPE_META[rec.recordType] || TYPE_META.outpatient_inpatient;
        var mBadgeCls = rec.member === "老婆" ? "wife" : (rec.member === "小孩" ? "child" : "");

        var indHtml = "";
        if (Array.isArray(rec.keyIndicators) && rec.keyIndicators.length) {
          indHtml = '<div class="ind-row">';
          for (var ik = 0; ik < rec.keyIndicators.length; ik++) {
            var ind = rec.keyIndicators[ik];
            var fCls = ind.flag === "high" ? "high" : (ind.flag === "low" ? "low" : "");
            var arrow = ind.flag === "high" ? " ↑" : (ind.flag === "low" ? " ↓" : "");
            indHtml += '<span class="ind-chip ' + fCls + '">' + esc(ind.name) + ': ' + esc(ind.value) + (ind.unit ? ' ' + esc(ind.unit) : '') + arrow + '</span>';
          }
          indHtml += '</div>';
        }

        var attHtml = "";
        var atts = Array.isArray(rec.attachments) ? rec.attachments : [];
        if (atts.length) {
          attHtml = '<div class="att-grid">';
          for (var ai = 0; ai < atts.length; ai++) {
            var rel = typeof atts[ai] === "string" ? atts[ai] : atts[ai].relPath;
            var label = (typeof atts[ai] === "object" && atts[ai].label) ? atts[ai].label : ("原图单据 " + (ai + 1));
            var imgUrl = "/api/media/file?rel=" + encodeURIComponent(rel);
            attHtml += '<div class="att-thumb" data-url="' + esc(imgUrl) + '" data-cap="' + esc(rec.visitDate + ' ' + rec.title + ' - ' + label) + '" onclick="openZoomModal(this.getAttribute(\'data-url\'), this.getAttribute(\'data-cap\'))">'
              + '<img src="' + imgUrl + '" loading="lazy" />'
              + '<div class="att-lbl">' + esc(label) + '</div>'
              + '</div>';
          }
          attHtml += '</div>';
        }

        rHtml += '<div class="rec-card">'
          + '<div class="rec-header">'
          + '<div>'
          + '<div style="display:flex;gap:7px;align-items:center;flex-wrap:wrap;">'
          + '<span class="rec-date">🗓️ ' + esc(rec.visitDate || "日期未详") + '</span>'
          + '<span class="member-tag ' + mBadgeCls + '">' + esc(rec.member || "本人") + '</span>'
          + '<span class="pill" style="padding:2px 9px;font-size:11.5px;color:#e2e8f0;" onclick="selectVolume(\'' + esc(rec.volumeId) + '\')">📂 ' + esc(vTitle) + '</span>'
          + '<span style="font-size:11.5px;font-weight:700;color:' + tm.color + ';">' + tm.label + '</span>'
          + '</div>'
          + '<div class="rec-title">' + esc(rec.title) + '</div>'
          + ((rec.hospital || rec.department) ? '<div class="rec-hosp">🏥 ' + esc(rec.hospital || "医疗机构") + (rec.department ? ' · ' + esc(rec.department) : '') + '</div>' : '')
          + '</div>'
          + '<div style="display:flex;gap:6px;">'
          + '<button class="btn btn-sm" onclick="openRecordModal(\'' + esc(rec.id) + '\')">✏️ 编辑</button>'
          + '<button class="btn btn-sm btn-rose" onclick="deleteRecord(\'' + esc(rec.id) + '\')">🗑️</button>'
          + '</div></div>'
          + (rec.diagnosis ? '<div class="diag-box"><strong>诊断 / 结论：</strong>' + esc(rec.diagnosis) + '</div>' : '')
          + indHtml
          + (rec.medications ? '<div style="font-size:12.8px;color:#6ee7b7;margin-bottom:6px;">💊 <strong>用药与处方：</strong>' + esc(rec.medications) + '</div>' : '')
          + (rec.doctorAdvice ? '<div style="font-size:12.8px;color:#bae6fd;margin-bottom:6px;">👨‍⚕️ <strong>医嘱与复查：</strong>' + esc(rec.doctorAdvice) + '</div>' : '')
          + (rec.notes ? '<div style="font-size:12.5px;color:#cbd5e1;margin-bottom:6px;">📝 <strong>备注：</strong>' + esc(rec.notes) + '</div>' : '')
          + attHtml
          + (rec.rawOcrText ? '<details style="margin-top:10px;font-size:11.8px;color:var(--muted);"><summary style="cursor:pointer;">📄 展开原始单据 OCR 识别全文</summary><pre style="white-space:pre-wrap;background:#0b1120;padding:10px;border-radius:8px;color:#94a3b8;margin-top:6px;">' + esc(rec.rawOcrText) + '</pre></details>' : '')
          + '</div>';
      }
      document.getElementById("timelineBox").innerHTML = rHtml || '<div style="padding:32px;text-align:center;color:var(--muted);border:1px dashed var(--border);border-radius:12px;">当前筛选条件下暂无记录，可点击右上角「拍单/传图自动 OCR 录入」新增。</div>';
    }

    async function editFamilyMemo() {
      var fn = MED.store.familyNotes || {};
      var a = window.prompt("1/3 药物或食物过敏史（无则填“暂未发现药物过敏”）：", fn.allergies || "");
      if (a === null) return;
      var b = window.prompt("2/3 家庭成员血型与基础健康信息：", fn.bloodTypes || "");
      if (b === null) return;
      var n = window.prompt("3/3 近期复查计划与重要医嘱提醒：", fn.emergencyNotes || "");
      if (n === null) return;
      await api("/api/medical/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ allergies: a, bloodTypes: b, emergencyNotes: n })
      });
      toast("📌 已更新家庭核心健康备忘");
      loadStore();
    }

    // ==================== VOLUME MODAL ====================
    function openVolumeModal(volId) {
      var vol = null;
      if (volId) {
        for (var i = 0; i < MED.store.volumes.length; i++) {
          if (MED.store.volumes[i].id === volId) vol = MED.store.volumes[i];
        }
      }
      document.getElementById("volModalTitle").textContent = vol ? "✏️ 编辑病种专科分册" : "📂 新建病种专科分册";
      document.getElementById("v_id").value = vol ? vol.id : "";
      document.getElementById("v_member").value = vol ? (vol.member || "本人") : (MED.filterMember !== "all" ? MED.filterMember : "本人");
      document.getElementById("v_status").value = vol ? (vol.status || "定期复查") : "定期复查";
      document.getElementById("v_title").value = vol ? (vol.title || "") : "";
      document.getElementById("v_summary").value = vol ? (vol.summary || "") : "";
      document.getElementById("v_plan").value = vol ? (vol.followUpPlan || "") : "";
      document.getElementById("volModal").classList.add("open");
    }

    function closeVolModal() {
      document.getElementById("volModal").classList.remove("open");
    }

    async function saveVolumeForm() {
      var title = document.getElementById("v_title").value.trim();
      if (!title) { toast("请输入分册名称"); return; }
      await api("/api/medical/volumes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: document.getElementById("v_id").value || "",
          member: document.getElementById("v_member").value,
          status: document.getElementById("v_status").value,
          title: title,
          summary: document.getElementById("v_summary").value.trim(),
          followUpPlan: document.getElementById("v_plan").value.trim()
        })
      });
      closeVolModal();
      toast("📂 分册已保存");
      loadStore();
    }

    // ==================== RECORD MODAL & INSTANT OCR UPLOAD ====================
    function refreshModalVolumeDropdown(preferredVolId) {
      var selMember = document.getElementById("f_member").value;
      var vols = MED.store.volumes || [];
      var html = "";
      for (var i = 0; i < vols.length; i++) {
        var v = vols[i];
        var tag = "[" + (v.member || "家庭") + "] " + v.title;
        var selected = preferredVolId ? (v.id === preferredVolId) : (v.member === selMember);
        html += '<option value="' + esc(v.id) + '" ' + (selected ? "selected" : "") + '>' + esc(tag) + '</option>';
      }
      html += '<option value="__new__">➕ 自动新建同名病种分册...</option>';
      document.getElementById("f_volumeId").innerHTML = html;
    }

    function formatIndicatorsForTextarea(arr) {
      if (!Array.isArray(arr) || !arr.length) return "";
      return arr.map(function(i) {
        var fl = i.flag === "high" ? "高" : (i.flag === "low" ? "低" : "正常");
        return i.name + ": " + i.value + (i.unit ? " " + i.unit : "") + " | " + fl;
      }).join("\n");
    }

    function parseIndicatorsFromTextarea(txt) {
      var lines = String(txt || "").split(/\r?\n/).map(function(s) { return s.trim(); }).filter(Boolean);
      var out = [];
      for (var i = 0; i < lines.length; i++) {
        var line = lines[i];
        var parts = line.split("|");
        var left = parts[0].trim();
        var flagRaw = (parts[1] || "").trim();
        var flag = /高|↑|high|\+/i.test(flagRaw) ? "high" : (/低|↓|low/i.test(flagRaw) ? "low" : "normal");
        var colon = left.indexOf(":");
        if (colon < 0) colon = left.indexOf("：");
        if (colon > 0) {
          var name = left.slice(0, colon).trim();
          var valUnit = left.slice(colon + 1).trim();
          out.push({ name: name, value: valUnit, unit: "", flag: flag });
        } else {
          out.push({ name: left, value: "", unit: "", flag: flag });
        }
      }
      return out;
    }

    function renderModalAttachments() {
      var box = document.getElementById("modalAttList");
      var html = "";
      for (var i = 0; i < MED.modalAttachments.length; i++) {
        var rel = typeof MED.modalAttachments[i] === "string" ? MED.modalAttachments[i] : MED.modalAttachments[i].relPath;
        var url = "/api/media/file?rel=" + encodeURIComponent(rel);
        html += '<div class="att-thumb" style="width:84px;height:84px;cursor:default;">'
          + '<img src="' + url + '" />'
          + '<button type="button" onclick="MED.modalAttachments.splice(' + i + ',1);renderModalAttachments();" style="position:absolute;top:3px;right:3px;background:#e11d48;color:#fff;border:none;border-radius:50%;width:20px;height:20px;cursor:pointer;">✕</button>'
          + '</div>';
      }
      box.innerHTML = html;
    }

    function openRecordModal(recId) {
      var rec = null;
      if (recId) {
        for (var i = 0; i < MED.store.records.length; i++) {
          if (MED.store.records[i].id === recId) rec = MED.store.records[i];
        }
      }
      document.getElementById("recModalTitle").textContent = rec ? "✏️ 编辑病历与检查记录" : "📸 新增病历 / 检查单记录";
      document.getElementById("f_recId").value = rec ? rec.id : "";
      document.getElementById("f_member").value = rec ? (rec.member || "本人") : (MED.filterMember !== "all" ? MED.filterMember : "本人");
      refreshModalVolumeDropdown(rec ? rec.volumeId : (MED.filterVolume !== "all" ? MED.filterVolume : ""));
      if (rec && rec.volumeId) document.getElementById("f_volumeId").value = rec.volumeId;

      document.getElementById("f_visitDate").value = rec ? (rec.visitDate || "") : new Date().toISOString().slice(0, 10);
      document.getElementById("f_recordType").value = rec ? (rec.recordType || "outpatient_inpatient") : "outpatient_inpatient";
      document.getElementById("f_hospital").value = rec ? (rec.hospital || "") : "";
      document.getElementById("f_department").value = rec ? (rec.department || "") : "";
      document.getElementById("f_title").value = rec ? (rec.title || "") : "";
      document.getElementById("f_diagnosis").value = rec ? (rec.diagnosis || "") : "";
      document.getElementById("f_indicators").value = rec ? formatIndicatorsForTextarea(rec.keyIndicators) : "";
      document.getElementById("f_medications").value = rec ? (rec.medications || "") : "";
      document.getElementById("f_advice").value = rec ? ([rec.doctorAdvice, rec.notes].filter(Boolean).join("；")) : "";
      document.getElementById("f_ocrText").value = rec ? (rec.rawOcrText || "") : "";
      document.getElementById("ocrUploadStatus").style.display = "none";

      MED.modalAttachments = rec && Array.isArray(rec.attachments) ? rec.attachments.slice() : [];
      renderModalAttachments();
      document.getElementById("recModal").classList.add("open");
    }

    function closeRecModal() {
      document.getElementById("recModal").classList.remove("open");
    }

    async function handleMedicalImageUpload(ev) {
      var files = ev.target.files;
      if (!files || !files.length) return;
      var st = document.getElementById("ocrUploadStatus");
      st.style.display = "block";
      st.textContent = "⚡ 正在无损归档原图并运行本机离线中文 OCR 自动提取医院、日期与指标...";

      var combinedOcr = document.getElementById("f_ocrText").value;
      for (var i = 0; i < files.length; i++) {
        var f = files[i];
        var res = await fetch("/api/medical/upload-ocr?name=" + encodeURIComponent(f.name) + "&mtime=" + (f.lastModified || Date.now()), {
          method: "POST",
          body: f
        });
        var data = await res.json();
        if (data && data.ok) {
          if (data.relPath) {
            MED.modalAttachments.push({ relPath: data.relPath, label: f.name });
          }
          if (data.rawOcrText) {
            combinedOcr = (combinedOcr ? (combinedOcr + "\n---\n") : "") + data.rawOcrText;
          }
          var ex = data.extracted || {};
          if (ex.visitDate) document.getElementById("f_visitDate").value = ex.visitDate;
          if (ex.hospital && !document.getElementById("f_hospital").value) document.getElementById("f_hospital").value = ex.hospital;
          if (ex.department && !document.getElementById("f_department").value) document.getElementById("f_department").value = ex.department;
          if (ex.recordType) document.getElementById("f_recordType").value = ex.recordType;
          if (ex.diagnosis && !document.getElementById("f_diagnosis").value) document.getElementById("f_diagnosis").value = ex.diagnosis;
          if (!document.getElementById("f_title").value) {
            document.getElementById("f_title").value = (ex.department || ex.hospital || "医疗单据") + "检查记录";
          }
        }
      }
      document.getElementById("f_ocrText").value = combinedOcr;
      renderModalAttachments();
      st.textContent = "✅ 已完成 " + files.length + " 张病历原图归档与离线 OCR 提取！请核对下方字段后点击保存。";
      ev.target.value = "";
    }

    async function saveRecordForm() {
      var title = document.getElementById("f_title").value.trim();
      if (!title) { toast("请填写记录标题"); return; }
      var volId = document.getElementById("f_volumeId").value;
      var newVolName = "";
      if (volId === "__new__" || !volId) {
        newVolName = window.prompt("请输入要新建的病种/专科分册名称：", document.getElementById("f_department").value || title);
        if (!newVolName) return;
      }

      await api("/api/medical/records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: document.getElementById("f_recId").value || "",
          member: document.getElementById("f_member").value,
          volumeId: volId === "__new__" ? "" : volId,
          newVolumeTitle: newVolName,
          visitDate: document.getElementById("f_visitDate").value,
          recordType: document.getElementById("f_recordType").value,
          hospital: document.getElementById("f_hospital").value.trim(),
          department: document.getElementById("f_department").value.trim(),
          title: title,
          diagnosis: document.getElementById("f_diagnosis").value.trim(),
          keyIndicators: parseIndicatorsFromTextarea(document.getElementById("f_indicators").value),
          medications: document.getElementById("f_medications").value.trim(),
          doctorAdvice: document.getElementById("f_advice").value.trim(),
          rawOcrText: document.getElementById("f_ocrText").value.trim(),
          attachments: MED.modalAttachments
        })
      });
      closeRecModal();
      toast("💾 病历记录已保存并同步更新分册与本地总册！");
      loadStore();
    }

    async function deleteRecord(id) {
      if (!window.confirm("确认从病历档案册中移除此条记录吗？（主相册库中的原始照片不会被删除）")) return;
      await api("/api/medical/records?id=" + encodeURIComponent(id), { method: "DELETE" });
      toast("已移除该条病历记录");
      loadStore();
    }

    function openZoomModal(url, caption) {
      MED.zoomed2x = false;
      MED.rotDeg = 0;
      var img = document.getElementById("zoomImg");
      img.src = url;
      img.style.maxWidth = "100%";
      img.style.transform = "rotate(0deg)";
      document.getElementById("zoomCaption").textContent = caption || "原始病历单据高清预览";
      document.getElementById("zoomRawLink").href = url;
      document.getElementById("imgZoomModal").classList.add("open");
    }

    function rotateZoomImg() {
      MED.rotDeg = ((MED.rotDeg || 0) + 90) % 360;
      document.getElementById("zoomImg").style.transform = "rotate(" + MED.rotDeg + "deg)";
    }

    function toggleZoomScale() {
      MED.zoomed2x = !MED.zoomed2x;
      document.getElementById("zoomImg").style.maxWidth = MED.zoomed2x ? "200%" : "100%";
    }

    function closeZoomModal() {
      document.getElementById("zoomImg").src = "";
      document.getElementById("imgZoomModal").classList.remove("open");
    }

    loadStore();
  </script>
</body>
</html>`;
