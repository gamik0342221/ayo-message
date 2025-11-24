# 🚀 aYo Message - Telegram Mass Messaging Platform

Современная платформа для автоматической рассылки сообщений в Telegram с мини-приложением и ботом.

## ✨ Основные возможности

### 📱 Веб-платформа
- ✅ Регистрация и авторизация пользователей
- ✅ Управление Telegram аккаунтами через MTProto
- ✅ Авторизация аккаунтов через код в Telegram
- ✅ Импорт диалогов напрямую из Telegram
- ✅ Управление чатами для рассылки
- ✅ Создание кампаний рассылки с гибкими настройками
- ✅ Статистика отправленных сообщений
- ✅ Поддержка медиа-файлов (фото, видео, документы)
- ✅ Форматирование текста (жирный, курсив, код и т.д.)

### 💎 Система подписок

**Basic подписка:**
- 200 чатов
- 3 аккаунта
- Интервал: 1 сообщение каждые 15 минут
- Лимит: 100 сообщений в день
- Подпись к сообщениям

**Premium подписка:**
- ♾️ Неограниченное количество чатов
- ♾️ Неограниченное количество аккаунтов
- ⚡ Интервал: 1 сообщение каждые 10 секунд
- ♾️ Неограниченное количество сообщений
- 🚫 Без подписи

### 💳 Оплата
- Банковские карты (RU/UA)
- CryptoBot (автоматическая оплата)

## 🛠️ Технологии

- **Frontend**: Astro + React + TypeScript + TailwindCSS
- **Backend**: Astro API Routes
- **Database**: SQLite
- **Telegram API**: telegram (MTProto)
- **Deployment**: Cloudflare Workers (Railway ready)

## 📦 Установка

### 1. Клонируйте репозиторий

```bash
git clone <repository-url>
cd ayo-message
```

### 2. Установите зависимости

```bash
npm install
```

### 3. Настройте переменные окружения

Создайте файл `.env`:

```env
# JWT Secret для авторизации
JWT_SECRET=your_super_secret_jwt_key_here_change_this

# Telegram Bot Token (опционально, для будущих функций бота)
TELEGRAM_BOT_TOKEN=your_bot_token_here

# CryptoBot API Token (для автоматических платежей)
CRYPTOBOT_API_TOKEN=your_cryptobot_api_token

# Admin пароль
ADMIN_PASSWORD=your_admin_password

# Запуск campaign worker (для development)
START_WORKER=true
```

### 4. Инициализация базы данных

База данных SQLite создается автоматически при первом запуске в папке `data/database.db`.

## 🚀 Запуск

### Development

```bash
npm run dev
```

Приложение будет доступно по адресу `http://localhost:4321`

### Production Build

```bash
npm run build
npm run preview
```

## 📁 Структура проекта

```
ayo-message/
├── src/
│   ├── components/          # React компоненты
│   │   ├── tabs/           # Вкладки приложения
│   │   ├── ui/             # UI компоненты (shadcn)
│   │   ├── AdminPanel.tsx  # Админ панель
│   │   ├── App.tsx         # Главное приложение
│   │   ├── Dashboard.tsx   # Дашборд пользователя
│   │   └── ...
│   ├── lib/                # Библиотеки и утилиты
│   │   ├── auth.ts         # Авторизация
│   │   ├── db.ts           # База данных
│   │   ├── telegram-service.ts  # Telegram MTProto клиент
│   │   ├── campaign-worker.ts   # Воркер для рассылок
│   │   └── base-url.ts     # Базовый URL
│   ├── pages/              # Страницы Astro
│   │   ├── api/            # API эндпоинты
│   │   │   ├── auth/       # Авторизация
│   │   │   ├── accounts/   # Telegram аккаунты
│   │   │   ├── chats/      # Чаты
│   │   │   ├── campaigns/  # Кампании
│   │   │   ├── payments/   # Платежи
│   │   │   └── admin/      # Админ функции
│   │   └── index.astro     # Главная страница
│   └── middleware.ts       # Middleware (инициализация DB)
├── data/                   # Данные (SQLite DB)
├── public/                 # Статические файлы
└── ...
```

## 🔐 Безопасность

⚠️ **ВАЖНО**: Перед деплоем в production:

1. **Измените JWT_SECRET** в переменных окружения
2. **Измените ADMIN_PASSWORD**
3. **Получите реальные токены** для Telegram Bot и CryptoBot
4. Никогда не коммитьте `.env` файл в репозиторий
5. Используйте HTTPS в production

## 📱 Как использовать

### Для пользователей:

1. **Регистрация/Вход**
   - Создайте аккаунт или войдите

2. **Добавление Telegram аккаунта**
   - Перейдите во вкладку "Аккаунты"
   - Нажмите "Добавить аккаунт"
   - Получите API ID и API Hash на https://my.telegram.org/apps
   - Введите данные и авторизуйте аккаунт через код в Telegram

3. **Импорт чатов**
   - Перейдите во вкладку "Чаты"
   - Нажмите "Импорт из Telegram"
   - Выберите аккаунт и загрузите список диалогов
   - Выберите чаты для рассылки

4. **Создание кампании**
   - Перейдите во вкладку "Кампании"
   - Нажмите "Создать кампанию"
   - Выберите аккаунт и чаты
   - Настройте сообщение и интервал
   - Запустите кампанию

5. **Мониторинг**
   - Просматривайте статистику на вкладке "История сообщений"
   - Проверяйте статус кампаний

### Для администраторов:

1. **Вход в админ панель**
   - Нажмите на иконку профиля
   - Выберите "Админ панель"
   - Введите пароль администратора

2. **Управление пользователями**
   - Просматривайте список пользователей
   - Изменяйте подписки
   - Удаляйте пользователей

3. **Управление платежами**
   - Просматривайте историю транзакций
   - Подтверждайте платежи

## 🔧 API Endpoints

### Авторизация
- `POST /api/auth/register` - Регистрация
- `POST /api/auth/login` - Вход
- `GET /api/auth/me` - Текущий пользователь

### Аккаунты
- `GET /api/accounts` - Список аккаунтов
- `POST /api/accounts` - Добавить аккаунт
- `DELETE /api/accounts/:id` - Удалить аккаунт
- `POST /api/accounts/authorize` - Авторизация через Telegram
- `GET /api/accounts/dialogs` - Получить список диалогов

### Чаты
- `GET /api/chats` - Список чатов
- `POST /api/chats` - Добавить чат
- `DELETE /api/chats/:id` - Удалить чат

### Кампании
- `GET /api/campaigns` - Список кампаний
- `POST /api/campaigns` - Создать кампанию
- `PATCH /api/campaigns/:id` - Изменить статус
- `DELETE /api/campaigns/:id` - Удалить кампанию

### Сообщения
- `GET /api/messages` - История сообщений

### Платежи
- `POST /api/payments/create` - Создать платеж
- `POST /api/payments/webhook` - Webhook от CryptoBot
- `POST /api/payments/manual` - Ручное подтверждение (админ)

### Админ
- `POST /api/admin/login` - Вход админа
- `GET /api/admin/users` - Список пользователей
- `PATCH /api/admin/users/:id/subscription` - Изменить подписку
- `DELETE /api/admin/users/:id` - Удалить пользователя
- `GET /api/admin/payments` - История платежей

## 🌐 Деплой

### Railway

1. Создайте новый проект на Railway
2. Подключите GitHub репозиторий
3. Добавьте переменные окружения
4. Railway автоматически задеплоит приложение

### Cloudflare Workers

Проект уже настроен для Cloudflare Workers:

```bash
npm run build
# Deploy через Cloudflare dashboard или Wrangler CLI
```

## 📝 TODO / Будущие улучшения

- [ ] Mini Telegram App интеграция
- [ ] Telegram Bot команды
- [ ] Продвинутая аналитика
- [ ] Экспорт статистики
- [ ] Шаблоны сообщений
- [ ] A/B тестирование рассылок
- [ ] Webhook для событий
- [ ] Multi-язычность
- [ ] Dark/Light темы

## 🐛 Известные проблемы

- Telegram MTProto требует правильных API credentials
- CryptoBot webhook требует HTTPS URL
- Campaign worker требует постоянного запуска процесса

## 📄 Лицензия

MIT License

## 👥 Контакты

- Telegram: @aYoProject
- Email: support@ayo-message.com

## 🙏 Благодарности

- Telegram Team за MTProto API
- Astro Team
- shadcn/ui
- Всем контрибьюторам

---

**Сделано с ❤️ командой aYo**
