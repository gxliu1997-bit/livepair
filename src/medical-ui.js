export const MEDICAL_HUB_HTML = String.raw`<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>家庭健康档案 — 专科分册 · 就诊脉络 · 本地私有核验</title>
  <style>
    :root {
      /* Google Material You 3 — Warm Daylight & Botanical Sage Palette (Zero Cold Blue) */
      --bg: #F7F8F5;
      --surface: #FFFFFF;
      --surface-low: #F0F2EC;
      --surface-mid: #EAECE5;
      --surface-high: #E2E5DC;
      --border: #E2E5DD;
      --border-strong: #CBD0C4;

      --ink: #191C19;
      --ink-2: #414842;
      --ink-3: #6E756E;
      --ink-4: #8E958D;

      --primary: #1B6B50;
      --primary-hover: #14553F;
      --primary-soft: #D8EFE5;
      --primary-on-soft: #0A3928;

      /* Member Tonal Tokens */
      --m-self-bg: #E2F0E9;
      --m-self-fg: #165640;
      --m-wife-bg: #FCE9E5;
      --m-wife-fg: #8F3427;
      --m-child-bg: #FDF0D7;
      --m-child-fg: #825008;
      --m-fam-bg: #EDEAE1;
      --m-fam-fg: #524C3D;

      /* Clinical Status & Flag Tokens */
      --coral-bg: #FCE8E5;
      --coral-fg: #A52E22;
      --coral-dot: #D94636;
      --amber-bg: #FDF1DA;
      --amber-fg: #855100;
      --amber-dot: #DF9200;
      --sage-bg: #E2F1E8;
      --sage-fg: #1B6B50;
      --sage-dot: #268967;

      --radius-sm: 10px;
      --radius-md: 16px;
      --radius-lg: 22px;
      --radius-xl: 28px;
      --shadow-xs: 0 1px 2px rgba(25, 28, 25, 0.04);
      --shadow-sm: 0 2px 8px rgba(25, 28, 25, 0.05), 0 1px 2px rgba(25, 28, 25, 0.03);
      --shadow-md: 0 10px 28px rgba(25, 28, 25, 0.07), 0 2px 6px rgba(25, 28, 25, 0.04);
      --shadow-sheet: -12px 0 40px rgba(25, 28, 25, 0.12);
      --ease: cubic-bezier(0.2, 0, 0, 1);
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

    button, input, select, textarea {
      font-family: inherit;
    }

    /* ==================== TOP APP BAR ==================== */
    .topbar {
      position: sticky;
      top: 0;
      z-index: 40;
      background: rgba(247, 248, 245, 0.88);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-bottom: 1px solid var(--border);
    }
    .topbar-inner {
      max-width: 1200px;
      margin: 0 auto;
      padding: 12px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 11px;
      cursor: pointer;
      user-select: none;
      text-decoration: none;
      color: var(--ink);
    }
    .brand-mark {
      width: 38px;
      height: 38px;
      border-radius: 12px;
      background: var(--primary-soft);
      color: var(--primary);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .brand-title {
      font-size: 17.5px;
      font-weight: 700;
      letter-spacing: -0.2px;
      line-height: 1.2;
    }
    .brand-sub {
      font-size: 11.5px;
      color: var(--ink-3);
      font-weight: 500;
    }

    /* Google Pill Search Bar */
    .search-shell {
      flex: 1;
      max-width: 440px;
      min-width: 220px;
      position: relative;
      display: flex;
      align-items: center;
    }
    .search-icon {
      position: absolute;
      left: 15px;
      color: var(--ink-3);
      pointer-events: none;
      display: flex;
    }
    .search-input {
      width: 100%;
      background: var(--surface-low);
      border: 1px solid transparent;
      color: var(--ink);
      padding: 10px 38px 10px 42px;
      border-radius: 999px;
      font-size: 13.8px;
      outline: none;
      transition: background 0.18s var(--ease), box-shadow 0.18s var(--ease), border-color 0.18s var(--ease);
    }
    .search-input::placeholder { color: var(--ink-3); }
    .search-input:hover { background: var(--surface-mid); }
    .search-input:focus {
      background: var(--surface);
      border-color: var(--border-strong);
      box-shadow: var(--shadow-sm);
    }
    .search-clear {
      position: absolute;
      right: 10px;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: none;
      background: var(--surface-high);
      color: var(--ink-2);
      font-size: 12px;
      cursor: pointer;
      display: none;
      align-items: center;
      justify-content: center;
    }
    .search-clear.show { display: inline-flex; }

    .top-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    /* ==================== BUTTONS & CHIPS ==================== */
    .btn {
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--ink-2);
      padding: 8px 15px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: background 0.16s var(--ease), border-color 0.16s var(--ease), transform 0.12s var(--ease), box-shadow 0.16s var(--ease);
      white-space: nowrap;
    }
    .btn:hover {
      background: var(--surface-low);
      border-color: var(--border-strong);
      color: var(--ink);
    }
    .btn:active { transform: scale(0.985); }
    .btn-sm { padding: 5px 12px; font-size: 12.2px; }
    .btn-ghost {
      border-color: transparent;
      background: transparent;
      color: var(--ink-2);
    }
    .btn-ghost:hover {
      background: var(--surface-low);
      border-color: transparent;
    }
    .btn-tonal {
      background: var(--primary-soft);
      border-color: transparent;
      color: var(--primary-on-soft);
    }
    .btn-tonal:hover {
      background: #C8E7DA;
      border-color: transparent;
    }
    .btn-primary {
      background: var(--primary);
      border-color: var(--primary);
      color: #FFFFFF;
      box-shadow: 0 1px 3px rgba(27, 107, 80, 0.22);
    }
    .btn-primary:hover {
      background: var(--primary-hover);
      border-color: var(--primary-hover);
      color: #FFFFFF;
      box-shadow: 0 4px 12px rgba(27, 107, 80, 0.26);
    }
    .btn-danger {
      background: var(--coral-bg);
      border-color: transparent;
      color: var(--coral-fg);
    }
    .btn-danger:hover {
      background: #F9D7D2;
      border-color: transparent;
      color: #8C2318;
    }

    /* ==================== LAYOUT CONTAINER ==================== */
    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 24px 24px 80px;
    }
    @media (max-width: 640px) {
      .topbar-inner { padding: 10px 16px; }
      .container { padding: 16px 16px 64px; }
      .search-shell { order: 3; max-width: 100%; flex-basis: 100%; }
    }

    /* ==================== COLLAPSIBLE HEALTH MEMO BAR ==================== */
    .memo-shell {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      margin-bottom: 22px;
      box-shadow: var(--shadow-xs);
      overflow: hidden;
    }
    .memo-bar {
      padding: 12px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      cursor: pointer;
      user-select: none;
      transition: background 0.15s var(--ease);
    }
    .memo-bar:hover { background: #FAFBF8; }
    .memo-bar-left {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
      flex: 1;
    }
    .memo-icon {
      width: 30px;
      height: 30px;
      border-radius: 9px;
      background: var(--amber-bg);
      color: var(--amber-fg);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .memo-bar-title {
      font-size: 13.5px;
      font-weight: 700;
      color: var(--ink);
      white-space: nowrap;
    }
    .memo-bar-preview {
      font-size: 12.8px;
      color: var(--ink-3);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .memo-drawer {
      display: none;
      border-top: 1px solid var(--border);
      padding: 16px 18px;
      background: #FCFDFB;
    }
    .memo-shell.expanded .memo-drawer { display: block; }
    .memo-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 14px;
    }
    @media (max-width: 860px) {
      .memo-grid { grid-template-columns: 1fr; }
      .memo-bar-preview { display: none; }
    }
    .memo-item {
      background: var(--surface-low);
      border-radius: 13px;
      padding: 13px 15px;
    }
    .memo-item-lbl {
      font-size: 11.8px;
      font-weight: 700;
      color: var(--ink-3);
      margin-bottom: 5px;
      letter-spacing: 0.2px;
    }
    .memo-item-val {
      font-size: 13.2px;
      color: var(--ink-2);
      line-height: 1.62;
    }

    /* ==================== MEMBER FILTER BAR ==================== */
    .toolbar-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 20px;
    }
    .chip-group {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    .chip {
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--ink-2);
      padding: 7px 15px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.16s var(--ease);
    }
    .chip:hover {
      background: var(--surface-low);
      border-color: var(--border-strong);
    }
    .chip.active {
      background: var(--primary-soft);
      border-color: transparent;
      color: var(--primary-on-soft);
      font-weight: 700;
    }
    .chip-count {
      font-size: 11.5px;
      opacity: 0.72;
      font-variant-numeric: tabular-nums;
    }
    .stats-summary {
      font-size: 12.8px;
      color: var(--ink-3);
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }

    /* ==================== MEMBER & STATUS TAGS ==================== */
    .m-tag {
      font-size: 11.5px;
      font-weight: 700;
      padding: 3px 10px;
      border-radius: 999px;
      background: var(--m-self-bg);
      color: var(--m-self-fg);
      display: inline-flex;
      align-items: center;
      white-space: nowrap;
    }
    .m-tag.wife { background: var(--m-wife-bg); color: var(--m-wife-fg); }
    .m-tag.child { background: var(--m-child-bg); color: var(--m-child-fg); }
    .m-tag.fam { background: var(--m-fam-bg); color: var(--m-fam-fg); }

    .st-tag {
      font-size: 11.5px;
      font-weight: 600;
      padding: 3px 10px;
      border-radius: 999px;
      background: var(--sage-bg);
      color: var(--sage-fg);
      display: inline-flex;
      align-items: center;
      gap: 5px;
      white-space: nowrap;
    }
    .st-tag::before {
      content: "";
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--sage-dot);
    }
    .st-tag.watch { background: var(--amber-bg); color: var(--amber-fg); }
    .st-tag.watch::before { background: var(--amber-dot); }
    .st-tag.active { background: var(--coral-bg); color: var(--coral-fg); }
    .st-tag.active::before { background: var(--coral-dot); }

    /* ==================== HOMEPAGE: CLEAN DOSSIER CARDS GRID ==================== */
    .vol-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
      margin-bottom: 30px;
    }
    @media (max-width: 1024px) {
      .vol-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 640px) {
      .vol-grid { grid-template-columns: 1fr; }
    }
    .vol-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 20px 22px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 176px;
      box-shadow: var(--shadow-xs);
      transition: transform 0.2s var(--ease), box-shadow 0.2s var(--ease), border-color 0.2s var(--ease);
    }
    .vol-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-md);
      border-color: #BDD0C5;
    }
    .vol-card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      margin-bottom: 14px;
    }
    .vol-card-title {
      font-size: 16.5px;
      font-weight: 700;
      color: var(--ink);
      line-height: 1.42;
      margin: 0 0 8px;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .vol-card-sub {
      font-size: 13px;
      color: var(--ink-3);
      line-height: 1.5;
      margin: 0 0 16px;
      display: -webkit-box;
      -webkit-line-clamp: 1;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .vol-card-foot {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 13px;
      border-top: 1px solid #F0F2EC;
      font-size: 12.5px;
      color: var(--ink-3);
      font-variant-numeric: tabular-nums;
    }
    .vol-card-go {
      font-weight: 700;
      color: var(--primary);
      display: inline-flex;
      align-items: center;
      gap: 4px;
      transition: transform 0.18s var(--ease);
    }
    .vol-card:hover .vol-card-go { transform: translateX(3px); }

    /* ==================== HOMEPAGE: COMPACT RECENT VISITS PANEL ==================== */
    .recent-panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-xs);
      overflow: hidden;
    }
    .recent-head {
      padding: 16px 22px;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .recent-head-title {
      font-size: 15px;
      font-weight: 700;
      color: var(--ink);
    }
    .recent-row {
      padding: 14px 22px;
      border-bottom: 1px solid #F1F3EE;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      cursor: pointer;
      transition: background 0.14s var(--ease);
    }
    .recent-row:last-child { border-bottom: none; }
    .recent-row:hover { background: #F9FAF7; }
    .recent-left {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
      flex: 1;
    }
    .recent-date {
      font-size: 13px;
      color: var(--ink-3);
      font-variant-numeric: tabular-nums;
      width: 90px;
      flex-shrink: 0;
    }
    .recent-title {
      font-size: 14.2px;
      font-weight: 600;
      color: var(--ink);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .recent-right {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-shrink: 0;
      font-size: 12.5px;
      color: var(--ink-3);
    }
    .recent-hosp {
      max-width: 220px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    @media (max-width: 760px) {
      .recent-hosp { display: none; }
      .recent-date { width: 82px; font-size: 12.2px; }
    }

    /* ==================== LEVEL 2: VOLUME DETAIL VIEW ==================== */
    .subview-nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 18px;
    }
    .vol-hero {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 26px 28px;
      margin-bottom: 22px;
      box-shadow: var(--shadow-xs);
    }
    .vol-hero-title {
      font-size: 22px;
      font-weight: 700;
      color: var(--ink);
      margin: 12px 0 10px;
      letter-spacing: -0.2px;
    }
    .vol-hero-sum {
      font-size: 14.5px;
      color: var(--ink-2);
      line-height: 1.72;
      margin: 0;
    }
    .vol-hero-plan {
      margin-top: 16px;
      background: #EEF6F1;
      border: 1px solid #CFE3D8;
      color: #134E3A;
      padding: 12px 16px;
      border-radius: 14px;
      font-size: 13.5px;
      line-height: 1.6;
      display: flex;
      align-items: flex-start;
      gap: 10px;
    }

    /* Compact Scannable Visit List Cards */
    .list-controls {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 14px;
    }
    .visit-list {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .visit-item {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 17px 22px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 18px;
      box-shadow: var(--shadow-xs);
      transition: transform 0.16s var(--ease), box-shadow 0.16s var(--ease), border-color 0.16s var(--ease);
    }
    .visit-item:hover {
      transform: translateY(-1px);
      box-shadow: var(--shadow-sm);
      border-color: #BDD0C5;
    }
    .visit-item-main {
      min-width: 0;
      flex: 1;
    }
    .visit-meta-top {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 6px;
      font-size: 12.5px;
      color: var(--ink-3);
    }
    .visit-date-badge {
      font-weight: 700;
      color: var(--primary);
      font-variant-numeric: tabular-nums;
      font-size: 13.2px;
    }
    .type-pill {
      font-size: 11.5px;
      font-weight: 600;
      padding: 2px 9px;
      border-radius: 6px;
      background: var(--surface-low);
      color: var(--ink-2);
    }
    .visit-title {
      font-size: 16px;
      font-weight: 700;
      color: var(--ink);
      margin: 0 0 4px;
      line-height: 1.4;
    }
    .visit-preview {
      font-size: 13.2px;
      color: var(--ink-3);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      margin: 4px 0 0;
    }
    .visit-badges {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 7px;
      margin-top: 10px;
    }
    .mini-badge {
      font-size: 11.8px;
      font-weight: 600;
      padding: 3px 9px;
      border-radius: 8px;
      background: var(--surface-low);
      color: var(--ink-2);
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .mini-badge.alert {
      background: var(--coral-bg);
      color: var(--coral-fg);
    }
    .mini-badge.med {
      background: var(--sage-bg);
      color: var(--sage-fg);
    }
    .visit-chevron {
      color: var(--ink-4);
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 12.5px;
      font-weight: 600;
      transition: color 0.15s, transform 0.15s;
    }
    .visit-item:hover .visit-chevron {
      color: var(--primary);
      transform: translateX(3px);
    }

    /* ==================== LEVEL 3: RECORD DETAIL SLIDE-OVER SHEET ==================== */
    .sheet-backdrop {
      position: fixed;
      inset: 0;
      z-index: 70;
      background: rgba(25, 28, 25, 0.36);
      backdrop-filter: blur(3px);
      display: none;
      justify-content: flex-end;
    }
    .sheet-backdrop.open { display: flex; }
    .detail-sheet {
      width: 100%;
      max-width: 780px;
      height: 100%;
      background: var(--bg);
      box-shadow: var(--shadow-sheet);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      animation: slideIn 0.22s var(--ease);
    }
    @keyframes slideIn {
      from { transform: translateX(32px); opacity: 0.6; }
      to { transform: translateX(0); opacity: 1; }
    }
    .sheet-topbar {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      padding: 14px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .sheet-body {
      flex: 1;
      overflow-y: auto;
      padding: 24px 26px 56px;
    }
    @media (max-width: 640px) {
      .sheet-topbar { padding: 12px 16px; }
      .sheet-body { padding: 18px 16px 48px; }
    }
    .detail-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 20px 22px;
      margin-bottom: 16px;
      box-shadow: var(--shadow-xs);
    }
    .detail-sec-lbl {
      font-size: 12px;
      font-weight: 700;
      color: var(--ink-3);
      letter-spacing: 0.3px;
      margin-bottom: 10px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .diag-callout {
      background: #F2F8F4;
      border-left: 3.5px solid var(--primary);
      padding: 14px 16px;
      border-radius: 0 12px 12px 0;
      font-size: 14.5px;
      color: var(--ink);
      line-height: 1.68;
    }
    .ind-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13.5px;
    }
    .ind-table th {
      text-align: left;
      font-size: 12px;
      font-weight: 600;
      color: var(--ink-3);
      padding: 8px 10px;
      border-bottom: 1px solid var(--border);
    }
    .ind-table td {
      padding: 10px 10px;
      border-bottom: 1px solid #F1F3EE;
      color: var(--ink);
    }
    .ind-table tr:last-child td { border-bottom: none; }
    .flag-pill {
      font-size: 11.5px;
      font-weight: 700;
      padding: 2px 9px;
      border-radius: 999px;
      display: inline-block;
    }
    .flag-pill.high { background: var(--coral-bg); color: var(--coral-fg); }
    .flag-pill.low { background: var(--amber-bg); color: var(--amber-fg); }
    .flag-pill.normal { background: var(--sage-bg); color: var(--sage-fg); }

    /* Original Scan Gallery inside Detail Sheet */
    .scan-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(144px, 1fr));
      gap: 12px;
    }
    .scan-card {
      border: 1px solid var(--border);
      border-radius: 12px;
      overflow: hidden;
      background: var(--surface-low);
      cursor: zoom-in;
      transition: transform 0.16s var(--ease), box-shadow 0.16s var(--ease), border-color 0.16s var(--ease);
    }
    .scan-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-sm);
      border-color: var(--primary);
    }
    .scan-thumb {
      width: 100%;
      aspect-ratio: 4 / 3;
      background: #EAECE6;
      overflow: hidden;
    }
    .scan-thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      image-orientation: from-image;
    }
    .scan-cap {
      padding: 7px 9px;
      font-size: 11.8px;
      color: var(--ink-2);
      background: var(--surface);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      border-top: 1px solid #F1F3EE;
    }

    /* ==================== FORMS & MODALS ==================== */
    .input, .select, .textarea {
      background: var(--surface);
      border: 1px solid var(--border-strong);
      color: var(--ink);
      padding: 9px 13px;
      border-radius: 11px;
      font-size: 13.8px;
      outline: none;
      width: 100%;
      transition: border-color 0.15s, box-shadow 0.15s;
    }
    .input:focus, .select:focus, .textarea:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(27, 107, 80, 0.12);
    }
    .select-compact {
      width: auto;
      padding: 7px 12px;
      border-radius: 999px;
      font-size: 12.8px;
      background: var(--surface);
      border-color: var(--border);
    }
    .modal-bg {
      position: fixed;
      inset: 0;
      z-index: 90;
      background: rgba(25, 28, 25, 0.42);
      backdrop-filter: blur(4px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .modal-bg.open { display: flex; }
    .modal-box {
      width: 100%;
      max-width: 700px;
      max-height: 90vh;
      overflow-y: auto;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-xl);
      padding: 24px 26px;
      box-shadow: var(--shadow-md);
    }
    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 13px;
    }
    @media (max-width: 640px) {
      .form-grid { grid-template-columns: 1fr; }
    }
    .field { margin-bottom: 13px; }
    .label {
      display: block;
      font-size: 12.2px;
      font-weight: 700;
      color: var(--ink-2);
      margin-bottom: 5px;
    }
    .ocr-dropzone {
      background: #F2F8F4;
      border: 1.5px dashed #8BBFA8;
      border-radius: 16px;
      padding: 14px 16px;
      margin-bottom: 16px;
    }

    /* High-Res Lightbox */
    .zoom-shell {
      width: 96vw;
      height: 93vh;
      display: flex;
      flex-direction: column;
      background: #141715;
      color: #F4F6F3;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
    }
    .zoom-bar {
      padding: 12px 18px;
      background: #1D211E;
      border-bottom: 1px solid #2E3430;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
    }
    .zoom-btn {
      background: #2A302C;
      border: 1px solid #3D453F;
      color: #F4F6F3;
      padding: 6px 12px;
      border-radius: 999px;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .zoom-btn:hover { background: #363E38; }

    .empty-state {
      background: var(--surface);
      border: 1px dashed var(--border-strong);
      border-radius: var(--radius-lg);
      padding: 44px 24px;
      text-align: center;
      color: var(--ink-3);
      font-size: 14px;
    }

    .toast {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 140;
      background: #191C19;
      color: #FFFFFF;
      padding: 12px 20px;
      border-radius: 999px;
      font-size: 13.5px;
      font-weight: 600;
      display: none;
      box-shadow: var(--shadow-md);
    }

    @media print {
      .topbar, .subview-nav, .list-controls, .btn, .memo-shell, .toolbar-row { display: none !important; }
      body, .detail-sheet { background: #FFFFFF !important; color: #000000 !important; }
      .sheet-backdrop { position: static !important; background: none !important; display: block !important; }
      .detail-sheet { max-width: 100% !important; height: auto !important; box-shadow: none !important; }
      .sheet-topbar { display: none !important; }
      .sheet-body { overflow: visible !important; padding: 0 !important; }
      .vol-hero, .visit-item, .detail-card { box-shadow: none !important; border-color: #CCCCCC !important; break-inside: avoid; }
    }
  </style>
</head>
<body>
  <!-- Sticky Top App Bar -->
  <header class="topbar">
    <div class="topbar-inner">
      <div class="brand" onclick="goHome()" title="返回健康档案主页">
        <div class="brand-mark">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2a3 3 0 0 0-3 3v4H5a3 3 0 0 0-3 3v0a3 3 0 0 0 3 3h4v4a3 3 0 0 0 3 3v0a3 3 0 0 0 3-3v-4h4a3 3 0 0 0 3-3v0a3 3 0 0 0-3-3h-4V5a3 3 0 0 0-3-3Z"/>
          </svg>
        </div>
        <div>
          <div class="brand-title">家庭健康档案</div>
          <div class="brand-sub">本地私有 · 病种分册与核验原单</div>
        </div>
      </div>

      <div class="search-shell">
        <span class="search-icon">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
          </svg>
        </span>
        <input
          id="searchInput"
          class="search-input"
          placeholder="搜索病种、医院、检验指标或药品..."
          oninput="handleSearchInput()"
        />
        <button id="searchClearBtn" class="search-clear" onclick="clearSearch()" title="清空搜索">✕</button>
      </div>

      <div class="top-actions">
        <button class="btn btn-ghost" onclick="openVolumeModal(null)">新建分册</button>
        <a class="btn btn-ghost" href="/api/medical/export-md" target="_blank">导出总册</a>
        <a class="btn btn-ghost" href="/">相册总库</a>
        <button class="btn btn-primary" onclick="openRecordModal(null)">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 5v14M5 12h14"/>
          </svg>
          录入病历
        </button>
      </div>
    </div>
  </header>

  <main class="container">
    <!-- ==================== VIEW 1: CLEAN HOMEPAGE OVERVIEW ==================== -->
    <section id="homeView">
      <!-- Collapsible Single-Line Family Health Memo Bar -->
      <div id="memoShell" class="memo-shell">
        <div class="memo-bar" onclick="toggleMemoDrawer()">
          <div class="memo-bar-left">
            <span class="memo-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
              </svg>
            </span>
            <span class="memo-bar-title">家庭基础健康备忘</span>
            <span class="memo-bar-preview" id="memoInlineSummary">过敏史 · 血型特征 · 近期复查与用药提醒</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
            <button class="btn btn-sm" onclick="event.stopPropagation();openMemoModal()">编辑</button>
            <span id="memoToggleLbl" style="font-size:12.5px;font-weight:600;color:var(--primary);">展开 ▾</span>
          </div>
        </div>
        <div class="memo-drawer">
          <div class="memo-grid">
            <div class="memo-item">
              <div class="memo-item-lbl">药物与食物过敏史</div>
              <div class="memo-item-val" id="memoAllergies">暂无记录</div>
            </div>
            <div class="memo-item">
              <div class="memo-item-lbl">成员血型与基础特征</div>
              <div class="memo-item-val" id="memoBlood">暂无记录</div>
            </div>
            <div class="memo-item">
              <div class="memo-item-lbl">近期复查与用药备忘</div>
              <div class="memo-item-val" id="memoNotes">暂无记录</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Member Filter Chips & Key Totals -->
      <div class="toolbar-row">
        <div class="chip-group" id="memberPills"></div>
        <div class="stats-summary">
          <span id="homeStatsText"></span>
          <button class="btn btn-sm btn-tonal" onclick="openAllRecordsView()">按时间浏览全部记录</button>
        </div>
      </div>

      <!-- Clean 3-Column Specialty Dossiers Grid -->
      <div id="volumesGrid" class="vol-grid"></div>

      <!-- Sleek 5-Row Recent Visits Quick List -->
      <div id="recentPanel" class="recent-panel">
        <div class="recent-head">
          <span class="recent-head-title">近期就诊动态</span>
          <button class="btn btn-sm btn-ghost" id="viewAllRecsBtn" onclick="openAllRecordsView()">查看全部记录 →</button>
        </div>
        <div id="recentListBox"></div>
      </div>
    </section>

    <!-- ==================== VIEW 2: SPECIALTY VOLUME DETAIL / SEARCH LIST ==================== -->
    <section id="listView" style="display:none;">
      <div class="subview-nav">
        <button class="btn" onclick="goHome()">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
            <path d="m15 18-6-6 6-6"/>
          </svg>
          返回分册主页
        </button>
        <div style="display:flex;gap:8px;flex-wrap:wrap;" id="subviewActions"></div>
      </div>

      <!-- Volume Hero Summary (shown only when viewing a specific specialty volume) -->
      <div id="volHeroBox" class="vol-hero" style="display:none;"></div>

      <!-- Member filter row when in global search / all-records list -->
      <div id="listMemberRow" class="chip-group" style="margin-bottom:16px;display:none;"></div>

      <div class="list-controls">
        <div style="font-size:14px;font-weight:700;color:var(--ink);" id="listHeadingText">就诊脉络</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <select id="typeFilter" class="select select-compact" onchange="renderCurrentView()">
            <option value="all">全部单据类型</option>
            <option value="outpatient_inpatient">门诊 / 住院病历</option>
            <option value="lab_test">检验化验单</option>
            <option value="imaging_exam">超声 / CT / 影像</option>
            <option value="prescription_meds">处方与用药记录</option>
            <option value="physical_checkup">体检与健康筛查</option>
            <option value="pediatric_maternal">妇幼 / 产检 / 儿保</option>
            <option value="receipt_insurance">医疗票据与医保</option>
            <option value="symptom_note">症状与护理记录</option>
          </select>
          <select id="sortOrder" class="select select-compact" onchange="renderCurrentView()">
            <option value="desc">最新就诊在前</option>
            <option value="asc">按病程先后顺序</option>
          </select>
        </div>
      </div>

      <div id="visitListBox" class="visit-list"></div>
    </section>
  </main>

  <!-- ==================== VIEW 3: RECORD DETAIL SLIDE-OVER SHEET ==================== -->
  <div id="detailBackdrop" class="sheet-backdrop" onclick="if(event.target===this)closeRecordDetail()">
    <aside class="detail-sheet" aria-label="就诊记录详情">
      <div class="sheet-topbar">
        <button class="btn btn-sm" onclick="closeRecordDetail()">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="m15 18-6-6 6-6"/>
          </svg>
          返回列表
        </button>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
          <button class="btn btn-sm btn-ghost" id="prevRecBtn" onclick="stepDetailRecord(-1)">上一条</button>
          <button class="btn btn-sm btn-ghost" id="nextRecBtn" onclick="stepDetailRecord(1)">下一条</button>
          <button class="btn btn-sm" onclick="window.print()">打印</button>
          <button class="btn btn-sm btn-tonal" id="editRecBtn">编辑</button>
          <button class="btn btn-sm btn-danger" id="delRecBtn">删除</button>
        </div>
      </div>
      <div class="sheet-body" id="detailSheetBody"></div>
    </aside>
  </div>

  <!-- ==================== MODAL: EDIT FAMILY HEALTH MEMO ==================== -->
  <div id="memoModal" class="modal-bg" onclick="if(event.target===this)closeMemoModal()">
    <div class="modal-box" style="max-width:560px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
        <strong style="font-size:17px;">编辑家庭基础健康备忘</strong>
        <button class="btn btn-sm btn-ghost" onclick="closeMemoModal()">✕</button>
      </div>
      <div class="field">
        <label class="label">药物与食物过敏史</label>
        <textarea id="m_allergies" class="textarea" rows="2" placeholder="如：暂未发现药物过敏..."></textarea>
      </div>
      <div class="field">
        <label class="label">家庭成员血型与基础特征</label>
        <textarea id="m_blood" class="textarea" rows="2" placeholder="如：本人 A型 Rh+；宝宝出生体重等..."></textarea>
      </div>
      <div class="field">
        <label class="label">近期复查计划与重要医嘱备忘</label>
        <textarea id="m_notes" class="textarea" rows="3" placeholder="如：下次甲功复查时间、日常用药剂量提醒..."></textarea>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">
        <button class="btn" onclick="closeMemoModal()">取消</button>
        <button class="btn btn-primary" onclick="saveMemoForm()">保存备忘</button>
      </div>
    </div>
  </div>

  <!-- ==================== MODAL: ADD / EDIT RECORD (WITH OFFLINE OCR) ==================== -->
  <div id="recModal" class="modal-bg" onclick="if(event.target===this)closeRecModal()">
    <div class="modal-box">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <strong style="font-size:17.5px;" id="recModalTitle">新增病历 / 检查记录</strong>
        <button class="btn btn-sm btn-ghost" onclick="closeRecModal()">✕</button>
      </div>

      <div class="ocr-dropzone">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div style="font-size:12.8px;color:var(--primary-on-soft);max-width:440px;">
            <strong>拍单自动识别</strong>：选择一张或多张报告单照片，本机离线中文 OCR 将自动提取医院、日期、科室与报告文字并无损归档。
          </div>
          <label class="btn btn-sm btn-primary" style="cursor:pointer;">
            上传单据照片自动识别
            <input type="file" id="ocrUploadInput" multiple accept="image/*" style="display:none;" onchange="handleMedicalImageUpload(event)" />
          </label>
        </div>
        <div id="ocrUploadStatus" style="font-size:12.2px;color:var(--primary);font-weight:600;margin-top:8px;display:none;"></div>
        <div id="modalAttList" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;"></div>
      </div>

      <input type="hidden" id="f_recId" />
      <div class="form-grid">
        <div class="field">
          <label class="label">就诊成员</label>
          <select id="f_member" class="select" onchange="refreshModalVolumeDropdown()">
            <option value="本人">本人</option>
            <option value="老婆">老婆</option>
            <option value="小孩">小孩 (宝宝)</option>
            <option value="家人">父母 / 其他家人</option>
          </select>
        </div>
        <div class="field">
          <label class="label">归属病种 / 专科分册</label>
          <select id="f_volumeId" class="select"></select>
        </div>
        <div class="field">
          <label class="label">就诊 / 检查日期</label>
          <input type="date" id="f_visitDate" class="input" />
        </div>
        <div class="field">
          <label class="label">单据类型</label>
          <select id="f_recordType" class="select">
            <option value="outpatient_inpatient">门诊 / 住院病历</option>
            <option value="lab_test">检验化验单</option>
            <option value="imaging_exam">超声 / CT / 影像检查</option>
            <option value="prescription_meds">处方与用药记录</option>
            <option value="physical_checkup">体检与健康筛查</option>
            <option value="pediatric_maternal">妇幼 / 产检 / 儿保疫苗</option>
            <option value="receipt_insurance">医疗票据与医保结算</option>
            <option value="symptom_note">日常症状与护理记录</option>
          </select>
        </div>
        <div class="field">
          <label class="label">就诊医院 / 机构</label>
          <input id="f_hospital" class="input" placeholder="如：四川大学华西医院" />
        </div>
        <div class="field">
          <label class="label">就诊科室</label>
          <input id="f_department" class="input" placeholder="如：甲状腺外科 / 产科 / 儿科" />
        </div>
      </div>

      <div class="field">
        <label class="label">记录标题（简明概括本次就诊或检查项目）</label>
        <input id="f_title" class="input" placeholder="如：术后1个月复诊与甲功复查" />
      </div>

      <div class="field">
        <label class="label">临床诊断 / 检查核心结论</label>
        <textarea id="f_diagnosis" class="textarea" rows="2" placeholder="医生诊断结论或影像/检验核心提示..."></textarea>
      </div>

      <div class="field">
        <label class="label">关键化验 / 检查指标（每行一项：指标名: 数值 单位 | 状态[高/低/正常]）</label>
        <textarea id="f_indicators" class="textarea" rows="3" placeholder="例如：&#10;促甲状腺激素(TSH): 0.014 mIU/L | 低&#10;血钙(Ca): 2.28 mmol/L | 正常"></textarea>
      </div>

      <div class="form-grid">
        <div class="field">
          <label class="label">处方与用药方案</label>
          <textarea id="f_medications" class="textarea" rows="2" placeholder="药品名称、剂量、频次与疗程..."></textarea>
        </div>
        <div class="field">
          <label class="label">医嘱、复查安排与备注</label>
          <textarea id="f_advice" class="textarea" rows="2" placeholder="下次复查时间、注意事项..."></textarea>
        </div>
      </div>

      <div class="field">
        <label class="label">报告全文 OCR 存档（支持首页全文搜索）</label>
        <textarea id="f_ocrText" class="textarea" rows="2" style="font-size:12px;color:var(--ink-3);" placeholder="上传单据照片后自动填入..."></textarea>
      </div>

      <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:14px;">
        <button class="btn" onclick="closeRecModal()">取消</button>
        <button class="btn btn-primary" onclick="saveRecordForm()">保存记录</button>
      </div>
    </div>
  </div>

  <!-- ==================== MODAL: ADD / EDIT VOLUME ==================== -->
  <div id="volModal" class="modal-bg" onclick="if(event.target===this)closeVolModal()">
    <div class="modal-box" style="max-width:540px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <strong style="font-size:17.5px;" id="volModalTitle">新建专科分册</strong>
        <button class="btn btn-sm btn-ghost" onclick="closeVolModal()">✕</button>
      </div>
      <input type="hidden" id="v_id" />
      <div class="form-grid">
        <div class="field">
          <label class="label">所属成员</label>
          <select id="v_member" class="select">
            <option value="本人">本人</option>
            <option value="老婆">老婆</option>
            <option value="小孩">小孩 (宝宝)</option>
            <option value="家人">父母 / 其他家人</option>
            <option value="家庭">家庭综合</option>
          </select>
        </div>
        <div class="field">
          <label class="label">当前状态</label>
          <select id="v_status" class="select">
            <option value="定期复查">定期复查</option>
            <option value="治疗关注中">治疗关注中</option>
            <option value="已康复归档">已康复归档</option>
          </select>
        </div>
      </div>
      <div class="field">
        <label class="label">病种 / 专科分册名称</label>
        <input id="v_title" class="input" placeholder="如：甲状腺术后随访分册 / 宝宝儿保与成长档案" />
      </div>
      <div class="field">
        <label class="label">病情脉络摘要（点进分册详情页后完整展示）</label>
        <textarea id="v_summary" class="textarea" rows="3" placeholder="简述该分册的关键病程节点与整体情况..."></textarea>
      </div>
      <div class="field">
        <label class="label">后续复查计划与日常注意事项</label>
        <input id="v_plan" class="input" placeholder="如：每3个月复查甲功与颈部彩超" />
      </div>
      <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:14px;">
        <button class="btn" onclick="closeVolModal()">取消</button>
        <button class="btn btn-primary" onclick="saveVolumeForm()">保存分册</button>
      </div>
    </div>
  </div>

  <!-- ==================== HIGH-RES SCAN LIGHTBOX (WITH PAGE PREV/NEXT) ==================== -->
  <div id="imgZoomModal" class="modal-bg" onclick="if(event.target===this)closeZoomModal()">
    <div class="zoom-shell">
      <div class="zoom-bar">
        <div style="min-width:0;flex:1;">
          <strong id="zoomCaption" style="font-size:13.8px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">原始单据高清核验</strong>
        </div>
        <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;">
          <button class="zoom-btn" id="zoomPrevBtn" onclick="stepZoomGallery(-1)">← 上一页</button>
          <span id="zoomPageCounter" style="font-size:12px;color:#A1A8A2;padding:0 4px;"></span>
          <button class="zoom-btn" id="zoomNextBtn" onclick="stepZoomGallery(1)">下一页 →</button>
          <button class="zoom-btn" onclick="rotateZoomImg()">旋转 90°</button>
          <button class="zoom-btn" onclick="toggleZoomScale()">100% / 200% 放大</button>
          <a id="zoomRawLink" class="zoom-btn" href="#" target="_blank">打开原图</a>
          <button class="zoom-btn" onclick="closeZoomModal()">✕ 关闭</button>
        </div>
      </div>
      <div style="flex:1;overflow:auto;display:flex;align-items:flex-start;justify-content:center;padding:20px;">
        <img id="zoomImg" src="" style="max-width:100%;height:auto;border-radius:8px;image-orientation:from-image;transition:max-width 0.15s, transform 0.15s;" onclick="toggleZoomScale()" title="点击切换 100% / 200% 高清放大" />
      </div>
    </div>
  </div>

  <div id="toast" class="toast"></div>

  <script>
    var TYPE_META = {
      outpatient_inpatient: { label: "门诊/住院病历" },
      lab_test: { label: "检验化验单" },
      imaging_exam: { label: "超声/CT/影像" },
      prescription_meds: { label: "处方与用药" },
      physical_checkup: { label: "体检筛查" },
      pediatric_maternal: { label: "妇幼/产检/儿保" },
      receipt_insurance: { label: "票据与医保" },
      symptom_note: { label: "症状与护理" }
    };

    var MED = {
      store: { familyNotes: {}, volumes: [], records: [] },
      viewMode: "home",        // "home" | "volume" | "all_records"
      activeVolumeId: "",
      activeRecordId: "",
      filterMember: "all",
      currentListIds: [],      // Ordered record IDs in current view for Prev/Next navigation
      modalAttachments: [],
      zoomGallery: [],         // [{ url, caption }]
      zoomIndex: 0,
      zoomed2x: false,
      rotDeg: 0,
      memoExpanded: false
    };

    function esc(s) {
      return String(s == null ? "" : s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function memberClass(m) {
      if (m === "老婆") return "wife";
      if (m === "小孩") return "child";
      if (m === "家人" || m === "家庭") return "fam";
      return "";
    }

    function statusClass(st) {
      if (/关注|治疗/.test(st || "")) return "active";
      if (/复查|随访/.test(st || "")) return "watch";
      return "";
    }

    function toast(msg) {
      var el = document.getElementById("toast");
      el.textContent = msg;
      el.style.display = "block";
      clearTimeout(window.__mtt);
      window.__mtt = setTimeout(function() { el.style.display = "none"; }, 3000);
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
      syncRouteFromHash();
      renderCurrentView();
    }

    /* ==================== HASH ROUTING & PROGRESSIVE VIEWS ==================== */
    function syncRouteFromHash() {
      var h = String(window.location.hash || "");
      if (h.indexOf("#vol=") === 0) {
        var vid = decodeURIComponent(h.slice(5));
        var exists = (MED.store.volumes || []).some(function(v) { return v.id === vid; });
        if (exists) {
          MED.viewMode = "volume";
          MED.activeVolumeId = vid;
          return;
        }
      } else if (h === "#records") {
        MED.viewMode = "all_records";
        MED.activeVolumeId = "";
        return;
      }
      MED.viewMode = "home";
      MED.activeVolumeId = "";
    }

    window.addEventListener("hashchange", function() {
      syncRouteFromHash();
      renderCurrentView();
    });

    function goHome() {
      var qInput = document.getElementById("searchInput");
      if (qInput.value) {
        qInput.value = "";
        document.getElementById("searchClearBtn").classList.remove("show");
      }
      MED.viewMode = "home";
      MED.activeVolumeId = "";
      if (window.location.hash) {
        history.pushState(null, "", window.location.pathname);
      }
      renderCurrentView();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function openVolumeView(volId) {
      MED.viewMode = "volume";
      MED.activeVolumeId = volId;
      document.getElementById("typeFilter").value = "all";
      history.pushState(null, "", "#vol=" + encodeURIComponent(volId));
      renderCurrentView();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function openAllRecordsView() {
      MED.viewMode = "all_records";
      MED.activeVolumeId = "";
      history.pushState(null, "", "#records");
      renderCurrentView();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function handleSearchInput() {
      var val = String(document.getElementById("searchInput").value || "").trim();
      var clr = document.getElementById("searchClearBtn");
      if (val) clr.classList.add("show");
      else clr.classList.remove("show");
      renderCurrentView();
    }

    function clearSearch() {
      document.getElementById("searchInput").value = "";
      document.getElementById("searchClearBtn").classList.remove("show");
      renderCurrentView();
    }

    function setMemberFilter(m) {
      MED.filterMember = m;
      renderCurrentView();
    }

    function toggleMemoDrawer() {
      MED.memoExpanded = !MED.memoExpanded;
      var shell = document.getElementById("memoShell");
      var lbl = document.getElementById("memoToggleLbl");
      if (MED.memoExpanded) {
        shell.classList.add("expanded");
        lbl.textContent = "收起 ▴";
      } else {
        shell.classList.remove("expanded");
        lbl.textContent = "展开 ▾";
      }
    }

    /* ==================== MASTER RENDER ==================== */
    function buildMemberChipsHtml(recs, vols) {
      var mCounts = { all: vols.length, "本人": 0, "老婆": 0, "小孩": 0, "家人": 0 };
      for (var i = 0; i < vols.length; i++) {
        var vm = vols[i].member || "本人";
        if (vm === "家庭") continue;
        mCounts[vm] = (mCounts[vm] || 0) + 1;
      }
      var hasElderRecs = mCounts["家人"] > 0 || recs.some(function(r) { return r.member === "家人"; });
      var list = [
        { k: "all", lbl: "全部成员", cnt: vols.length },
        { k: "本人", lbl: "本人", cnt: mCounts["本人"] || 0 },
        { k: "老婆", lbl: "老婆", cnt: mCounts["老婆"] || 0 },
        { k: "小孩", lbl: "小孩", cnt: mCounts["小孩"] || 0 }
      ];
      if (hasElderRecs) {
        list.push({ k: "家人", lbl: "父母长辈", cnt: mCounts["家人"] || 0 });
      }
      var html = "";
      for (var m = 0; m < list.length; m++) {
        var it = list[m];
        html += '<button class="chip ' + (MED.filterMember === it.k ? "active" : "") + '" onclick="setMemberFilter(\'' + it.k + '\')">'
          + esc(it.lbl)
          + '<span class="chip-count">' + it.cnt + '</span>'
          + '</button>';
      }
      return html;
    }

    function renderCurrentView() {
      var recs = MED.store.records || [];
      var vols = MED.store.volumes || [];
      var fn = MED.store.familyNotes || {};

      // Populate memo texts
      document.getElementById("memoAllergies").textContent = fn.allergies || "暂无记录（点击编辑补充）";
      document.getElementById("memoBlood").textContent = fn.bloodTypes || "暂无记录";
      document.getElementById("memoNotes").textContent = fn.emergencyNotes || "暂无记录";
      var firstNoteSnippet = (fn.emergencyNotes || fn.allergies || "点击展开查看过敏史、血型与近期复查计划").replace(/\s+/g, " ");
      document.getElementById("memoInlineSummary").textContent = firstNoteSnippet;

      var q = String(document.getElementById("searchInput").value || "").trim().toLowerCase();
      var memberChipsHtml = buildMemberChipsHtml(recs, vols);
      document.getElementById("memberPills").innerHTML = memberChipsHtml;
      document.getElementById("listMemberRow").innerHTML = memberChipsHtml;

      var homeSec = document.getElementById("homeView");
      var listSec = document.getElementById("listView");

      // If user typed a search query, automatically show clean search results list!
      if (q || MED.viewMode === "volume" || MED.viewMode === "all_records") {
        homeSec.style.display = "none";
        listSec.style.display = "block";
        renderListView(q);
      } else {
        homeSec.style.display = "block";
        listSec.style.display = "none";
        renderHomeOverview();
      }

      // Refresh open detail drawer if a record is currently open
      if (MED.activeRecordId) {
        var stillExists = recs.some(function(r) { return r.id === MED.activeRecordId; });
        if (stillExists) renderRecordDetailSheet(MED.activeRecordId);
        else closeRecordDetail();
      }
    }

    /* ==================== RENDER VIEW 1: CLEAN HOMEPAGE ==================== */
    function renderHomeOverview() {
      var recs = MED.store.records || [];
      var vols = MED.store.volumes || [];

      var visibleVols = vols.filter(function(v) {
        if (MED.filterMember === "all") return true;
        if (v.member === MED.filterMember || v.member === "家庭") return true;
        return recs.some(function(r) { return r.volumeId === v.id && r.member === MED.filterMember; });
      });

      var filteredRecsForStats = recs.filter(function(r) {
        return MED.filterMember === "all" || r.member === MED.filterMember;
      });
      var totalAtts = 0;
      for (var i = 0; i < filteredRecsForStats.length; i++) {
        totalAtts += (filteredRecsForStats[i].attachments || []).length;
      }

      document.getElementById("homeStatsText").textContent =
        visibleVols.length + " 册专科 · " + filteredRecsForStats.length + " 次就诊 · " + totalAtts + " 份原单";

      var vHtml = "";
      for (var vi = 0; vi < visibleVols.length; vi++) {
        var vol = visibleVols[vi];
        var vRecs = recs.filter(function(r) { return r.volumeId === vol.id; });
        var dates = vRecs.map(function(r) { return r.visitDate || ""; }).filter(Boolean).sort();
        var latestStr = dates.length ? ("最近 " + dates[dates.length - 1]) : "暂无就诊记录";
        var mCls = memberClass(vol.member);
        var stCls = statusClass(vol.status);
        var briefLine = vol.followUpPlan
          ? ("复查提示：" + vol.followUpPlan)
          : (vol.summary || "点击查看历次就诊、化验指标与核验原单");

        vHtml += '<article class="vol-card" onclick="openVolumeView(\'' + esc(vol.id) + '\')">'
          + '<div>'
          + '<div class="vol-card-top">'
          + '<span class="m-tag ' + mCls + '">' + esc(vol.member || "家庭") + '</span>'
          + '<span class="st-tag ' + stCls + '">' + esc(vol.status || "长期归档") + '</span>'
          + '</div>'
          + '<h2 class="vol-card-title">' + esc(vol.title) + '</h2>'
          + '<p class="vol-card-sub">' + esc(briefLine) + '</p>'
          + '</div>'
          + '<div class="vol-card-foot">'
          + '<span>' + esc(latestStr) + '</span>'
          + '<span class="vol-card-go">' + vRecs.length + ' 次就诊 →</span>'
          + '</div>'
          + '</article>';
      }

      document.getElementById("volumesGrid").innerHTML = vHtml
        || '<div class="empty-state" style="grid-column:1/-1;">当前成员暂无专科分册，可点击右上角「新建分册」或「录入病历」。</div>';

      // Render Latest 5 Visits Compact Quick List
      var sortedRecs = filteredRecsForStats.slice().sort(function(a, b) {
        return String(b.visitDate || "").localeCompare(String(a.visitDate || ""));
      });
      MED.currentListIds = sortedRecs.map(function(r) { return r.id; });

      document.getElementById("viewAllRecsBtn").textContent =
        "查看全部 " + sortedRecs.length + " 次记录 →";

      var recentSlice = sortedRecs.slice(0, 5);
      var rHtml = "";
      for (var ri = 0; ri < recentSlice.length; ri++) {
        var r = recentSlice[ri];
        var attsCnt = (r.attachments || []).length;
        rHtml += '<div class="recent-row" onclick="openRecordDetail(\'' + esc(r.id) + '\')">'
          + '<div class="recent-left">'
          + '<span class="recent-date">' + esc(r.visitDate || "日期未详") + '</span>'
          + '<span class="m-tag ' + memberClass(r.member) + '">' + esc(r.member || "本人") + '</span>'
          + '<span class="recent-title">' + esc(r.title) + '</span>'
          + '</div>'
          + '<div class="recent-right">'
          + (r.hospital ? '<span class="recent-hosp">' + esc(r.hospital) + '</span>' : '')
          + (attsCnt ? '<span class="mini-badge">' + attsCnt + ' 份原单</span>' : '')
          + '<span style="color:var(--primary);font-weight:700;">详情 →</span>'
          + '</div>'
          + '</div>';
      }
      document.getElementById("recentListBox").innerHTML = rHtml
        || '<div style="padding:24px;text-align:center;color:var(--ink-3);font-size:13.5px;">暂无就诊记录</div>';
    }

    /* ==================== RENDER VIEW 2: VOLUME DETAIL / SEARCH LIST ==================== */
    function renderListView(q) {
      var recs = MED.store.records || [];
      var vols = MED.store.volumes || [];
      var volLookup = {};
      for (var i = 0; i < vols.length; i++) volLookup[vols[i].id] = vols[i];

      var isVolumeMode = !q && MED.viewMode === "volume" && MED.activeVolumeId && volLookup[MED.activeVolumeId];
      var heroBox = document.getElementById("volHeroBox");
      var listMemberRow = document.getElementById("listMemberRow");
      var actionsBox = document.getElementById("subviewActions");

      if (isVolumeMode) {
        var vol = volLookup[MED.activeVolumeId];
        var vAllRecs = recs.filter(function(r) { return r.volumeId === vol.id; });
        var vAtts = 0;
        for (var a = 0; a < vAllRecs.length; a++) vAtts += (vAllRecs[a].attachments || []).length;
        var vDates = vAllRecs.map(function(r) { return r.visitDate || ""; }).filter(Boolean).sort();
        var spanTxt = vDates.length
          ? (vDates[0] === vDates[vDates.length - 1] ? vDates[0] : (vDates[0] + " 至 " + vDates[vDates.length - 1]))
          : "暂无记录";

        actionsBox.innerHTML =
          '<button class="btn btn-sm" onclick="openVolumeModal(\'' + esc(vol.id) + '\')">编辑分册</button>'
          + '<button class="btn btn-sm" onclick="window.print()">打印本册</button>'
          + '<button class="btn btn-sm btn-primary" onclick="openRecordModal(null, \'' + esc(vol.id) + '\')">+ 在本分册新增记录</button>';

        heroBox.style.display = "block";
        heroBox.innerHTML =
          '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">'
          + '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">'
          + '<span class="m-tag ' + memberClass(vol.member) + '">' + esc(vol.member || "家庭") + '</span>'
          + '<span class="st-tag ' + statusClass(vol.status) + '">' + esc(vol.status || "长期归档") + '</span>'
          + '</div>'
          + '<span style="font-size:12.8px;color:var(--ink-3);font-variant-numeric:tabular-nums;">' + esc(spanTxt) + ' · 共 ' + vAllRecs.length + ' 次就诊 · ' + vAtts + ' 份原单</span>'
          + '</div>'
          + '<h1 class="vol-hero-title">' + esc(vol.title) + '</h1>'
          + (vol.summary ? '<p class="vol-hero-sum">' + esc(vol.summary) + '</p>' : '')
          + (vol.followUpPlan
              ? '<div class="vol-hero-plan"><strong style="white-space:nowrap;flex-shrink:0;">复查与日常提示：</strong><span>' + esc(vol.followUpPlan) + '</span></div>'
              : '');

        listMemberRow.style.display = "none";
      } else {
        heroBox.style.display = "none";
        listMemberRow.style.display = "flex";
        actionsBox.innerHTML =
          '<button class="btn btn-sm btn-primary" onclick="openRecordModal(null)">+ 录入病历</button>';
      }

      var tFilter = document.getElementById("typeFilter").value;
      var sOrder = document.getElementById("sortOrder").value;

      var matched = [];
      for (var ri = 0; ri < recs.length; ri++) {
        var r = recs[ri];
        if (isVolumeMode) {
          if (r.volumeId !== MED.activeVolumeId) continue;
        } else {
          if (MED.filterMember !== "all" && r.member !== MED.filterMember) continue;
        }
        if (tFilter !== "all" && r.recordType !== tFilter) continue;

        var matchedInOcrOnly = false;
        if (q) {
          var vObj = volLookup[r.volumeId] || {};
          var indBlob = (r.keyIndicators || []).map(function(k) { return k.name + " " + k.value + " " + (k.unit || ""); }).join(" ");
          var primaryBlob = [
            r.visitDate, r.member, vObj.title, r.conditionName, r.hospital, r.department,
            r.title, r.diagnosis, indBlob, r.medications, r.doctorAdvice, r.notes
          ].join(" ").toLowerCase();
          var inPrimary = primaryBlob.indexOf(q) >= 0;
          var inOcr = !inPrimary && String(r.rawOcrText || "").toLowerCase().indexOf(q) >= 0;
          if (!inPrimary && !inOcr) continue;
          matchedInOcrOnly = inOcr;
        }
        matched.push({ rec: r, matchedInOcrOnly: matchedInOcrOnly });
      }

      matched.sort(function(a, b) {
        var cmp = String(a.rec.visitDate || "").localeCompare(String(b.rec.visitDate || ""));
        return sOrder === "asc" ? cmp : -cmp;
      });

      MED.currentListIds = matched.map(function(x) { return x.rec.id; });

      if (q) {
        document.getElementById("listHeadingText").textContent = "搜索 “" + q + "” · 命中 " + matched.length + " 条就诊记录（点击查看详情）";
      } else if (isVolumeMode) {
        document.getElementById("listHeadingText").textContent = "历次就诊脉络（共 " + matched.length + " 次 · 点击任一记录查看指标与核验原单）";
      } else {
        document.getElementById("listHeadingText").textContent = "全部就诊时间轴（共 " + matched.length + " 次 · 点击任一记录查看详情）";
      }

      var html = "";
      for (var k = 0; k < matched.length; k++) {
        var rec = matched[k].rec;
        var ocrHit = matched[k].matchedInOcrOnly;
        var tm = TYPE_META[rec.recordType] || TYPE_META.outpatient_inpatient;
        var vInfo = volLookup[rec.volumeId];
        var inds = Array.isArray(rec.keyIndicators) ? rec.keyIndicators : [];
        var abnCount = 0;
        for (var ic = 0; ic < inds.length; ic++) {
          if (inds[ic].flag === "high" || inds[ic].flag === "low") abnCount++;
        }
        var attsCnt = (rec.attachments || []).length;

        var badges = "";
        if (!isVolumeMode && vInfo) {
          badges += '<span class="mini-badge" onclick="event.stopPropagation();openVolumeView(\'' + esc(vInfo.id) + '\')" title="进入该专科分册">' + esc(vInfo.title) + '</span>';
        }
        if (inds.length) {
          if (abnCount > 0) {
            badges += '<span class="mini-badge alert">' + inds.length + ' 项指标 (' + abnCount + ' 项波动)</span>';
          } else {
            badges += '<span class="mini-badge">' + inds.length + ' 项检验指标</span>';
          }
        }
        if (rec.medications) {
          badges += '<span class="mini-badge med">含用药方案</span>';
        }
        if (attsCnt) {
          badges += '<span class="mini-badge">' + attsCnt + ' 份原单</span>';
        }
        if (ocrHit) {
          badges += '<span class="mini-badge med">命中原单 OCR 文字</span>';
        }

        html += '<div class="visit-item" onclick="openRecordDetail(\'' + esc(rec.id) + '\')">'
          + '<div class="visit-item-main">'
          + '<div class="visit-meta-top">'
          + '<span class="visit-date-badge">' + esc(rec.visitDate || "日期未详") + '</span>'
          + (!isVolumeMode ? '<span class="m-tag ' + memberClass(rec.member) + '">' + esc(rec.member || "本人") + '</span>' : '')
          + '<span class="type-pill">' + esc(tm.label) + '</span>'
          + ((rec.hospital || rec.department)
              ? '<span>' + esc(rec.hospital || "") + (rec.department ? (" · " + esc(rec.department)) : "") + '</span>'
              : '')
          + '</div>'
          + '<h3 class="visit-title">' + esc(rec.title) + '</h3>'
          + (rec.diagnosis ? '<p class="visit-preview">' + esc(rec.diagnosis) + '</p>' : '')
          + (badges ? '<div class="visit-badges">' + badges + '</div>' : '')
          + '</div>'
          + '<div class="visit-chevron">查看详情 →</div>'
          + '</div>';
      }

      document.getElementById("visitListBox").innerHTML = html
        || '<div class="empty-state">当前筛选条件下暂无匹配记录。</div>';
    }

    /* ==================== RENDER VIEW 3: RECORD DETAIL DRAWER ==================== */
    function openRecordDetail(recId) {
      MED.activeRecordId = recId;
      renderRecordDetailSheet(recId);
      document.getElementById("detailBackdrop").classList.add("open");
      document.body.style.overflow = "hidden";
    }

    function closeRecordDetail() {
      MED.activeRecordId = "";
      document.getElementById("detailBackdrop").classList.remove("open");
      document.body.style.overflow = "";
    }

    function stepDetailRecord(delta) {
      var list = MED.currentListIds || [];
      var idx = list.indexOf(MED.activeRecordId);
      if (idx < 0) return;
      var nextIdx = idx + delta;
      if (nextIdx >= 0 && nextIdx < list.length) {
        openRecordDetail(list[nextIdx]);
        document.getElementById("detailSheetBody").scrollTop = 0;
      }
    }

    function renderRecordDetailSheet(recId) {
      var recs = MED.store.records || [];
      var vols = MED.store.volumes || [];
      var rec = null;
      for (var i = 0; i < recs.length; i++) {
        if (recs[i].id === recId) { rec = recs[i]; break; }
      }
      if (!rec) return;

      var vInfo = null;
      for (var v = 0; v < vols.length; v++) {
        if (vols[v].id === rec.volumeId) { vInfo = vols[v]; break; }
      }

      // Wire topbar buttons
      var list = MED.currentListIds || [];
      var curIdx = list.indexOf(rec.id);
      document.getElementById("prevRecBtn").disabled = curIdx <= 0;
      document.getElementById("nextRecBtn").disabled = curIdx < 0 || curIdx >= list.length - 1;
      document.getElementById("editRecBtn").onclick = function() { openRecordModal(rec.id); };
      document.getElementById("delRecBtn").onclick = function() { deleteRecord(rec.id); };

      var tm = TYPE_META[rec.recordType] || TYPE_META.outpatient_inpatient;
      var html = "";

      // 1. Header Overview Card
      html += '<div class="detail-card">'
        + '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">'
        + '<span class="visit-date-badge" style="font-size:14.5px;">' + esc(rec.visitDate || "日期未详") + '</span>'
        + '<span class="m-tag ' + memberClass(rec.member) + '">' + esc(rec.member || "本人") + '</span>'
        + '<span class="type-pill">' + esc(tm.label) + '</span>'
        + (vInfo
            ? '<button class="btn btn-sm btn-ghost" style="padding:3px 10px;font-size:12px;background:var(--surface-low);" onclick="closeRecordDetail();openVolumeView(\'' + esc(vInfo.id) + '\')">所属分册：' + esc(vInfo.title) + ' →</button>'
            : '')
        + '</div>'
        + '<h1 style="font-size:20px;font-weight:700;margin:0 0 8px;line-height:1.4;">' + esc(rec.title) + '</h1>'
        + ((rec.hospital || rec.department)
            ? '<div style="font-size:13.8px;color:var(--ink-2);">' + esc(rec.hospital || "医疗机构") + (rec.department ? (" · " + esc(rec.department)) : "") + '</div>'
            : '')
        + '</div>';

      // 2. Clinical Diagnosis / Core Conclusion
      if (rec.diagnosis) {
        html += '<div class="detail-card">'
          + '<div class="detail-sec-lbl">临床诊断与核心结论</div>'
          + '<div class="diag-callout">' + esc(rec.diagnosis) + '</div>'
          + '</div>';
      }

      // 3. Structured Key Lab / Exam Indicators Table
      var inds = Array.isArray(rec.keyIndicators) ? rec.keyIndicators : [];
      if (inds.length) {
        html += '<div class="detail-card">'
          + '<div class="detail-sec-lbl">关键检验与检查指标（共 ' + inds.length + ' 项）</div>'
          + '<table class="ind-table"><thead><tr><th>检验 / 检查项目</th><th>结果与参考区间</th><th style="width:84px;">状态</th></tr></thead><tbody>';
        for (var ik = 0; ik < inds.length; ik++) {
          var ind = inds[ik];
          var fl = ind.flag === "high" ? "high" : (ind.flag === "low" ? "low" : "normal");
          var flTxt = ind.flag === "high" ? "↑ 偏高" : (ind.flag === "low" ? "↓ 偏低" : "正常");
          html += '<tr>'
            + '<td style="font-weight:600;">' + esc(ind.name) + '</td>'
            + '<td style="font-variant-numeric:tabular-nums;"><strong>' + esc(ind.value) + '</strong>' + (ind.unit ? (' <span style="color:var(--ink-3);font-size:12.5px;">' + esc(ind.unit) + '</span>') : '') + '</td>'
            + '<td><span class="flag-pill ' + fl + '">' + flTxt + '</span></td>'
            + '</tr>';
        }
        html += '</tbody></table></div>';
      }

      // 4. Medications & Doctor Advice
      if (rec.medications || rec.doctorAdvice || rec.notes) {
        html += '<div class="detail-card">';
        if (rec.medications) {
          html += '<div style="margin-bottom:' + ((rec.doctorAdvice || rec.notes) ? '14px' : '0') + ';">'
            + '<div class="detail-sec-lbl">处方与用药方案</div>'
            + '<div style="font-size:14px;color:var(--ink);line-height:1.68;background:#F3F8F5;padding:12px 14px;border-radius:11px;">' + esc(rec.medications) + '</div>'
            + '</div>';
        }
        if (rec.doctorAdvice) {
          html += '<div style="margin-bottom:' + (rec.notes ? '14px' : '0') + ';">'
            + '<div class="detail-sec-lbl">医嘱与复查安排</div>'
            + '<div style="font-size:14px;color:var(--ink-2);line-height:1.68;">' + esc(rec.doctorAdvice) + '</div>'
            + '</div>';
        }
        if (rec.notes) {
          html += '<div>'
            + '<div class="detail-sec-lbl">个人备注</div>'
            + '<div style="font-size:13.5px;color:var(--ink-2);line-height:1.65;">' + esc(rec.notes) + '</div>'
            + '</div>';
        }
        html += '</div>';
      }

      // 5. Verified Original Scan Attachments Gallery
      var atts = Array.isArray(rec.attachments) ? rec.attachments : [];
      MED.zoomGallery = [];
      if (atts.length) {
        html += '<div class="detail-card">'
          + '<div class="detail-sec-lbl">核验原始单据影像（共 ' + atts.length + ' 份 · 点击可 200% 放大核对细字）</div>'
          + '<div class="scan-grid">';
        for (var ai = 0; ai < atts.length; ai++) {
          var rel = typeof atts[ai] === "string" ? atts[ai] : atts[ai].relPath;
          var label = (typeof atts[ai] === "object" && atts[ai].label) ? atts[ai].label : ("核验原单 " + (ai + 1));
          var imgUrl = "/api/media/file?rel=" + encodeURIComponent(rel);
          MED.zoomGallery.push({
            url: imgUrl,
            caption: (rec.visitDate || "") + " " + rec.title + " — " + label
          });
          html += '<div class="scan-card" onclick="openZoomGalleryAt(' + ai + ')">'
            + '<div class="scan-thumb"><img src="' + esc(imgUrl) + '" loading="lazy" /></div>'
            + '<div class="scan-cap" title="' + esc(label) + '">' + esc(label) + '</div>'
            + '</div>';
        }
        html += '</div></div>';
      }

      // 6. Collapsible Raw OCR Text Archive
      if (rec.rawOcrText) {
        html += '<div class="detail-card" style="padding:14px 20px;">'
          + '<details style="font-size:12.8px;color:var(--ink-3);">'
          + '<summary style="cursor:pointer;font-weight:600;color:var(--ink-2);">查看原始单据离线 OCR 识别全文存档</summary>'
          + '<pre style="white-space:pre-wrap;word-break:break-word;background:var(--surface-low);padding:12px 14px;border-radius:10px;color:var(--ink-2);margin:10px 0 0;font-size:12px;line-height:1.6;">' + esc(rec.rawOcrText) + '</pre>'
          + '</details></div>';
      }

      document.getElementById("detailSheetBody").innerHTML = html;
    }

    /* ==================== FAMILY MEMO MODAL ==================== */
    function openMemoModal() {
      var fn = MED.store.familyNotes || {};
      document.getElementById("m_allergies").value = fn.allergies || "";
      document.getElementById("m_blood").value = fn.bloodTypes || "";
      document.getElementById("m_notes").value = fn.emergencyNotes || "";
      document.getElementById("memoModal").classList.add("open");
    }

    function closeMemoModal() {
      document.getElementById("memoModal").classList.remove("open");
    }

    async function saveMemoForm() {
      await api("/api/medical/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          allergies: document.getElementById("m_allergies").value.trim(),
          bloodTypes: document.getElementById("m_blood").value.trim(),
          emergencyNotes: document.getElementById("m_notes").value.trim()
        })
      });
      closeMemoModal();
      toast("已更新家庭基础健康备忘");
      loadStore();
    }

    /* ==================== VOLUME MODAL ==================== */
    function openVolumeModal(volId) {
      var vol = null;
      if (volId) {
        for (var i = 0; i < MED.store.volumes.length; i++) {
          if (MED.store.volumes[i].id === volId) vol = MED.store.volumes[i];
        }
      }
      document.getElementById("volModalTitle").textContent = vol ? "编辑专科分册" : "新建专科分册";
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
      toast("专科分册已保存");
      loadStore();
    }

    /* ==================== RECORD MODAL & OFFLINE OCR UPLOAD ==================== */
    function refreshModalVolumeDropdown(preferredVolId) {
      var selMember = document.getElementById("f_member").value;
      var vols = MED.store.volumes || [];
      var html = "";
      var matchedOne = false;
      for (var i = 0; i < vols.length; i++) {
        var v = vols[i];
        var tag = "[" + (v.member || "家庭") + "] " + v.title;
        var selected = false;
        if (preferredVolId) {
          selected = (v.id === preferredVolId);
        } else if (!matchedOne && v.member === selMember) {
          selected = true;
        }
        if (selected) matchedOne = true;
        html += '<option value="' + esc(v.id) + '" ' + (selected ? "selected" : "") + '>' + esc(tag) + '</option>';
      }
      html += '<option value="__new__">+ 自动新建同名病种分册...</option>';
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
        html += '<div style="position:relative;width:76px;height:76px;border-radius:10px;overflow:hidden;border:1px solid var(--border-strong);background:#EAECE6;">'
          + '<img src="' + esc(url) + '" style="width:100%;height:100%;object-fit:cover;display:block;" />'
          + '<button type="button" onclick="MED.modalAttachments.splice(' + i + ',1);renderModalAttachments();" style="position:absolute;top:3px;right:3px;background:rgba(25,28,25,0.78);color:#fff;border:none;border-radius:50%;width:20px;height:20px;cursor:pointer;font-size:11px;">✕</button>'
          + '</div>';
      }
      box.innerHTML = html;
    }

    function openRecordModal(recId, presetVolId) {
      var rec = null;
      if (recId) {
        for (var i = 0; i < MED.store.records.length; i++) {
          if (MED.store.records[i].id === recId) rec = MED.store.records[i];
        }
      }
      var targetVolId = rec ? rec.volumeId : (presetVolId || MED.activeVolumeId || "");
      var targetVol = null;
      if (targetVolId) {
        for (var v = 0; v < MED.store.volumes.length; v++) {
          if (MED.store.volumes[v].id === targetVolId) targetVol = MED.store.volumes[v];
        }
      }

      document.getElementById("recModalTitle").textContent = rec ? "编辑病历与检查记录" : "新增病历 / 检查记录";
      document.getElementById("f_recId").value = rec ? rec.id : "";
      var defaultMember = rec
        ? (rec.member || "本人")
        : (targetVol && targetVol.member && targetVol.member !== "家庭"
            ? targetVol.member
            : (MED.filterMember !== "all" ? MED.filterMember : "本人"));
      document.getElementById("f_member").value = defaultMember;

      refreshModalVolumeDropdown(targetVolId);
      if (targetVolId) document.getElementById("f_volumeId").value = targetVolId;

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
      st.textContent = "正在无损归档原图并运行本机离线中文 OCR 提取关键信息...";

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
      st.textContent = "已完成 " + files.length + " 张原单归档与离线 OCR 提取，请核对下方信息后保存。";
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

      var res = await api("/api/medical/records", {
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
      toast("病历记录已保存并同步更新本地总册");
      await loadStore();
      if (res && res.record && res.record.id) {
        openRecordDetail(res.record.id);
      }
    }

    async function deleteRecord(id) {
      if (!window.confirm("确认从病历档案册中移除此条记录吗？（相册主库中的原始照片不会被删除）")) return;
      await api("/api/medical/records?id=" + encodeURIComponent(id), { method: "DELETE" });
      if (MED.activeRecordId === id) closeRecordDetail();
      toast("已移除该条病历记录");
      loadStore();
    }

    /* ==================== HIGH-RES LIGHTBOX WITH GALLERY NAVIGATION ==================== */
    function openZoomGalleryAt(idx) {
      if (!MED.zoomGallery.length) return;
      MED.zoomIndex = Math.max(0, Math.min(MED.zoomGallery.length - 1, idx));
      MED.zoomed2x = false;
      MED.rotDeg = 0;
      syncZoomModalView();
      document.getElementById("imgZoomModal").classList.add("open");
    }

    function syncZoomModalView() {
      var item = MED.zoomGallery[MED.zoomIndex];
      if (!item) return;
      var img = document.getElementById("zoomImg");
      img.src = item.url;
      img.style.maxWidth = MED.zoomed2x ? "200%" : "100%";
      img.style.transform = "rotate(" + MED.rotDeg + "deg)";
      document.getElementById("zoomCaption").textContent = item.caption || "原始病历单据高清预览";
      document.getElementById("zoomRawLink").href = item.url;
      var total = MED.zoomGallery.length;
      document.getElementById("zoomPageCounter").textContent = (MED.zoomIndex + 1) + " / " + total;
      document.getElementById("zoomPrevBtn").style.display = total > 1 ? "inline-flex" : "none";
      document.getElementById("zoomNextBtn").style.display = total > 1 ? "inline-flex" : "none";
    }

    function stepZoomGallery(delta) {
      if (MED.zoomGallery.length <= 1) return;
      MED.zoomIndex = (MED.zoomIndex + delta + MED.zoomGallery.length) % MED.zoomGallery.length;
      MED.zoomed2x = false;
      MED.rotDeg = 0;
      syncZoomModalView();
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

    // Keyboard shortcuts: '/' to search, ESC to close topmost layer, Left/Right in lightbox
    document.addEventListener("keydown", function(e) {
      var zoomOpen = document.getElementById("imgZoomModal").classList.contains("open");
      if (zoomOpen) {
        if (e.key === "Escape") { closeZoomModal(); return; }
        if (e.key === "ArrowLeft") { stepZoomGallery(-1); return; }
        if (e.key === "ArrowRight") { stepZoomGallery(1); return; }
        return;
      }
      if (e.key === "Escape") {
        if (document.getElementById("recModal").classList.contains("open")) { closeRecModal(); return; }
        if (document.getElementById("volModal").classList.contains("open")) { closeVolModal(); return; }
        if (document.getElementById("memoModal").classList.contains("open")) { closeMemoModal(); return; }
        if (MED.activeRecordId) { closeRecordDetail(); return; }
      }
      if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "")) {
        e.preventDefault();
        document.getElementById("searchInput").focus();
      }
    });

    loadStore();
  </script>
</body>
</html>`;
