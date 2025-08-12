# Скрипт для запуска проекта Fizz&Blizz в Docker (PowerShell)

Write-Host "🚀 Запуск проекта Fizz&Blizz в Docker..." -ForegroundColor Green

# Проверка наличия Docker
try {
    docker --version | Out-Null
} catch {
    Write-Host "❌ Docker не установлен. Установите Docker Desktop и попробуйте снова." -ForegroundColor Red
    exit 1
}

# Проверка наличия Docker Compose
try {
    docker-compose --version | Out-Null
} catch {
    Write-Host "❌ Docker Compose не установлен. Установите Docker Compose и попробуйте снова." -ForegroundColor Red
    exit 1
}

# Проверка аргументов
$MODE = $args[0]
if (-not $MODE) {
    $MODE = "dev"
}

if ($MODE -eq "prod") {
    Write-Host "📦 Запуск в продакшен режиме..." -ForegroundColor Yellow
    $COMPOSE_FILE = "docker-compose.yml"
} elseif ($MODE -eq "dev") {
    Write-Host "🔧 Запуск в режиме разработки..." -ForegroundColor Yellow
    $COMPOSE_FILE = "docker-compose.dev.yml"
} else {
    Write-Host "❌ Неизвестный режим: $MODE" -ForegroundColor Red
    Write-Host "Использование: .\docker-run.ps1 [dev|prod]" -ForegroundColor Yellow
    exit 1
}

# Остановка существующих контейнеров
Write-Host "🛑 Остановка существующих контейнеров..." -ForegroundColor Yellow
docker-compose -f $COMPOSE_FILE down

# Удаление старых образов (опционально)
$removeImages = Read-Host "🗑️  Удалить старые образы? (y/N)"
if ($removeImages -eq "y" -or $removeImages -eq "Y") {
    Write-Host "🧹 Удаление старых образов..." -ForegroundColor Yellow
    docker-compose -f $COMPOSE_FILE down --rmi all
    docker system prune -f
}

# Сборка и запуск
Write-Host "🔨 Сборка и запуск контейнеров..." -ForegroundColor Yellow
docker-compose -f $COMPOSE_FILE up --build -d

# Ожидание запуска сервисов
Write-Host "⏳ Ожидание запуска сервисов..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Проверка статуса
Write-Host "📊 Статус контейнеров:" -ForegroundColor Green
docker-compose -f $COMPOSE_FILE ps

# Проверка логов
Write-Host "📋 Последние логи приложения:" -ForegroundColor Green
docker-compose -f $COMPOSE_FILE logs --tail=20 app

Write-Host ""
Write-Host "✅ Проект запущен!" -ForegroundColor Green
Write-Host ""

if ($MODE -eq "prod") {
    Write-Host "🌐 Приложение доступно по адресам:" -ForegroundColor Cyan
    Write-Host "   - http://localhost (через Nginx)" -ForegroundColor White
    Write-Host "   - http://localhost:5000 (напрямую)" -ForegroundColor White
} else {
    Write-Host "🌐 Приложение доступно по адресу:" -ForegroundColor Cyan
    Write-Host "   - http://localhost:5000" -ForegroundColor White
}

Write-Host ""
Write-Host "📊 MongoDB доступна по адресу: localhost:27017" -ForegroundColor White
Write-Host ""
Write-Host "📝 Полезные команды:" -ForegroundColor Yellow
Write-Host "   - Просмотр логов: docker-compose -f $COMPOSE_FILE logs -f" -ForegroundColor White
Write-Host "   - Остановка: docker-compose -f $COMPOSE_FILE down" -ForegroundColor White
Write-Host "   - Перезапуск: docker-compose -f $COMPOSE_FILE restart" -ForegroundColor White
Write-Host ""
