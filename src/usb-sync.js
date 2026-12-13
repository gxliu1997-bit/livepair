import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

/**
 * Inspects real-time disk capacity on Windows drives (C:\ .. Z:\) using Node's native fs.statfsSync.
 */
export function getWindowsDiskStats() {
  if (process.platform !== "win32") {
    try {
      const s = fs.statfsSync("/");
      const total = s.bsize * s.blocks;
      const free = s.bsize * s.bavail;
      return [{ drive: "/", totalBytes: total, freeBytes: free, freeGB: Number((free / 1073741824).toFixed(1)), totalGB: Number((total / 1073741824).toFixed(1)), lowSpace: free < 20 * 1073741824 }];
    } catch {
      return [];
    }
  }

  const out = [];
  for (let code = 67; code <= 90; code++) {
    const letter = String.fromCharCode(code);
    const root = `${letter}:\\`;
    if (!fs.existsSync(root)) continue;
    try {
      const s = fs.statfsSync(root);
      const totalBytes = Number(s.bsize) * Number(s.blocks);
      const freeBytes = Number(s.bsize) * Number(s.bavail);
      const freeGB = Number((freeBytes / 1073741824).toFixed(1));
      const totalGB = Number((totalBytes / 1073741824).toFixed(1));
      out.push({
        drive: `${letter}:`,
        root,
        totalBytes,
        freeBytes,
        freeGB,
        totalGB,
        usedPct: totalBytes > 0 ? Math.round(((totalBytes - freeBytes) / totalBytes) * 100) : 0,
        lowSpace: freeGB < 20
      });
    } catch {
      // Ignore unready optical/network drives
    }
  }
  return out;
}

/**
 * Enumerates connected USB MTP/PTP phones (iPhone & Android) via Windows Shell.Application WPD namespace
 * as well as removable USB/SD drives.
 */
export function detectConnectedUsbDevices() {
  if (process.platform !== "win32") return [];
  const psScript = `
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$shell = New-Object -ComObject Shell.Application
$items = $shell.NameSpace(17).Items()
$res = @()
foreach ($it in $items) {
  $p = [string]$it.Path
  $t = [string]$it.Type
  $n = [string]$it.Name
  if ((-not $it.IsFileSystem -and ($p -match 'usb#|vid_|wpd|mtp' -or $t -match '便携|移动电话|手机|相机|Portable|Phone|Camera|iPhone|Android|MTP|PTP')) -or ($it.IsFileSystem -and $t -match 'U 盘|可移动|Removable|SD')) {
    $res += [PSCustomObject]@{
      name = $n
      type = $t
      isMtp = (-not $it.IsFileSystem)
      path = $p
    }
  }
}
ConvertTo-Json -InputObject @($res) -Compress
`;
  try {
    const stdout = execFileSync("powershell.exe", ["-NoProfile", "-Command", psScript], {
      encoding: "utf8",
      timeout: 8000
    }).trim();
    if (!stdout) return [];
    const parsed = JSON.parse(stdout);
    return Array.isArray(parsed) ? parsed : [parsed];
  } catch {
    return [];
  }
}

/**
 * Pulls new original media files from a connected Windows MTP/PTP USB Phone (iPhone or Android)
 * into a local staging folder, preserving subfolder album names and skipping already-known files.
 */
export function pullMediaFromMtpDevice(deviceName, stagingDir, skipFileNames = []) {
  if (process.platform !== "win32") {
    throw new Error("USB MTP/PTP 直连仅支持 Windows 系统");
  }
  fs.mkdirSync(stagingDir, { recursive: true });
  const skipListFile = path.join(stagingDir, ".skip_names.txt");
  fs.writeFileSync(skipListFile, skipFileNames.join("\n"), "utf8");

  const psScript = `
param($TargetName, $DestRoot, $SkipFile)
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$skipSet = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)
if (Test-Path $SkipFile) {
  foreach ($line in [System.IO.File]::ReadAllLines($SkipFile)) {
    if ($line) { [void]$skipSet.Add($line.Trim()) }
  }
}
$exts = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)
@('.jpg','.jpeg','.heic','.heif','.png','.webp','.gif','.dng','.mov','.mp4','.m4v','.3gp','.avi','.mkv') | ForEach-Object { [void]$exts.Add($_) }

$shell = New-Object -ComObject Shell.Application
$dev = $null
foreach ($it in $shell.NameSpace(17).Items()) {
  if ($it.Name -eq $TargetName -or $it.Path -eq $TargetName) { $dev = $it; break }
}
if (-not $dev) {
  throw "未找到已解锁的 USB 设备: $TargetName（请确认手机已解锁并在屏幕上点击『允许/信任』）"
}

$copied = 0
$skipped = 0

function Walk-MtpFolder($folderItem, $albumHint, $depth) {
  if ($depth -gt 5) { return }
  $folder = $folderItem.GetFolder
  if (-not $folder) { return }
  foreach ($child in $folder.Items()) {
    $cname = [string]$child.Name
    if ($child.IsFolder) {
      if ($depth -eq 0 -or $cname -match 'Internal|内部|存储|Storage|DCIM|Pictures|Movies|Download|APPLE|Camera|Screenshots|WeiXin|WeChat|tencent|MicroMsg|Albums?|相册') {
        Walk-MtpFolder $child $cname ($depth + 1)
      } elseif ($depth -ge 2) {
        Walk-MtpFolder $child $cname ($depth + 1)
      }
    } else {
      $ext = [System.IO.Path]::GetExtension($cname)
      if (-not $ext -and $child.Path) { $ext = [System.IO.Path]::GetExtension([string]$child.Path) }
      if ($ext -and $exts.Contains($ext)) {
        if ($script:skipSet.Contains($cname)) {
          $script:skipped++
          continue
        }
        $subDir = Join-Path $DestRoot ($albumHint -replace '[\\\\/:*?"<>|]', '_')
        if (-not (Test-Path $subDir)) { New-Item -ItemType Directory -Path $subDir -Force | Out-Null }
        $destNs = $shell.NameSpace($subDir)
        $destNs.CopyHere($child, 20)
        $script:copied++
      }
    }
  }
}

Walk-MtpFolder $dev "Camera" 0
Write-Output ("JSON:" + (@{ copied = $copied; skipped = $skipped } | ConvertTo-Json -Compress))
`;

  const scriptFile = path.join(stagingDir, ".mtp_pull.ps1");
  fs.writeFileSync(scriptFile, psScript, "utf8");
  try {
    const out = execFileSync(
      "powershell.exe",
      ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", scriptFile, deviceName, stagingDir, skipListFile],
      { encoding: "utf8", timeout: 600000 }
    );
    const m = out.match(/JSON:(\{.+\})/);
    return m ? JSON.parse(m[1]) : { copied: 0, skipped: 0 };
  } finally {
    try { fs.unlinkSync(scriptFile); } catch {}
    try { fs.unlinkSync(skipListFile); } catch {}
  }
}
