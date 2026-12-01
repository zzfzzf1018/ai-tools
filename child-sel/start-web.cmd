@echo off
setlocal
pushd "%~dp0" || exit /b 1
call npm.cmd run build && call npm.cmd run preview -- --open
set "RESULT=%errorlevel%"
popd
exit /b %RESULT%
