# 🚀 aYo Message - Telegram Messaging Platform

Мощная платформа для автоматизации массовой рассылки сообщений в Telegram с поддержкой множественных аккаунтов, кампаний и подписок.

## ✨ Основные возможности

- 👥 **Множественные Telegram аккаунты** - подключайте несколько аккаунтов для рассылки
- 💬 **Управление чатами** - сохраняйте и выбирайте чаты для кампаний
- 📅 **Умные кампании** - настраивайте расписание от 15 минут до 15 дней
- 📎 **Медиа файлы** - прикрепляйте изображения, видео и документы
- ⭐ **Premium эмодзи** - используйте специальные эмодзи (для Premium)
- ✍️ **Форматирование текста** - поддержка Markdown и HTML
- 💳 **Подписки** - Basic и Premium тарифы с автоматической оплатой
- 🎨 **Современный UI** - красивый и отзывчивый интерфейс
- 🔐 **Безопасность** - JWT аутентификация, шифрование данных
- 👨‍💼 **Админ панель** - управление пользователями и подписками

## 📦 Технологии

- **Frontend:** React 19, Astro 5, TailwindCSS 4, shadcn/ui
- **Backend:** Node.js, Astro API Routes
- **Database:** PostgreSQL (Vercel) / D1 (Cloudflare) / SQLite (Railway)
- **Telegram API:** MTProto (telegram), Grammy
- **Authentication:** JWT, bcrypt
- **Deployment:** Vercel / Cloudflare Workers / Railway

## 🚀 Быстрый старт

### Предварительные требования

- Node.js 20+
- npm или yarn
- Аккаунт на одной из платформ:
  - [Vercel](https://vercel.com) (рекомендуется)
  - [Cloudflare](https://cloudflare.com)
  - [Railway](https://railway.app)

### Локальная разработка

```bash
# Клонируйте репозиторий
git clone https://github.com/yourusername/ayo-message.git
cd ayo-message

# Установите зависимости
npm install

# Создайте файл .env
cat > .env << 'EOF'
JWT_SECRET=your-super-secret-jwt-key-change-this
ADMIN_PASSWORD=your-admin-password
TELEGRAM_BOT_TOKEN=your-bot-token
TELEGRAM_API_ID=your-api-id
TELEGRAM_API_HASH=your-api-hash
EOF

# Запустите dev сервер
npm run dev
```

Откройте http://localhost:3000

### Первый вход

**По умолчанию:**
- Логин: `helper001`
- Пароль: `de_Dust2`

⚠️ **Важно:** Смените пароль после первого входа!

## 🌐 Деплой

### Выбор платформы

| Платформа | Простота | Скорость | Цена | Рекомендация |
|-----------|----------|----------|------|--------------|
| **Vercel** ⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | Free - $20/мес | **Лучший выбор для старта** |
| **Cloudflare** | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | Free - $5/мес | Для высокой нагрузки |
| **Railway** | ⭐⭐⭐⭐ | ⭐⭐⭐ | От $5/мес | Для сложного backend |

### Быстрый деплой на Vercel (5 минут) ⭐

```bash
# 1. Установите Vercel CLI
npm install -g vercel

# 2. Войдите в Vercel
vercel login

# 3. Деплой
vercel
```

Подробнее: [VERCEL_БЫСТРЫЙ_СТАРТ.md](./VERCEL_БЫСТРЫЙ_СТАРТ.md)

### Полные инструкции

- 📘 [Деплой на Vercel](./VERCEL_DEPLOY.md) - Подробная инструкция
- 📗 [Деплой на Cloudflare](./CLOUDFLARE_DEPLOY.md) - Для Edge computing
- 📙 [Деплой на Railway](./RAILWAY_DEPLOY.md) - Для full-stack
- 📊 [Сравнение платформ](./ПЛАТФОРМЫ_ДЕПЛОЯ.md) - Помощь в выборе

## 📖 Документация

### Быстрые старты
- [⚡ Vercel быстрый старт](./VERCEL_БЫСТРЫЙ_СТАРТ.md)
- [⚡ Cloudflare быстрый старт](./CLOUDFLARE_QUICK_START.md)
- [⚡ Railway быстрый старт](./RAILWAY_QUICK_START.md)

### Чеклисты
- [✅ Vercel чеклист](./VERCEL_CHECKLIST.md)
- [✅ Cloudflare чеклист](./CLOUDFLARE_CHECKLIST.md)
- [✅ GitHub чеклист](./GITHUB_CHECKLIST.txt)

### Дополнительно
- [📋 Структура проекта](./PROJECT_STRUCTURE.md)
- [🔄 API миграция](./API_MIGRATION_GUIDE.md)
- [📝 Финальный отчет](./ИТОГОВЫЙ_ОТЧЕТ.md)

## 🔧 Конфигурация

### Переменные окружения

```bash
# JWT Secret (сгенерируйте длинную случайную строку)
JWT_SECRET=your-super-secret-jwt-key-change-this

# Пароль администратора
ADMIN_PASSWORD=your-admin-password

# Telegram Bot Token (от @BotFather)
TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz

# Telegram API (от https://my.telegram.org)
TELEGRAM_API_ID=12345678
TELEGRAM_API_HASH=abcdef1234567890abcdef1234567890

# База данных (автоматически на Vercel/Cloudflare)
POSTGRES_URL=postgresql://... # Vercel
DATABASE_URL=... # Railway
```

### Генерация JWT Secret

```bash
# Безопасный способ
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## 💳 Тарифы

### Basic
- 200 чатов
- 3 аккаунта
- 1 сообщение каждые 15 минут
- 100 сообщений в день
- Подпись в сообщениях

**Цена:**
- 1 месяц: $10
- 3 месяца: $25
- 6 месяцев: $45
- 12 месяцев: $80

### Premium ⭐
- Неограниченные чаты
- Неограниченные аккаунты
- 1 сообщение каждые 10 секунд
- Неограниченные сообщения
- Без подписи
- Premium эмодзи

**Цена:**
- 1 месяц: $30
- 3 месяца: $80
- 6 месяцев: $150
- 12 месяцев: $280

## 🛡️ Безопасность

### Рекомендации
- ✅ Используйте сложный `JWT_SECRET` (минимум 32 символа)
- ✅ Смените `ADMIN_PASSWORD` после деплоя
- ✅ Не коммитьте файл `.env` в Git
- ✅ Регулярно обновляйте зависимости
- ✅ Включите 2FA для платформы деплоя
- ✅ Мониторьте логи на подозрительную активность

### Генерация безопасных ключей

```bash
# JWT Secret
openssl rand -base64 64

# или через Node.js
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## 🔍 Мониторинг

### Просмотр логов

**Vercel:**
```bash
vercel logs --follow
```

**Cloudflare:**
```bash
wrangler tail
```

**Railway:**
```bash
railway logs
```

## 🐛 Устранение проблем

### База данных не работает
**Vercel:** Убедитесь, что Postgres подключена в разделе Storage

**Cloudflare:** Проверьте, что D1 база создана: `wrangler d1 list`

**Railway:** Проверьте переменную `DATABASE_URL`

### Ошибки авторизации
Проверьте, что `JWT_SECRET` установлен правильно:
```bash
# Vercel
vercel env ls | grep JWT_SECRET

# Cloudflare
wrangler secret list

# Railway
railway variables
```

### Telegram не подключается
- Проверьте `TELEGRAM_API_ID` и `TELEGRAM_API_HASH` на https://my.telegram.org
- Убедитесь, что номер телефона правильный
- Проверьте код подтверждения

## 📈 Производительность

### Оптимизации
- ✅ Используется Astro для SSR
- ✅ React компоненты изолированы
- ✅ TailwindCSS 4 для минимального CSS
- ✅ Lazy loading для компонентов
- ✅ Оптимизация изображений

### Рекомендуемые настройки
- Включите кэширование на уровне CDN
- Используйте production build для деплоя
- Настройте rate limiting для API

## 🤝 Поддержка

### Проблемы?
1. Проверьте [документацию](./VERCEL_DEPLOY.md)
2. Посмотрите [чеклист](./VERCEL_CHECKLIST.md)
3. Проверьте логи: `vercel logs`
4. Создайте Issue на GitHub

### Нужна помощь с выбором платформы?
Читайте [Сравнение платформ](./ПЛАТФОРМЫ_ДЕПЛОЯ.md)

## 📝 Лицензия

MIT License - свободно используйте для своих проектов

## 🙏 Благодарности

- [Astro](https://astro.build) - за отличный фреймворк
- [Vercel](https://vercel.com) - за простой деплой
- [shadcn/ui](https://ui.shadcn.com) - за красивые компоненты
- [Telegram](https://telegram.org) - за API

---

## 📞 Контакты

- **Telegram:** @helper001
- **Email:** support@ayomessage.com
- **Website:** https://ayomessage.com

---

**Made with ❤️ for Telegram community**

🚀 **Готовы начать?** → [VERCEL_БЫСТРЫЙ_СТАРТ.md](./VERCEL_БЫСТРЫЙ_СТАРТ.md)
