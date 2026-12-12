#!/usr/bin/env node
import path from "node:path";
import { scanAndPlan, executeArchive } from "./archiver.js";

function parseArgs(argv) {
  const out = { cmd: "help", src: "", vault: "", layout: "year-month" };
  const args = argv.slice(2);
  if (args[0] && !args[0].startsWith("-")) {
    out.cmd = args.shift();
  }
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if ((a === "--src" || a === "-s") && args[i + 1]) out.src = args[++i];
    else if ((a === "--vault" || a === "-v") && args[i + 1]) out.vault = args[++i];
    else if ((a === "--layout" || a === "-l") && args[i + 1]) out.layout = args[++i];
  }
  return out;
}

const opts = parseArgs(process.argv);

if (opts.cmd === "scan" || opts.cmd === "archive") {
  if (!opts.src || !opts.vault) {
    console.error("Usage: node src/cli.js <scan|archive> --src <sourceFolder> --vault <targetVaultFolder> [--layout year-month|year]");
    process.exit(1);
  }
  const srcAbs = path.resolve(opts.src);
  const vaultAbs = path.resolve(opts.vault);

  if (opts.cmd === "scan") {
    const plan = scanAndPlan(srcAbs, vaultAbs, { folderLayout: opts.layout });
    console.log(JSON.stringify(plan.summary, null, 2));
  } else {
    const res = executeArchive(srcAbs, vaultAbs, { folderLayout: opts.layout });
    console.log(JSON.stringify(res, null, 2));
  }
} else {
  console.log(`LivePair CLI v2.0.0 — Lossless Full-Library Sync, NTFS Hardlink Albums & Local AI Photo Vault

Commands:
  node src/cli.js scan    --src <DCIM_DIR> --vault <ARCHIVE_DIR> [--layout year-month|year]
  node src/cli.js archive --src <DCIM_DIR> --vault <ARCHIVE_DIR> [--layout year-month|year]
  node src/server.js [--port 4570] [--open]
`);
}
