# Fizz&Blizz - Магазин бомбочек для ванны и мыла ручной работы

Современный интернет-магазин с конструктором бомбочек для ванны, созданный на стеке React + TailwindCSS + Node.js/Express + MongoDB.

## 🚀 Быстрый запуск

### Вариант 1: Локальный запуск

1. Установите зависимости:
```bash
npm run install-all
```

2. Настройте MongoDB и переменные окружения (см. [RUN_INSTRUCTIONS.md](./RUN_INSTRUCTIONS.md))

3. Запустите проект:
```bash
npm run dev
```

Проект будет доступен по адресам:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

### Вариант 2: Запуск в Docker (рекомендуется)

1. Установите Docker и Docker Compose

2. Запустите проект:
```bash
# Для разработки (без Nginx)
./docker-run.sh dev
# или на Windows:
.\docker-run.ps1 dev

# Для продакшена (с Nginx)
./docker-run.sh prod
# или на Windows:
.\docker-run.ps1 prod
```

Проект будет доступен по адресу: http://localhost:5000

**Подробная инструкция по Docker:** [DOCKER_INSTRUCTIONS.md](./DOCKER_INSTRUCTIONS.md)

## 🛠 Технологии

### Frontend
- React 18
- TailwindCSS
- Framer Motion
- React Router
- Axios
- React Hook Form

### Backend
- Node.js
- Express.js
- MongoDB
- JWT Authentication
- Multer (загрузка файлов)

## 📁 Структура проекта

```
├── client/          # React frontend
├── server/          # Node.js backend
├── package.json     # Основной package.json
└── README.md
```

## 🎨 Функционал

- 🏠 Главная страница с баннером и популярными товарами
- 📦 Каталог товаров с фильтрами и пагинацией
- 🛍️ Корзина покупок
- 🎨 Конструктор бомбочек для ванны
- 👤 Личный кабинет пользователя
- 🔐 Регистрация и авторизация
- 👨‍💼 Админ-панель
- 📱 Адаптивный дизайн

## 🎨 Конструктор бомбочек

Уникальная функция магазина - интерактивный конструктор, где можно:
- Выбрать форму (сфера, сердце, куб)
- Подобрать цвет на цветовом круге
- Выбрать аромат
- Добавить дополнительные элементы
- Увидеть превью в реальном времени

## 🎨 Дизайн

Проект использует пастельную цветовую палитру:
- Розовый (#FCE7F3)
- Мятный (#D1FAE5)
- Кремовый (#FEF3C7)
- Белый (#FFFFFF)

## 📝 Лицензия

MIT
