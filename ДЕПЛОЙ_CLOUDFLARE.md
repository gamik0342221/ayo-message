# 🚀 Быстрый деплой на Cloudflare Workers

## ⚡ За 5 минут

### 1. Установите Wrangler
```bash
npm install -g wrangler
npx wrangler login
```

### 2. Создайте базу данных D1
```bash
npx wrangler d1 create ayo-message-db
```

📋 **Скопируйте `database_id` из ответа и вставьте в `wrangler.jsonc`**

### 3. Инициализируйте схему базы
```bash
npx wrangler d1 execute ayo-message-db --file=./schema.sql
```

### 4. Установите секреты
```bash
# JWT Secret (придумайте надежный ключ)
npx wrangler secret put JWT_SECRET

# Admin Password (придумайте пароль)
npx wrangler secret put ADMIN_PASSWORD

# Telegram API (получите на my.telegram.org)
npx wrangler secret put TELEGRAM_API_ID
npx wrangler secret put TELEGRAM_API_HASH

# Bot Token (получите у @BotFather)
npx wrangler secret put TELEGRAM_BOT_TOKEN

# CryptoBot Token (опционально)
npx wrangler secret put CRYPTOBOT_TOKEN
```

### 5. Соберите и задеплойте
```bash
npm run build
npx wrangler deploy
```

## ✅ Готово!

Ваш проект теперь на Cloudflare Workers! 🎉

---

## 📚 Где получить ключи?

### Telegram API (TELEGRAM_API_ID и TELEGRAM_API_HASH):
1. Откройте: https://my.telegram.org
2. Войдите с номером телефона
3. Перейдите в "API development tools"
4. Создайте приложение
5. Скопируйте `api_id` и `api_hash`

### Bot Token (TELEGRAM_BOT_TOKEN):
1. Откройте Telegram
2. Найдите @BotFather
3. Отправьте `/newbot`
4. Следуйте инструкциям
5. Скопируйте токен

### JWT Secret:
Сгенерируйте случайную строку:
```bash
openssl rand -base64 32
```
Или используйте: `mY$uP3rS3cr3tJWT$K3y!2024#aYoM3ss4g3!`

### Admin Password:
Придумайте надежный пароль, например: `Admin2024!SecurePass#aYo`

---

## 🔄 Обновление

```bash
npm run build
npx wrangler deploy
```

---

## 📊 Логи

Посмотреть логи в реальном времени:
```bash
npx wrangler tail
```

---

## 🌐 Custom Domain

1. Cloudflare Dashboard → Workers & Pages → ayo-message
2. Settings → Triggers → Custom Domains
3. Add Domain → `app.yourdomain.com`

---

## 💰 Бесплатный тариф

✅ 100,000 запросов в день  
✅ 5 GB D1 хранилища  
✅ 5 млн строк чтения в день  

**Достаточно для большинства проектов!**

---

## 🐛 Проблемы?

### Ошибка "Database binding not found"
```bash
# Проверьте database_id в wrangler.jsonc
npm run build
npx wrangler deploy
```

### Ошибка "Unauthorized"
```bash
# Проверьте секреты
npx wrangler secret list

# Установите недостающие
npx wrangler secret put JWT_SECRET
```

### Ошибка "Table does not exist"
```bash
# Примените схему снова
npx wrangler d1 execute ayo-message-db --file=./schema.sql
```

---

## 📋 Полная инструкция

Читайте: `CLOUDFLARE_DEPLOY.md` (на русском с подробностями)

---

**🚀 Успешного деплоя!**
