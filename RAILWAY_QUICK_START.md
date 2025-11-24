# 🚂 Railway - Быстрый деплой за 5 минут

## ⚡ Команды для копипасты

```bash
# 1. Установка Railway CLI
npm install -g @railway/cli

# 2. Авторизация
railway login

# 3. Инициализация проекта
railway init

# 4. Установка переменных окружения
railway variables set JWT_SECRET="mY\$uP3rS3cr3tJWT\$K3y!2024#aYoM3ss4g3!"
railway variables set ADMIN_PASSWORD="Admin2024!SecurePass#aYo"
railway variables set TELEGRAM_API_ID="YOUR_API_ID"
railway variables set TELEGRAM_API_HASH="YOUR_API_HASH"
railway variables set TELEGRAM_BOT_TOKEN="YOUR_BOT_TOKEN"
railway variables set PORT="3000"

# 5. Деплой
railway up
```

---

## 🌐 Альтернатива: Деплой через GitHub

### Шаг 1: Загрузите код на GitHub

```bash
# Инициализируйте git (если ещё не сделали)
git init
git add .
git commit -m "Initial commit"

# Создайте репозиторий на GitHub и подключите его
git remote add origin https://github.com/your-username/ayo-message.git
git push -u origin main
```

### Шаг 2: Подключите к Railway

1. Откройте https://railway.app
2. Нажмите "New Project"
3. Выберите "Deploy from GitHub repo"
4. Выберите ваш репозиторий `ayo-message`
5. Railway автоматически определит настройки и начнёт деплой

### Шаг 3: Установите переменные окружения

1. Откройте ваш проект в Railway
2. Перейдите в Variables
3. Добавьте переменные:
   - `JWT_SECRET` = `mY$uP3rS3cr3tJWT$K3y!2024#aYoM3ss4g3!`
   - `ADMIN_PASSWORD` = `Admin2024!SecurePass#aYo`
   - `TELEGRAM_API_ID` = ваш API ID
   - `TELEGRAM_API_HASH` = ваш API Hash
   - `TELEGRAM_BOT_TOKEN` = ваш Bot Token
   - `PORT` = `3000`

4. Railway автоматически передеплоит проект

---

## 🔑 Где взять ключи?

### Telegram API (API_ID и API_HASH):
1. Откройте: https://my.telegram.org
2. Войдите с номером телефона
3. Перейдите в "API development tools"
4. Создайте приложение
5. Скопируйте `api_id` и `api_hash`

### Bot Token:
1. Откройте Telegram
2. Найдите @BotFather
3. Отправьте `/newbot`
4. Следуйте инструкциям
5. Скопируйте токен

### JWT Secret:
```bash
openssl rand -base64 32
```
Или используйте: `mY$uP3rS3cr3tJWT$K3y!2024#aYoM3ss4g3!`

---

## ✅ Проверка

После деплоя:

1. Откройте URL вашего проекта (Railway покажет его)
2. Зарегистрируйтесь
3. Войдите в систему
4. Проверьте работу Dashboard

---

## 💰 Стоимость Railway

### Hobby Plan (бесплатно):
- ✅ $5 кредитов в месяц (бесплатно)
- ✅ 500 часов работы в месяц
- ✅ Подходит для небольших проектов

### Developer Plan ($5/месяц):
- ✅ $5 в месяц включены
- ✅ Дополнительное использование оплачивается
- ✅ Подходит для production

---

## 🐛 Решение проблем

### "Build failed"
```bash
# Убедитесь что установлен Node.js 20
# Railway должен автоматически определить nixpacks.toml
```

### "Database error"
```bash
# Убедитесь что папка data/ существует
# Railway автоматически создаст SQLite базу
```

### "Port already in use"
```bash
# Убедитесь что переменная PORT установлена в 3000
railway variables set PORT="3000"
```

---

## 📚 Полная документация

- Подробная инструкция: `RAILWAY_DEPLOY.md`
- Решение проблем: `RAILWAY_FIX.md`

**🚀 Успешного деплоя на Railway!**
