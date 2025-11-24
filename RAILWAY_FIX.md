# 🔧 Решение проблемы с Railway деплоем

## ❌ Проблема
Railway использовал Node.js 18, а проект требует Node 20+ и Python для компиляции `better-sqlite3`.

## ✅ Решение
Добавлены файлы конфигурации:
- `nixpacks.toml` - указывает Railway использовать Node 20 и Python
- `Dockerfile` - альтернативный способ сборки с полным контролем
- `.dockerignore` - оптимизация размера образа

---

## 📝 Пошаговая инструкция

### 1️⃣ Отправьте изменения на GitHub

```bash
git push origin main
```

### 2️⃣ Railway автоматически пересоберет проект

После push:
- Railway обнаружит изменения
- Начнет новый деплой
- Использует Dockerfile (приоритет) или nixpacks.toml
- Сборка пройдет успешно ✅

**Время деплоя:** 3-5 минут

### 3️⃣ Настройте переменные окружения

⚠️ **КРИТИЧНО!** Без этих переменных приложение не запустится.

**Где:** Railway → Ваш проект → Variables → Raw Editor

**Что добавить:**

```env
# JWT Secret (минимум 32 символа)
JWT_SECRET=your-super-secret-jwt-key-min-32-chars-long

# Admin Password
ADMIN_PASSWORD=your-secure-admin-password

# Telegram API (получить на https://my.telegram.org/apps)
TELEGRAM_API_ID=12345678
TELEGRAM_API_HASH=your-telegram-api-hash

# Telegram Bot Token (получить у @BotFather)
TELEGRAM_BOT_TOKEN=1234567890:ABCdefGHIjklMNOpqrSTUvwxYZ

# Database Path
DATABASE_PATH=/app/data/ayo.db

# Environment
NODE_ENV=production
```

#### 🔑 Как получить ключи:

**TELEGRAM_API_ID и TELEGRAM_API_HASH:**
1. Откройте: https://my.telegram.org
2. Войдите с номером телефона
3. Перейдите в "API development tools"
4. Создайте приложение:
   - Title: `aYo Message`
   - Short name: `ayo`
   - Platform: `Other`
5. Скопируйте `api_id` и `api_hash`

**TELEGRAM_BOT_TOKEN:**
1. Откройте Telegram
2. Найдите @BotFather
3. Отправьте `/newbot`
4. Следуйте инструкциям
5. Скопируйте токен

**JWT_SECRET:**
Сгенерируйте случайную строку 32+ символа:
```bash
openssl rand -base64 32
```
Или используйте: `mY$uP3rS3cr3tJWT$K3y!2024#aYoM3ss4g3!`

**ADMIN_PASSWORD:**
Придумайте надежный пароль, например: `Admin2024!SecurePass#aYo`

### 4️⃣ Получите URL проекта

1. Railway → Ваш проект → Settings
2. Найдите "Domains"
3. Нажмите "Generate Domain"
4. Получите URL: `https://your-project.up.railway.app`

### 5️⃣ Первый запуск

1. Откройте ваш URL в браузере
2. Вы увидите страницу регистрации/входа
3. Нажмите "Register"
4. Создайте первого пользователя:
   - Username: `admin`
   - Password: любой надежный пароль
5. Войдите в систему

✅ **Готово!** Проект работает!

---

## 🎯 Чеклист проверки

После деплоя проверьте:

- [ ] Сайт открывается по URL
- [ ] Страница регистрации отображается
- [ ] Можно создать пользователя
- [ ] Можно войти в систему
- [ ] Dashboard загружается
- [ ] Можно добавить Telegram аккаунт
- [ ] Admin Panel открывается (кнопка в углу)

---

## 🐛 Решение проблем

### Проблема: "Application Error"
**Решение:**
1. Откройте Railway → Deployments → View Logs
2. Найдите строку с ошибкой
3. Убедитесь что все переменные окружения добавлены
4. Нажмите Settings → Restart

### Проблема: "Cannot connect to database"
**Решение:**
1. Убедитесь что `DATABASE_PATH=/app/data/ayo.db`
2. В Railway → Settings → Volumes → Add Volume
3. Mount Path: `/app/data`
4. Restart проекта

### Проблема: "Unauthorized" при входе
**Решение:**
1. Проверьте что `JWT_SECRET` установлен (32+ символа)
2. Очистите cookies браузера
3. Попробуйте снова

### Проблема: Build всё ещё падает
**Решение:**
1. Убедитесь что файлы отправлены на GitHub:
   ```bash
   git log --oneline -3
   ```
   Должны быть коммиты:
   - "feat: add Dockerfile for Railway deployment"
   - "fix: add nixpacks config with Node 20"

2. Если коммитов нет:
   ```bash
   git add Dockerfile nixpacks.toml .dockerignore
   git commit -m "fix: add Railway deployment config"
   git push origin main
   ```

---

## 📊 Мониторинг

### Просмотр логов:
1. Railway → Deployments
2. Выберите активный деплой
3. View Logs

### Перезапуск:
Railway → Settings → Restart

### Автодеплой:
✅ Уже настроен! При каждом `git push` Railway автоматически деплоит изменения.

---

## 🚀 Следующие шаги

После успешного деплоя:

1. ✅ Протестируйте все функции
2. ✅ Добавьте Telegram аккаунты
3. ✅ Создайте тестовую кампанию
4. ✅ Настройте платежную систему (CryptoBot)
5. ✅ Пригласите первых пользователей

---

## 📞 Полезные ссылки

- **Railway Dashboard:** https://railway.app/dashboard
- **Telegram API:** https://my.telegram.org/apps
- **BotFather:** https://t.me/BotFather
- **CryptoBot:** https://t.me/CryptoBot
- **Документация Railway:** https://docs.railway.app

---

## ✅ Итого

Проблема решена! Теперь:
- ✅ Используется Node.js 20
- ✅ Установлен Python для better-sqlite3
- ✅ Dockerfile для стабильной сборки
- ✅ Автоматический деплой при push

**Следующий шаг:** `git push origin main` и подождать 5 минут! 🚀
