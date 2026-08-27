@echo off
title Sobatweb App Runner
echo ===================================================
echo   Sobatweb Edusite Platform - App Runner
echo ===================================================
echo.
echo Running Backend at http://localhost:8080
echo Running Frontend at http://localhost:5180
echo Login URL: http://localhost:5180/login
echo.

node scripts/dev.mjs

pause
