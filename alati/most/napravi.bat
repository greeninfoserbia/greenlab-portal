@echo off
rem Prevodi GreenlabMost.cs u GreenlabMost.exe (32-bit, radi na svakom Windows 10/11, ne treba instalacija)
set FW=%WINDIR%\Microsoft.NET\Framework\v4.0.30319
"%FW%\csc.exe" /nologo /platform:x86 /target:winexe /optimize /out:"%~dp0GreenlabMost.exe" "%~dp0GreenlabMost.cs"
if errorlevel 1 (echo GRESKA pri prevodjenju & pause & exit /b 1)
echo Napravljen: %~dp0GreenlabMost.exe
