@echo off
echo Starting Eventix Backend and Frontend...
echo.

:: Start Backend in a new window
echo Starting Backend (Spring Boot)...
start "Eventix Backend" cmd /k "npm run dev --prefix backend"

:: Wait a few seconds for backend to initialize (optional)
timeout /t 5 /nobreak > nul

:: Start Frontend in a new window
echo Starting Frontend (http-server)...
start "Eventix Frontend" cmd /k "npx http-server . -p 3000"

echo.
echo Both services are starting in new windows.
echo Backend: http://localhost:8080
echo Frontend: http://localhost:3000
echo.
pause
