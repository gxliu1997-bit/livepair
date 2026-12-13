@echo off
chcp 65001 >nul
title LivePair - 放行家庭局域网 TCP 4570 端口

net session >nul 2>&1
if %errorLevel% neq 0 (
  echo 正在请求 Windows 管理员授权（请在弹出的 UAC 窗口点击「是」）...
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)

echo ========================================================
echo   正在配置 Windows 防火墙：仅向家庭局域网放行 TCP 4570 端口
echo ========================================================
netsh advfirewall firewall delete rule name="LivePair Studio LAN TCP 4570" >nul 2>&1
netsh advfirewall firewall add rule name="LivePair Studio LAN TCP 4570" dir=in action=allow protocol=TCP localport=4570 remoteip=localsubnet,192.168.0.0/16,10.0.0.0/8,172.16.0.0/12 profile=any

if %errorLevel% equ 0 (
  echo.
  echo [成功] 已放行家庭局域网访问 TCP 4570 端口！
  echo 现在手机连家里 Wi-Fi 即可直接打开 http://192.168.3.22:4570/mobile
) else (
  echo.
  echo [失败] 防火墙规则写入失败，错误码: %errorLevel%
)
timeout /t 4 >nul
