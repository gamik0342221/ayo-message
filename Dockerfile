# Dockerfile для Railway deployment
FROM node:20-slim

# Установка необходимых зависимостей для better-sqlite3
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# Создание директории приложения
WORKDIR /app

# Копирование package файлов
COPY package*.json ./

# Установка зависимостей
RUN npm ci --production=false

# Копирование остальных файлов
COPY . .

# Сборка проекта
RUN npm run build

# Создание директории для базы данных
RUN mkdir -p /app/data

# Открытие порта
EXPOSE 4321

# Запуск приложения
CMD ["npm", "run", "preview"]
