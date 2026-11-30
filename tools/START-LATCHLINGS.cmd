@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>&1
if errorlevel 1 goto try_python
py -3 -c "import sys; assert sys.version_info >= (3, 8)" >nul 2>&1
if errorlevel 1 goto try_python
py -3 launch-review.py %*
goto finished
:try_python
where python >nul 2>&1
if errorlevel 1 goto missing
python -c "import sys; assert sys.version_info >= (3, 8)" >nul 2>&1
if errorlevel 1 goto missing
python launch-review.py %*
goto finished
:missing
echo Python 3.8 or later is needed. Install Python from python.org and try again.
pause
exit /b 1
:finished
if errorlevel 1 pause
