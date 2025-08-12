#!/bin/bash

# Скрипт для запуска проекта Fizz&Blizz в Docker

echo "🚀 Запуск проекта Fizz&Blizz в Docker..."

# Проверка наличия Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker не установлен. Установите Docker и попробуйте снова."
    exit 1
fi

# Проверка наличия Docker Compose
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose не установлен. Установите Docker Compose и попробуйте снова."
    exit 1
fi

# Проверка аргументов
MODE=${1:-dev}

if [ "$MODE" = "prod" ]; then
    echo "📦 Запуск в продакшен режиме..."
    COMPOSE_FILE="docker-compose.yml"
elif [ "$MODE" = "dev" ]; then
    echo "🔧 Запуск в режиме разработки..."
    COMPOSE_FILE="docker-compose.dev.yml"
else
    echo "❌ Неизвестный режим: $MODE"
    echo "Использование: $0 [dev|prod]"
    exit 1
fi

# Остановка существующих контейнеров
echo "🛑 Остановка существующих контейнеров..."
docker-compose -f $COMPOSE_FILE down

# Удаление старых образов (опционально)
read -p "🗑️  Удалить старые образы? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🧹 Удаление старых образов..."
    docker-compose -f $COMPOSE_FILE down --rmi all
    docker system prune -f
fi

# Сборка и запуск
echo "🔨 Сборка и запуск контейнеров..."
docker-compose -f $COMPOSE_FILE up --build -d

# Ожидание запуска сервисов
echo "⏳ Ожидание запуска сервисов..."
sleep 10

# Проверка статуса
echo "📊 Статус контейнеров:"
docker-compose -f $COMPOSE_FILE ps

# Проверка логов
echo "📋 Последние логи приложения:"
docker-compose -f $COMPOSE_FILE logs --tail=20 app

echo ""
echo "✅ Проект запущен!"
echo ""
if [ "$MODE" = "prod" ]; then
    echo "🌐 Приложение доступно по адресам:"
    echo "   - http://localhost (через Nginx)"
    echo "   - http://localhost:5000 (напрямую)"
else
    echo "🌐 Приложение доступно по адресу:"
    echo "   - http://localhost:5000"
fi
echo ""
echo "📊 MongoDB доступна по адресу: localhost:27017"
echo ""
echo "📝 Полезные команды:"
echo "   - Просмотр логов: docker-compose -f $COMPOSE_FILE logs -f"
echo "   - Остановка: docker-compose -f $COMPOSE_FILE down"
echo "   - Перезапуск: docker-compose -f $COMPOSE_FILE restart"
echo ""
