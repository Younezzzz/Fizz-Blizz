# 🐳 Быстрый запуск в Docker

## Что вам нужно

**Образы Docker:**
- `node:18-alpine` - для основного приложения
- `mongo:6.0` - для базы данных
- `nginx:alpine` - для проксирования (опционально)

## Быстрый запуск

### 1. Установите Docker
- **Windows/macOS**: Скачайте [Docker Desktop](https://www.docker.com/products/docker-desktop)
- **Linux**: `sudo apt install docker.io docker-compose`

### 2. Запустите проект

```bash
# Режим разработки (без Nginx)
./docker-run.sh dev

# Режим продакшена (с Nginx)
./docker-run.sh prod
```

### 3. Откройте браузер
- **Разработка**: http://localhost:5000
- **Продакшен**: http://localhost (через Nginx)

## Основные команды

```bash
# Запуск
docker-compose up -d

# Остановка
docker-compose down

# Просмотр логов
docker-compose logs -f

# Пересборка
docker-compose up --build -d
```

## Структура Docker файлов

```
├── Dockerfile              # Образ приложения
├── docker-compose.yml      # Продакшен конфигурация
├── docker-compose.dev.yml  # Разработка конфигурация
├── mongo-init.js          # Инициализация MongoDB
├── nginx.conf             # Конфигурация Nginx
├── docker-run.sh          # Скрипт запуска (Linux/macOS)
└── docker-run.ps1         # Скрипт запуска (Windows)
```

## Переменные окружения

Основные настройки в `docker-compose.yml`:
- `MONGODB_URI` - подключение к MongoDB
- `JWT_SECRET` - секретный ключ для JWT
- `NODE_ENV` - режим работы (production/development)

## Устранение проблем

### Порт занят
```bash
# Измените порт в docker-compose.yml
ports:
  - "8080:5000"  # Вместо 5000:5000
```

### Проблемы с правами (Linux)
```bash
sudo chown -R $USER:$USER .
sudo docker-compose up
```

### Полная пересборка
```bash
docker-compose down -v --rmi all
docker system prune -a
docker-compose up --build
```

## Подробная документация

Полная инструкция: [DOCKER_INSTRUCTIONS.md](./DOCKER_INSTRUCTIONS.md)
