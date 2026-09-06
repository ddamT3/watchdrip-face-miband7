@echo off
setlocal

pushd "%~dp0"

set "ZEUS_CMD=%APPDATA%\npm\zeus.cmd"

echo.
echo ========================================
echo Checking Zeus
echo ========================================
if not exist "%ZEUS_CMD%" (
    echo Zeus CLI not found: %ZEUS_CMD%
    echo Install it with:
    echo npm.cmd install -g @zeppos/zeus-cli@1.8.2
    popd
    pause
    exit /b 1
)

call "%ZEUS_CMD%" -v

echo.
echo ========================================
echo Cleaning dist and .zeus
echo ========================================
if exist dist rmdir /s /q dist
if exist .zeus rmdir /s /q .zeus

echo.
echo ========================================
echo Building mi-band7 source 263
echo ========================================
call "%ZEUS_CMD%" build -t mi-band7 --sources 263

if errorlevel 1 (
    echo.
    echo BUILD FAILED
    popd
    pause
    exit /b 1
)

echo.
echo ========================================
echo Opening preview
echo ========================================
call "%ZEUS_CMD%" preview -t mi-band7 --sources 263

echo.
echo DONE

popd