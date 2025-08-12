# Многоэтапная сборка для оптимизации размера образа
FROM node:18-alpine AS base

# Устанавливаем рабочую директорию
WORKDIR /app

# Копируем файлы package.json для установки зависимостей
COPY package*.json ./
COPY server/package*.json ./server/
COPY client/package*.json ./client/

# Этап установки зависимостей
FROM base AS deps
RUN npm install --omit=dev && npm cache clean --force
RUN cd server && npm install --omit=dev && npm cache clean --force
RUN cd client && npm install --omit=dev && npm cache clean --force

# Этап сборки клиента
FROM base AS client-builder
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/server/node_modules ./server/node_modules
COPY --from=deps /app/client/node_modules ./client/node_modules

COPY . .

# Собираем клиент
RUN cd client && npm run build

# Финальный этап
FROM node:18-alpine AS runner

# Устанавливаем рабочую директорию
WORKDIR /app

# Создаем пользователя для безопасности
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Копируем зависимости
COPY --from=deps --chown=nextjs:nodejs /app/node_modules ./node_modules
COPY --from=deps --chown=nextjs:nodejs /app/server/node_modules ./server/node_modules

# Копируем исходный код сервера
COPY --chown=nextjs:nodejs server ./server

# Копируем собранный клиент
COPY --from=client-builder --chown=nextjs:nodejs /app/client/build ./client/build

# Копируем package.json
COPY --chown=nextjs:nodejs package*.json ./

# Переключаемся на пользователя nextjs
USER nextjs

# Открываем порт
EXPOSE 5000

# Устанавливаем переменные окружения
ENV NODE_ENV=production
ENV PORT=5000

# Запускаем приложение
CMD ["npm", "start"]
