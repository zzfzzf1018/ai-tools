@echo off
setlocal
pushd "%~dp0" || exit /b 1
call npm.cmd run desktop:dev
set "RESULT=%errorlevel%"
popd
exit /b %RESULT%
