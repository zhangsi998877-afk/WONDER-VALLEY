@echo off
cd /d "%~dp0"
python local.py
if errorlevel 1 pause
