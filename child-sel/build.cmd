@echo off
setlocal EnableExtensions DisableDelayedExpansion
pushd "%~dp0" || exit /b 1
set "BUILD_EXIT=1"
where node.exe >nul 2>nul || goto missing
where npm.cmd >nul 2>nul || goto missing
where dotnet.exe >nul 2>nul || goto missing
dotnet tool restore || goto finish
node scripts\build.cjs %*
set "BUILD_EXIT=%errorlevel%"
goto finish
:missing
echo ERROR: Install Node.js, npm and .NET 8 SDK and add them to PATH.
:finish
if not "%BUILD_EXIT%"=="0" echo BUILD FAILED. See the error above.
popd
if not "%CHILD_SEL_BUILD_NO_PAUSE%"=="1" pause
exit /b %BUILD_EXIT%
