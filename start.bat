@echo off
setlocal
cd /d "%~dp0"
set PORT=5583
if not "%~1"=="" set PORT=%~1
set URL=http://localhost:%PORT%

echo Nova View - preparando para iniciar em %URL%
echo.

rem --- Tenta o launcher "py" (o mais confiavel no Windows) ---
py -3 --version >nul 2>nul
if %errorlevel% EQU 0 goto :use_py

rem --- Tenta "python" direto ---
python --version >nul 2>nul
if %errorlevel% EQU 0 goto :use_python

rem --- Tenta Node/npx ---
npx --version >nul 2>nul
if %errorlevel% EQU 0 goto :use_node

echo Nao encontrei Python (py/python) nem Node/npx funcionando neste computador.
echo.
echo Se voce ja instalou o Python pela Microsoft Store e mesmo assim isso
echo aparece, o "python.exe" pode ser so um atalho vazio da loja. Instale
echo direto do site oficial (marque "Add python.exe to PATH" na instalacao):
echo   Python: https://python.org
echo   Node:   https://nodejs.org
echo.
pause
exit /b 1

:use_py
echo Servidor: Python (via launcher py)
start "Nova View - servidor local" cmd /k "py -3 -m http.server %PORT% || (echo. & echo O servidor falhou ao iniciar. & pause)"
goto :openbrowser

:use_python
echo Servidor: Python
start "Nova View - servidor local" cmd /k "python -m http.server %PORT% || (echo. & echo O servidor falhou ao iniciar. & pause)"
goto :openbrowser

:use_node
echo Servidor: Node (npx serve)
start "Nova View - servidor local" cmd /k "npx --yes serve -l %PORT% . || (echo. & echo O servidor falhou ao iniciar. & pause)"
goto :openbrowser

:openbrowser
echo Aguardando o servidor subir...
ping -n 3 127.0.0.1 >nul
start "" "%URL%"
echo.
echo Pronto! Se o navegador nao abrir sozinho, acesse manualmente: %URL%
echo O servidor continua rodando na outra janela (titulo "Nova View - servidor
echo local") - feche-a quando quiser parar.
echo.
pause
