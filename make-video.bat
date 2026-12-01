@echo off
REM Windows 一键出片包装脚本（在资源管理器里双击也可运行）
cd /d "%~dp0"
python tools\make_video.py %*
pause
