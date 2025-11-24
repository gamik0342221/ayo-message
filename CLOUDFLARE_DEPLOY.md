# 🌐 Деплой aYo Message на Cloudflare Workers

## 📋 Что было изменено

Проект адаптирован для Cloudflare Workers:
- ✅ Убрана зависимость от `better-sqlite3` (не работает на Workers)
- ✅ Добавлена поддержка **Cloudflare D1** (SQL база данных)
- ✅ Создан адаптер для работы с D1
- ✅ Настроен `wrangler.jsonc`

---

## 🚀 Пошаговая инструкция

### 1️⃣ Установите Wrangler CLI

```bash
npm install -g wrangler
```

Или используйте локальную версию:
```bash
npm install
```

### 2️⃣ Авторизуйтесь в Cloudflare

```bash
npx wrangler login
```

Откроется браузер для авторизации. Войдите в свой аккаунт Cloudflare.

---

## 🗄️ 3️⃣ Создайте D1 базу данных

### Создание базы:

```bash
npx wrangler d1 create ayo-message-db
```

Вы получите ответ вида:
```
✅ Successfully created DB 'ayo-message-db'!

[[d1_databases]]
binding = "DB"
database_name = "ayo-message-db"
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

### Скопируйте `database_id` и обновите `wrangler.jsonc`:

Откройте файл `wrangler.jsonc` и замените:

```json
"d1_databases": [
  {
    "binding": "DB",
    "database_name": "ayo-message-db",
    "database_id": "ВСТАВЬТЕ_СЮДА_ВАШ_DATABASE_ID"
  }
]
```

### Инициализируйте схему базы данных:

Создайте файл `schema.sql`:

```bash
cat > schema.sql << 'EOF'
-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  subscription_type TEXT DEFAULT 'free',
  subscription_expires_at INTEGER,
  created_at INTEGER DEFAULT (strftime('%s', 'now'))
);

-- Telegram accounts table
CREATE TABLE IF NOT EXISTS telegram_accounts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  phone TEXT NOT NULL,
  session TEXT,
  api_id TEXT,
  api_hash TEXT,
  is_active INTEGER DEFAULT 1,
  created_at INTEGER DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Chats table
CREATE TABLE IF NOT EXISTS chats (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  account_id INTEGER NOT NULL,
  chat_id TEXT NOT NULL,
  chat_name TEXT NOT NULL,
  chat_type TEXT,
  created_at INTEGER DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (account_id) REFERENCES telegram_accounts(id) ON DELETE CASCADE
);

-- Campaigns table
CREATE TABLE IF NOT EXISTS campaigns (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  message TEXT NOT NULL,
  media_url TEXT,
  interval_minutes INTEGER DEFAULT 15,
  status TEXT DEFAULT 'active',
  last_sent_at INTEGER,
  created_at INTEGER DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Campaign chats (many-to-many)
CREATE TABLE IF NOT EXISTS campaign_chats (
  campaign_id INTEGER NOT NULL,
  chat_id INTEGER NOT NULL,
  PRIMARY KEY (campaign_id, chat_id),
  FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
  FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE
);

-- Messages log
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  campaign_id INTEGER NOT NULL,
  chat_id INTEGER NOT NULL,
  message TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  sent_at INTEGER DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
  FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE
);

-- Payment transactions
CREATE TABLE IF NOT EXISTS payment_transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  amount REAL NOT NULL,
  currency TEXT DEFAULT 'USD',
  status TEXT DEFAULT 'pending',
  subscription_type TEXT,
  subscription_duration INTEGER,
  payment_method TEXT,
  transaction_id TEXT,
  created_at INTEGER DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_telegram_accounts_user_id ON telegram_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_chats_user_id ON chats(user_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_user_id ON campaigns(user_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON campaigns(status);
CREATE INDEX IF NOT EXISTS idx_messages_campaign_id ON messages(campaign_id);
CREATE INDEX IF NOT EXISTS idx_payment_transactions_user_id ON payment_transactions(user_id);
EOF
```

Примените схему:

```bash
npx wrangler d1 execute ayo-message-db --file=./schema.sql
```

---

## 🔑 4️⃣ Настройте секреты (переменные окружения)

Cloudflare использует **secrets** для хранения чувствительных данных.

### Установите каждый секрет:

```bash
# JWT Secret
npx wrangler secret put JWT_SECRET
# Введите: ваш-супер-секретный-ключ-минимум-32-символа

# Admin Password
npx wrangler secret put ADMIN_PASSWORD
# Введите: ваш-надежный-пароль-админки

# Telegram API ID
npx wrangler secret put TELEGRAM_API_ID
# Введите: 12345678

# Telegram API Hash
npx wrangler secret put TELEGRAM_API_HASH
# Введите: ваш-api-hash-от-телеграм

# Telegram Bot Token
npx wrangler secret put TELEGRAM_BOT_TOKEN
# Введите: 1234567890:ABCdefGHIjklMNOpqrSTUvwxYZ

# CryptoBot Token (опционально)
npx wrangler secret put CRYPTOBOT_TOKEN
# Введите: ваш-cryptobot-токен
```

### 🔑 Где получить ключи:

**TELEGRAM_API_ID и TELEGRAM_API_HASH:**
1. Откройте: https://my.telegram.org
2. Войдите с номером телефона
3. Перейдите в "API development tools"
4. Создайте приложение
5. Скопируйте `api_id` и `api_hash`

**TELEGRAM_BOT_TOKEN:**
1. Откройте Telegram
2. Найдите @BotFather
3. Отправьте `/newbot`
4. Следуйте инструкциям
5. Скопируйте токен

**JWT_SECRET:**
```bash
openssl rand -base64 32
```
Или используйте: `mY$uP3rS3cr3tJWT$K3y!2024#aYoM3ss4g3!`

**ADMIN_PASSWORD:**
Придумайте надежный пароль, например: `Admin2024!SecurePass#aYo`

---

## 🏗️ 5️⃣ Соберите и задеплойте проект

### Сборка:

```bash
npm run build
```

### Деплой:

```bash
npx wrangler deploy
```

Вы получите URL вида:
```
✨ Deployed to https://ayo-message.your-subdomain.workers.dev
```

---

## ✅ 6️⃣ Проверьте работу

1. Откройте URL вашего проекта
2. Вы должны увидеть страницу входа/регистрации
3. Создайте первого пользователя
4. Войдите в систему

---

## 🎯 7️⃣ Настройка Custom Domain (опционально)

### Если у вас есть домен на Cloudflare:

1. Откройте Cloudflare Dashboard
2. Перейдите в Workers & Pages → ayo-message
3. Settings → Triggers → Custom Domains
4. Нажмите "Add Custom Domain"
5. Введите ваш домен: `app.yourdomain.com`
6. Нажмите "Add Domain"

✅ Готово! Проект доступен по вашему домену.

---

## 🔄 8️⃣ Обновление проекта

При внесении изменений:

```bash
# 1. Соберите проект
npm run build

# 2. Задеплойте
npx wrangler deploy
```

Cloudflare автоматически обновит ваш Worker.

---

## 📊 9️⃣ Мониторинг и логи

### Просмотр логов в реальном времени:

```bash
npx wrangler tail
```

### Просмотр логов в Dashboard:

1. Cloudflare Dashboard
2. Workers & Pages → ayo-message
3. Logs → Real-time Logs

---

## 🗄️ Управление D1 базой данных

### Выполнить SQL запрос:

```bash
npx wrangler d1 execute ayo-message-db --command="SELECT * FROM users"
```

### Экспорт данных:

```bash
npx wrangler d1 export ayo-message-db --output=backup.sql
```

### Импорт данных:

```bash
npx wrangler d1 execute ayo-message-db --file=backup.sql
```

---

## 🐛 Решение проблем

### Проблема 1: "Database binding not found"
**Решение:**
1. Убедитесь что `database_id` в `wrangler.jsonc` правильный
2. Пересоберите проект: `npm run build`
3. Задеплойте заново: `npx wrangler deploy`

### Проблема 2: "Unauthorized"
**Решение:**
1. Проверьте что все секреты установлены:
   ```bash
   npx wrangler secret list
   ```
2. Если секрета нет - установите его снова

### Проблема 3: "Table does not exist"
**Решение:**
1. Примените схему базы данных:
   ```bash
   npx wrangler d1 execute ayo-message-db --file=./schema.sql
   ```

### Проблема 4: Build errors
**Решение:**
1. Очистите кеш:
   ```bash
   rm -rf node_modules dist .astro
   npm install
   npm run build
   ```

---

## 💰 Стоимость Cloudflare Workers

Cloudflare Workers имеет **бесплатный тариф**:

### Free Plan:
- ✅ 100,000 запросов в день
- ✅ 10 мс CPU времени на запрос
- ✅ D1: 5 GB хранилища
- ✅ D1: 5 миллионов строк чтения в день

### Paid Plan ($5/месяц):
- ✅ 10 миллионов запросов в месяц (потом $0.50 за миллион)
- ✅ 50 мс CPU времени
- ✅ D1: безлимитное хранилище

Для большинства проектов **бесплатного тарифа достаточно**.

---

## 📋 Чеклист деплоя

- [ ] Установлен Wrangler CLI
- [ ] Авторизация в Cloudflare выполнена
- [ ] Создана D1 база данных
- [ ] `database_id` добавлен в `wrangler.jsonc`
- [ ] Схема базы данных применена
- [ ] Все секреты установлены (6 штук)
- [ ] Проект собран (`npm run build`)
- [ ] Проект задеплоен (`npx wrangler deploy`)
- [ ] URL открывается и работает
- [ ] Можно зарегистрироваться
- [ ] Можно войти в систему

---

## 🎉 Готово!

Ваш проект **aYo Message** теперь работает на Cloudflare Workers!

### Преимущества Cloudflare:
- 🚀 Быстрый CDN по всему миру
- 💰 Бесплатный тариф (100k запросов/день)
- 🔒 Встроенная DDoS защита
- 📊 Встроенная аналитика
- 🌐 Автоматический HTTPS
- 🔄 Мгновенные обновления

### Следующие шаги:
1. ✅ Протестируйте все функции
2. ✅ Настройте custom domain
3. ✅ Добавьте первых пользователей
4. ✅ Мониторьте логи

---

## 📞 Полезные ссылки

- **Cloudflare Dashboard**: https://dash.cloudflare.com
- **Wrangler Docs**: https://developers.cloudflare.com/workers/wrangler/
- **D1 Docs**: https://developers.cloudflare.com/d1/
- **Workers Docs**: https://developers.cloudflare.com/workers/

**🚀 Успешного деплоя!**
