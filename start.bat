@echo off
echo 🏛️ Iniciando Jusbrasil Scraper...
echo.

echo 🔍 Verificando dependências...
if not exist "node_modules" (
    echo ❌ Dependências não encontradas. Execute setup.bat primeiro.
    pause
    exit /b 1
)

if not exist "frontend\build" (
    echo 🏗️ Construindo frontend...
    cd frontend
    call npm run build
    cd ..
)

echo.
echo 🚀 Iniciando servidor...
echo 🌐 Interface: http://localhost:3001
echo 📊 API: http://localhost:3001/api
echo.
echo ⏹️ Pressione Ctrl+C para parar
echo.

call npm start