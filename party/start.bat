@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Predatel v biblioteke
echo.
echo  === Предатель в библиотеке ===
echo.
start "Сервер игры" cmd /k python server.py
timeout /t 2 >nul
where cloudflared >nul 2>nul
if %errorlevel%==0 (
  echo  Поднимаю ссылку для друзей издалека...
  echo  Ищи ниже строку вида  https://....trycloudflare.com  и кидай её друзьям.
  echo.
  cloudflared tunnel --url http://localhost:8090
) else (
  echo  cloudflared не установлен - играть можно только в одной Wi-Fi сети.
  echo  Чтобы играли издалека, один раз выполни в PowerShell:
  echo      winget install --id Cloudflare.cloudflared
  echo  и запусти start.bat ещё раз.
  echo.
  start http://localhost:8090
  pause
)
