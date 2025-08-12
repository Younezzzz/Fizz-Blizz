# Инструкции по настройке и запуску проекта Fizz&Blizz

## Предварительные требования

1. **Node.js** (версия 16 или выше)
2. **MongoDB** (локально или MongoDB Atlas)
3. **npm** или **yarn**

## Установка и настройка

### 1. Клонирование и установка зависимостей

```bash
# Установка всех зависимостей (backend + frontend)
npm run install-all
```

### 2. Настройка MongoDB

#### Вариант A: Локальная установка MongoDB
1. Установите MongoDB Community Server с официального сайта
2. Запустите MongoDB сервис
3. Создайте базу данных `fizz-blizz`

#### Вариант B: MongoDB Atlas (облачная версия)
1. Зарегистрируйтесь на [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Создайте кластер
3. Получите строку подключения
4. Обновите `server/config.env` файл

### 3. Настройка переменных окружения

Отредактируйте файл `server/config.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/fizz-blizz
JWT_SECRET=your-super-secret-jwt-key-change-in-production
NODE_ENV=development
```

### 4. Заполнение базы данных тестовыми данными

```bash
# Перейдите в папку сервера
cd server

# Запустите скрипт заполнения данных
npm run seed
```

Это создаст:
- Администратора: `admin@fizzblizz.com` / `admin123`
- Тестового пользователя: `user@test.com` / `user123`
- 15 товаров (бомбочки, мыло, наборы)

## Запуск проекта

### Разработка (рекомендуется)

```bash
# Запуск frontend и backend одновременно
npm run dev
```

Это запустит:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

### Альтернативный запуск

```bash
# Только backend
npm run server

# Только frontend (в другом терминале)
npm run client
```

## Структура проекта

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React компоненты
│   │   ├── contexts/       # React контексты
│   │   ├── pages/          # Страницы приложения
│   │   └── ...
│   └── package.json
├── server/                 # Node.js backend
│   ├── models/             # Mongoose модели
│   ├── routes/             # API маршруты
│   ├── middleware/         # Middleware функции
│   ├── seed.js            # Скрипт заполнения данных
│   └── package.json
├── package.json           # Основной package.json
└── README.md
```

## API Endpoints

### Аутентификация
- `POST /api/auth/register` - Регистрация
- `POST /api/auth/login` - Вход
- `GET /api/auth/me` - Получение текущего пользователя

### Товары
- `GET /api/products` - Получение всех товаров
- `GET /api/products/:id` - Получение товара по ID
- `GET /api/products/featured/popular` - Популярные товары

### Конструктор
- `GET /api/constructor/config` - Конфигурация конструктора
- `POST /api/constructor/calculate-price` - Расчет цены
- `POST /api/constructor/preview` - Генерация превью
- `POST /api/constructor/create` - Создание кастомной бомбочки

### Заказы
- `GET /api/orders/my-orders` - Заказы пользователя
- `POST /api/orders` - Создание заказа

## Функционал

### ✅ Реализовано
- [x] Главная страница с баннером и популярными товарами
- [x] Конструктор бомбочек (4 шага: форма, цвет, аромат, дополнения)
- [x] Регистрация и авторизация пользователей
- [x] Система корзины (localStorage)
- [x] Адаптивный дизайн с TailwindCSS
- [x] Анимации с Framer Motion
- [x] Backend API с MongoDB
- [x] JWT аутентификация
- [x] Мок-данные для тестирования

### 🔄 В разработке
- [ ] Каталог товаров с фильтрами
- [ ] Страница товара
- [ ] Корзина с оформлением заказа
- [ ] Личный кабинет пользователя
- [ ] Админ-панель
- [ ] Загрузка изображений

## Тестовые данные

### Пользователи
- **Админ**: admin@fizzblizz.com / admin123
- **Пользователь**: user@test.com / user123

### Товары
- 6 бомбочек для ванны
- 5 видов мыла
- 3 набора

## Устранение неполадок

### Проблема: MongoDB не подключается
```bash
# Проверьте, что MongoDB запущен
mongod --version

# Проверьте строку подключения в config.env
```

### Проблема: Порты заняты
```bash
# Измените порты в config.env
PORT=5001  # для backend
# В client/package.json измените proxy
"proxy": "http://localhost:5001"
```

### Проблема: Зависимости не установились
```bash
# Удалите node_modules и переустановите
rm -rf node_modules
rm -rf client/node_modules
rm -rf server/node_modules
npm run install-all
```

## Разработка

### Добавление новых товаров
1. Отредактируйте `server/seed.js`
2. Добавьте новые товары в массив `productsData`
3. Запустите `npm run seed` в папке server

### Изменение конструктора
1. Отредактируйте конфигурацию в `server/routes/constructor.js`
2. Обновите логику в `client/src/pages/ConstructorPage.js`

### Стилизация
- Используйте TailwindCSS классы
- Цветовая схема: primary (розовый), mint (мятный), cream (кремовый)
- Анимации: Framer Motion

## Деплой

### Backend
```bash
cd server
npm run build
npm start
```

### Frontend
```bash
cd client
npm run build
# Разместите папку build на веб-сервере
```

## Лицензия

MIT License
