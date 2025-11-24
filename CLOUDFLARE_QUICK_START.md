# ⚡ Cloudflare Workers - Быстрый старт за 5 минут

## 🚀 Команды для копипасты

```bash
# 1. Установка и авторизация
npm install -g wrangler
npx wrangler login

# 2. Создание базы данных
npx wrangler d1 create ayo-message-db

# ВАЖНО: Скопируйте database_id из вывода и вставьте в wrangler.jsonc!

# 3. Применение схемы
npx wrangler d1 execute ayo-message-db --file=./schema.sql

# 4. Установка секретов (будет запрос для каждого)
npx wrangler secret put JWT_SECRET
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put TELEGRAM_API_ID
npx wrangler secret put TELEGRAM_API_HASH
npx wrangler secret put TELEGRAM_BOT_TOKEN

# 5. Деплой
npm run deploy
```

---

## 🔑 Где взять ключи?

### Telegram API:
👉 https://my.telegram.org → API development tools

### Bot Token:
👉 Telegram → @BotFather → `/newbot`

### JWT Secret:
```bash
openssl rand -base64 32
```
Или используйте: `mY$uP3rS3cr3tJWT$K3y!2024#aYoM3ss4g3!`

---

## ✅ Проверка

```bash
# Открыть URL из вывода команды deploy
# Зарегистрироваться
# Войти в систему
```

---

## 📚 Полная документация

- Русский: `ДЕПЛОЙ_CLOUDFLARE.md`
- English: `CLOUDFLARE_DEPLOY.md`
- Чеклист: `CLOUDFLARE_CHECKLIST.md`

**🎉 Готово! Ваш проект на Cloudflare!**
