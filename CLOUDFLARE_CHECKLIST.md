# ✅ Чеклист деплоя на Cloudflare Workers

## 📋 Подготовка проекта

- [ ] Проект скачан или склонирован из GitHub
- [ ] Установлен Node.js 18+ (`node -v`)
- [ ] Установлены зависимости (`npm install`)

---

## 🔧 Установка и настройка Wrangler

- [ ] Wrangler CLI установлен (`npm install -g wrangler`)
- [ ] Выполнена авторизация в Cloudflare (`npx wrangler login`)
- [ ] Аккаунт Cloudflare подтвержден

---

## 🗄️ Настройка D1 Database

- [ ] Создана D1 база данных:
  ```bash
  npx wrangler d1 create ayo-message-db
  ```
  
- [ ] Скопирован `database_id` из вывода команды

- [ ] Файл `wrangler.jsonc` обновлен:
  ```json
  "d1_databases": [
    {
      "binding": "DB",
      "database_name": "ayo-message-db",
      "database_id": "ВАШ_DATABASE_ID_ЗДЕСЬ"
    }
  ]
  ```

- [ ] Схема базы данных применена:
  ```bash
  npx wrangler d1 execute ayo-message-db --file=./schema.sql
  ```

- [ ] Проверено что таблицы созданы:
  ```bash
  npx wrangler d1 execute ayo-message-db --command="SELECT name FROM sqlite_master WHERE type='table'"
  ```

---

## 🔑 Настройка секретов

### Обязательные секреты:

- [ ] **JWT_SECRET** установлен:
  ```bash
  npx wrangler secret put JWT_SECRET
  # Введите: ваш-супер-секретный-ключ-минимум-32-символа
  ```

- [ ] **ADMIN_PASSWORD** установлен:
  ```bash
  npx wrangler secret put ADMIN_PASSWORD
  # Введите: ваш-надежный-пароль-админки
  ```

- [ ] **TELEGRAM_API_ID** установлен:
  ```bash
  npx wrangler secret put TELEGRAM_API_ID
  # Введите: 12345678 (получите на my.telegram.org)
  ```

- [ ] **TELEGRAM_API_HASH** установлен:
  ```bash
  npx wrangler secret put TELEGRAM_API_HASH
  # Введите: ваш-api-hash-от-телеграм
  ```

- [ ] **TELEGRAM_BOT_TOKEN** установлен:
  ```bash
  npx wrangler secret put TELEGRAM_BOT_TOKEN
  # Введите: 1234567890:ABCdefGHIjklMNOpqrSTUvwxYZ (от @BotFather)
  ```

### Опциональные секреты:

- [ ] **CRYPTOBOT_TOKEN** установлен (если используете):
  ```bash
  npx wrangler secret put CRYPTOBOT_TOKEN
  # Введите: ваш-cryptobot-токен
  ```

### Проверка секретов:

- [ ] Все секреты установлены:
  ```bash
  npx wrangler secret list
  ```
  
  Должны быть видны:
  - JWT_SECRET
  - ADMIN_PASSWORD
  - TELEGRAM_API_ID
  - TELEGRAM_API_HASH
  - TELEGRAM_BOT_TOKEN
  - CRYPTOBOT_TOKEN (опционально)

---

## 🏗️ Сборка проекта

- [ ] Проект собирается без ошибок:
  ```bash
  npm run build
  ```

- [ ] Папка `dist/` создана

- [ ] Файл `dist/_worker.js/index.js` существует

---

## 🚀 Деплой

- [ ] Первый деплой выполнен:
  ```bash
  npx wrangler deploy
  ```

- [ ] URL приложения получен (например: `https://ayo-message.your-subdomain.workers.dev`)

- [ ] URL открывается в браузере

---

## ✅ Тестирование

- [ ] Главная страница загружается
- [ ] Форма регистрации отображается
- [ ] Можно зарегистрировать нового пользователя
- [ ] Можно войти в систему
- [ ] Dashboard загружается после входа
- [ ] Вкладки переключаются (Accounts, Chats, Campaigns, Subscription)

### Тест регистрации:

- [ ] Открыть приложение
- [ ] Нажать "Register"
- [ ] Ввести логин: `testuser`
- [ ] Ввести пароль: `testpass123`
- [ ] Нажать "Register"
- [ ] Успешный вход в систему

### Тест входа:

- [ ] Открыть приложение
- [ ] Ввести логин: `testuser`
- [ ] Ввести пароль: `testpass123`
- [ ] Нажать "Login"
- [ ] Успешный вход в dashboard

### Тест Admin Panel:

- [ ] Добавить `/admin` в конец URL
- [ ] Ввести пароль из `ADMIN_PASSWORD`
- [ ] Админ-панель открылась
- [ ] Видны статистика и пользователи

---

## 🔧 Настройка Custom Domain (Опционально)

- [ ] Домен добавлен на Cloudflare
- [ ] DNS настроен
- [ ] Открыт Cloudflare Dashboard → Workers & Pages
- [ ] Выбран проект `ayo-message`
- [ ] Settings → Triggers → Custom Domains
- [ ] Нажато "Add Custom Domain"
- [ ] Введен домен: `app.yourdomain.com`
- [ ] Домен добавлен
- [ ] SSL сертификат выпущен (подождите 1-2 минуты)
- [ ] Приложение доступно по custom domain

---

## 📊 Мониторинг

- [ ] Логи работают:
  ```bash
  npx wrangler tail
  ```

- [ ] Dashboard Cloudflare открывается
- [ ] Метрики видны (Requests, CPU Time, Errors)

---

## 🐛 Решение проблем

### Проблема: "Database binding not found"

- [ ] Проверен `database_id` в `wrangler.jsonc`
- [ ] Пересобран проект: `npm run build`
- [ ] Переделан деплой: `npx wrangler deploy`

### Проблема: "Unauthorized" или "JWT Secret missing"

- [ ] Проверены секреты: `npx wrangler secret list`
- [ ] Недостающие секреты установлены заново
- [ ] Переделан деплой: `npx wrangler deploy`

### Проблема: "Table does not exist"

- [ ] Схема применена заново:
  ```bash
  npx wrangler d1 execute ayo-message-db --file=./schema.sql
  ```

### Проблема: Build errors

- [ ] Очищен кеш:
  ```bash
  rm -rf node_modules dist .astro
  npm install
  npm run build
  ```

---

## 📝 Финальная проверка

- [ ] ✅ Проект задеплоен на Cloudflare Workers
- [ ] ✅ URL работает и доступен
- [ ] ✅ Можно зарегистрироваться
- [ ] ✅ Можно войти в систему
- [ ] ✅ Dashboard работает
- [ ] ✅ Админ-панель доступна
- [ ] ✅ Логи работают
- [ ] ✅ Все функции протестированы

---

## 🎉 Поздравляем!

Ваш проект **aYo Message** успешно задеплоен на Cloudflare Workers!

### Что дальше?

1. ✅ Поделитесь ссылкой с пользователями
2. ✅ Настройте custom domain (если нужно)
3. ✅ Добавьте первых пользователей
4. ✅ Мониторьте логи и метрики
5. ✅ Получайте фидбек и улучшайте проект

---

## 📞 Полезные ссылки

- **Cloudflare Dashboard**: https://dash.cloudflare.com
- **Wrangler Docs**: https://developers.cloudflare.com/workers/wrangler/
- **D1 Docs**: https://developers.cloudflare.com/d1/
- **Workers Docs**: https://developers.cloudflare.com/workers/

---

**🚀 Успешного деплоя!**
