# Инструкция по запуску проекта в Docker

## Обзор

Этот проект настроен для запуска в Docker с использованием следующих образов:
- **Node.js 18 Alpine** - для основного приложения
- **MongoDB 6.0** - для базы данных
- **Nginx Alpine** - для проксирования (опционально)

## Предварительные требования

1. **Docker** (версия 20.10+)
2. **Docker Compose** (версия 2.0+)

### Установка Docker

#### Windows:
```bash
# Скачайте Docker Desktop с официального сайта
# https://www.docker.com/products/docker-desktop
```

#### macOS:
```bash
# Скачайте Docker Desktop с официального сайта
# https://www.docker.com/products/docker-desktop
```

#### Linux (Ubuntu/Debian):
```bash
# Обновление пакетов
sudo apt update

# Установка зависимостей
sudo apt install apt-transport-https ca-certificates curl gnupg lsb-release

# Добавление GPG ключа Docker
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg

# Добавление репозитория Docker
echo "deb [arch=amd64 signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Установка Docker
sudo apt update
sudo apt install docker-ce docker-ce-cli containerd.io

# Установка Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Добавление пользователя в группу docker
sudo usermod -aG docker $USER
```

## Быстрый запуск

### 1. Клонирование проекта
```bash
git clone <repository-url>
cd fizz-blizz-project
```

### 2. Запуск с Docker Compose
```bash
# Сборка и запуск всех сервисов
docker-compose up --build

# Или в фоновом режиме
docker-compose up --build -d
```

### 3. Проверка работы
- **Приложение**: http://localhost:5000
- **Nginx (если включен)**: http://localhost:80
- **MongoDB**: localhost:27017

## Детальная настройка

### Структура Docker файлов

```
├── Dockerfile              # Основной образ приложения
├── docker-compose.yml      # Оркестрация сервисов
├── .dockerignore          # Исключения для Docker
├── mongo-init.js          # Инициализация MongoDB
├── nginx.conf             # Конфигурация Nginx
└── DOCKER_INSTRUCTIONS.md # Эта инструкция
```

### Переменные окружения

Основные переменные настраиваются в `docker-compose.yml`:

```yaml
environment:
  - NODE_ENV=production
  - PORT=5000
  - MONGODB_URI=mongodb://admin:password123@mongodb:27017/fizz-blizz?authSource=admin
  - JWT_SECRET=your-super-secret-jwt-key-change-in-production
```

### Настройка для продакшена

1. **Изменение паролей**:
```yaml
# В docker-compose.yml
environment:
  MONGO_INITDB_ROOT_PASSWORD: ваш_сложный_пароль
  MONGODB_URI: mongodb://admin:ваш_сложный_пароль@mongodb:27017/fizz-blizz?authSource=admin
```

2. **Настройка SSL**:
```bash
# Создайте папку для SSL сертификатов
mkdir ssl

# Поместите ваши сертификаты
cp your-cert.pem ssl/cert.pem
cp your-key.pem ssl/key.pem

# Раскомментируйте HTTPS секцию в nginx.conf
```

3. **Настройка домена**:
```nginx
# В nginx.conf измените
server_name localhost;
# на
server_name ваш-домен.com;
```

## Команды управления

### Основные команды
```bash
# Запуск всех сервисов
docker-compose up

# Запуск в фоновом режиме
docker-compose up -d

# Остановка сервисов
docker-compose down

# Перезапуск сервисов
docker-compose restart

# Просмотр логов
docker-compose logs

# Просмотр логов конкретного сервиса
docker-compose logs app
docker-compose logs mongodb
docker-compose logs nginx
```

### Управление образами
```bash
# Пересборка образа
docker-compose build --no-cache

# Удаление всех образов
docker-compose down --rmi all

# Очистка неиспользуемых образов
docker system prune -a
```

### Управление данными
```bash
# Удаление всех данных (включая MongoDB)
docker-compose down -v

# Резервное копирование MongoDB
docker exec fizz-blizz-mongodb mongodump --out /data/backup

# Восстановление MongoDB
docker exec fizz-blizz-mongodb mongorestore /data/backup
```

## Мониторинг и логи

### Просмотр логов в реальном времени
```bash
# Все сервисы
docker-compose logs -f

# Конкретный сервис
docker-compose logs -f app
```

### Проверка состояния контейнеров
```bash
docker-compose ps
```

### Вход в контейнер
```bash
# В контейнер приложения
docker exec -it fizz-blizz-app sh

# В контейнер MongoDB
docker exec -it fizz-blizz-mongodb mongosh

# В контейнер Nginx
docker exec -it fizz-blizz-nginx sh
```

## Устранение неполадок

### Проблемы с подключением к MongoDB
```bash
# Проверка статуса MongoDB
docker-compose logs mongodb

# Проверка подключения
docker exec -it fizz-blizz-app sh
# Внутри контейнера:
node -e "const mongoose = require('mongoose'); mongoose.connect(process.env.MONGODB_URI).then(() => console.log('Connected')).catch(console.error)"
```

### Проблемы с портами
```bash
# Проверка занятых портов
netstat -tulpn | grep :5000
netstat -tulpn | grep :27017

# Изменение портов в docker-compose.yml
ports:
  - "8080:5000"  # Вместо 5000:5000
```

### Проблемы с правами доступа
```bash
# На Linux может потребоваться
sudo chown -R $USER:$USER .

# Или запуск с sudo
sudo docker-compose up
```

### Очистка и перезапуск
```bash
# Полная очистка
docker-compose down -v --rmi all
docker system prune -a

# Пересборка
docker-compose up --build
```

## Оптимизация

### Многоэтапная сборка
Dockerfile использует многоэтапную сборку для оптимизации размера образа:
- **base** - базовый образ
- **deps** - установка зависимостей
- **client-builder** - сборка React приложения
- **runner** - финальный образ

### Кэширование слоев
```bash
# Использование BuildKit для ускорения сборки
export DOCKER_BUILDKIT=1
docker-compose build
```

### Мониторинг ресурсов
```bash
# Просмотр использования ресурсов
docker stats

# Ограничение ресурсов в docker-compose.yml
services:
  app:
    deploy:
      resources:
        limits:
          cpus: '1.0'
          memory: 1G
```

## Безопасность

### Рекомендации для продакшена
1. Измените все пароли по умолчанию
2. Используйте SSL сертификаты
3. Настройте файрвол
4. Регулярно обновляйте образы
5. Используйте секреты Docker для чувствительных данных

### Использование секретов
```yaml
# В docker-compose.yml
secrets:
  jwt_secret:
    file: ./secrets/jwt_secret.txt

services:
  app:
    secrets:
      - jwt_secret
    environment:
      - JWT_SECRET_FILE=/run/secrets/jwt_secret
```

## Поддержка

При возникновении проблем:
1. Проверьте логи: `docker-compose logs`
2. Убедитесь, что порты не заняты
3. Проверьте права доступа к файлам
4. Попробуйте полную пересборку: `docker-compose down -v --rmi all && docker-compose up --build`
