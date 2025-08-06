@echo off
echo 🚀 Configurando Jusbrasil Scraper...
echo.

echo 📦 Instalando dependências do backend...
call npm install
if %errorlevel% neq 0 (
    echo ❌ Erro na instalação do backend
    pause
    exit /b 1
)

echo.
echo 📦 Instalando dependências do frontend...
cd frontend
call npm install
if %errorlevel% neq 0 (
    echo ❌ Erro na instalação do frontend
    cd ..
    pause
    exit /b 1
)

echo.
echo 🏗️ Construindo frontend para produção...
call npm run build
if %errorlevel% neq 0 (
    echo ❌ Erro na construção do frontend
    cd ..
    pause
    exit /b 1
)

cd ..

echo.
echo ✅ Setup concluído com sucesso!
echo.
echo 🎯 Para iniciar o sistema:
echo    npm start
echo.
echo 🌐 Acesse: http://localhost:3001
echo.
pause