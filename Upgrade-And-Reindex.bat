@echo off
chcp 65001 >nul
title LivePair v3.5 - 热重启服务并重刷全库 300+ 城市景区 GPS 与多日行程相册
cd /d "%~dp0"

echo ====================================================================
echo   [1/2] 正在平滑升级 LivePair 后台服务至 v3.5 并重刷全库 GPS 足迹索引...
echo   (无需手机重新上传，直接解锁已入库 vivo/iPhone/单反 原片的全部定位与行程)
echo ====================================================================

node -e "import('./src/archiver.js').then(a => { const r = a.reindexVaultMetadata('./vault'); console.log('\n[成功] 全库索引重刷完毕:', JSON.stringify(r, null, 2)); });"

echo.
echo [2/2] 正在重启 4570 端口最新 Web 控制台...
powershell -NoProfile -Command "$c = Get-NetTCPConnection -LocalPort 4570 -State Listen -ErrorAction SilentlyContinue; foreach($x in $c){ Stop-Process -Id $x.OwningProcess -Force -ErrorAction SilentlyContinue }"
timeout /t 1 >nul
start "" "http://127.0.0.1:4570"
node src/server.js --port 4570
