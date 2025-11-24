
╔═══════════════════════════════════════════════════════════════════╗
║                                                                   ║
║           🚀 НАЧНИТЕ ЗДЕСЬ - ДЕПЛОЙ НА CLOUDFLARE                ║
║                                                                   ║
╚═══════════════════════════════════════════════════════════════════╝

Добро пожаловать в проект aYo Message!
Этот проект адаптирован для Cloudflare Workers с D1 базой данных.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📚 ВЫБЕРИТЕ ИНСТРУКЦИЮ:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. ⚡ Быстрый старт (5 минут)
   → Читайте: CLOUDFLARE_QUICK_START.md

2. 📖 Полная инструкция на русском
   → Читайте: ДЕПЛОЙ_CLOUDFLARE.md

3. 📘 Full guide in English
   → Read: CLOUDFLARE_DEPLOY.md

4. ✅ Чеклист для проверки
   → Читайте: CLOUDFLARE_CHECKLIST.md

5. 🔄 Миграция с Railway
   → Читайте: MIGRATION_NOTES.md

6. 🔧 Миграция API endpoints
   → Читайте: API_MIGRATION_GUIDE.md

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚡ БЫСТРЫЙ СТАРТ (скопируйте команды):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# 1. Установка и авторизация
npm install -g wrangler
npx wrangler login

# 2. Создание базы данных
npx wrangler d1 create ayo-message-db

# ⚠️ ВАЖНО: Скопируйте database_id и вставьте в wrangler.jsonc

# 3. Применение схемы
npx wrangler d1 execute ayo-message-db --file=./schema.sql

# 4. Установка секретов
npx wrangler secret put JWT_SECRET
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put TELEGRAM_API_ID
npx wrangler secret put TELEGRAM_API_HASH
npx wrangler secret put TELEGRAM_BOT_TOKEN

# 5. Деплой
npm run deploy

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🔑 ГДЕ ВЗЯТЬ КЛЮЧИ:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Telegram API:
  👉 https://my.telegram.org → API development tools
  Скопируйте: api_id и api_hash

Bot Token:
  👉 Telegram → @BotFather → /newbot
  Скопируйте: токен бота

JWT Secret:
  👉 Выполните: openssl rand -base64 32
  Или используйте: mY$uP3rS3cr3tJWT$K3y!2024#aYoM3ss4g3!

Admin Password:
  👉 Придумайте надежный пароль
  Например: Admin2024!SecurePass#aYo

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

💰 СТОИМОСТЬ CLOUDFLARE WORKERS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Free Plan (Рекомендуется):
  ✅ 100,000 запросов в день
  ✅ 5 GB D1 хранилища
  ✅ Глобальный CDN
  ✅ Автоматический HTTPS
  ✅ DDoS защита
  💰 Стоимость: БЕСПЛАТНО

Paid Plan ($5/месяц):
  ✅ 10 млн запросов в месяц
  ✅ Безлимитное D1 хранилище
  ✅ Приоритетная поддержка

Для большинства проектов БЕСПЛАТНОГО тарифа достаточно!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ ЧТО УЖЕ ГОТОВО:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ D1 адаптер создан (src/lib/db-d1.ts)
✅ Схема базы данных готова (schema.sql)
✅ Конфигурация Cloudflare настроена (wrangler.jsonc)
✅ Типы для Workers добавлены (worker-configuration.d.ts)
✅ Документация написана (7 файлов)
✅ package.json обновлен (удален better-sqlite3)
✅ .gitignore настроен

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📞 ПОЛЕЗНЫЕ КОМАНДЫ:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# Логи в реальном времени
npx wrangler tail

# Список секретов
npx wrangler secret list

# Запрос к D1
npx wrangler d1 execute ayo-message-db --command="SELECT * FROM users"

# Экспорт базы
npx wrangler d1 export ayo-message-db --output=backup.sql

# Обновление проекта
npm run deploy

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🐛 РЕШЕНИЕ ПРОБЛЕМ:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. "Database binding not found"
   → Проверьте database_id в wrangler.jsonc
   → npm run build && npx wrangler deploy

2. "Unauthorized"
   → npx wrangler secret list
   → Установите недостающие секреты

3. "Table does not exist"
   → npx wrangler d1 execute ayo-message-db --file=./schema.sql

4. Build errors
   → rm -rf node_modules dist .astro
   → npm install && npm run build

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📚 ВСЯ ДОКУМЕНТАЦИЯ:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. START_CLOUDFLARE.md ← ВЫ ЗДЕСЬ
2. CLOUDFLARE_QUICK_START.md
3. ДЕПЛОЙ_CLOUDFLARE.md
4. CLOUDFLARE_DEPLOY.md
5. CLOUDFLARE_CHECKLIST.md
6. CLOUDFLARE_SUMMARY.md
7. MIGRATION_NOTES.md
8. API_MIGRATION_GUIDE.md
9. README.md

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🎉 ГОТОВО! НАЧНИТЕ С CLOUDFLARE_QUICK_START.MD

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

