@echo off
chcp 65001 >nul
cd /d "%~dp0"
netstat -ano | findstr ":4570 " | findstr "LISTENING" >nul
if %errorlevel% neq 0 (
  echo 正在后台启动家庭数字档案与相册本地服务 (Port 4570)...
  start "LivePair Family Hub Server" /min cmd /c "node src\server.js --port 4570"
  timeout /t 2 /nobreak >nul
)
start "" "http://127.0.0.1:4570/medical"
