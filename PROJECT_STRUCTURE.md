# 📁 Структура проекта aYo Message

## Общий обзор

```
ayo-message/
├── src/                          # Исходный код
│   ├── components/               # React компоненты
│   │   ├── tabs/                # Компоненты вкладок
│   │   │   ├── AccountsTab.tsx  # Управление аккаунтами
│   │   │   ├── ChatsTab.tsx     # Управление чатами
│   │   │   ├── CampaignsTab.tsx # Управление рассылками
│   │   │   └── SubscriptionTab.tsx # Подписки и оплата
│   │   ├── ui/                  # ShadCN UI компоненты
│   │   ├── AdminPanel.tsx       # Админ панель
│   │   ├── App.tsx              # Главный компонент
│   │   ├── AuthScreen.tsx       # Экран авторизации
│   │   └── Dashboard.tsx        # Главная панель
│   ├── layouts/                 # Astro layouts
│   │   └── main.astro           # Основной layout
│   ├── lib/                     # Библиотеки и утилиты
│   │   ├── auth.ts              # Аутентификация (JWT, bcrypt)
│   │   ├── base-url.ts          # Базовый URL для API
│   │   ├── db.ts                # База данных (SQLite)
│   │   ├── telegram-service.ts  # Telegram API сервис
│   │   └── utils.ts             # Утилиты
│   ├── pages/                   # Страницы и API routes
│   │   ├── api/                 # API endpoints
│   │   │   ├── accounts/        # API для аккаунтов
│   │   │   ├── admin/           # API для админа
│   │   │   ├── auth/            # API для аутентификации
│   │   │   ├── campaigns/       # API для кампаний
│   │   │   ├── chats/           # API для чатов
│   │   │   ├── payment/         # API для платежей
│   │   │   └── stats.ts         # API для статистики
│   │   └── index.astro          # Главная страница
│   ├── styles/                  # Стили
│   │   └── global.css           # Глобальные стили
│   └── middleware.ts            # Middleware (инициализация DB)
├── data/                        # База данных
│   ├── .gitkeep                 # Сохраняет папку в git
│   └── ayo.db                   # SQLite база (создается автоматически)
├── generated/                   # Сгенерированные Webflow файлы
├── .env                         # Переменные окружения (НЕ коммитить!)
├── astro.config.mjs             # Конфигурация Astro
├── package.json                 # Зависимости проекта
├── Procfile                     # Для Railway деплоя
├── railway.json                 # Конфигурация Railway
├── ЧИТАЙ_ТУТ.md                 # Полная документация (RU)
├── QUICK_START.md               # Быстрый старт
├── CHECKLIST.md                 # Чек-лист перед запуском
└── PROJECT_STRUCTURE.md         # Этот файл
```

## 🗄️ База данных (SQLite)

**Файл:** `data/ayo.db`

### Таблицы:

1. **users** - Пользователи
   - id, username, password, isAdmin
   - subscriptionType, subscriptionExpiry
   - createdAt

2. **telegram_accounts** - Telegram аккаунты
   - id, userId, phone, apiId, apiHash
   - sessionString, name, createdAt

3. **chats** - Чаты для рассылки
   - id, userId, chatId, chatName
   - chatType, createdAt

4. **campaigns** - Кампании рассылки
   - id, userId, accountId, message
   - mediaUrl, mediaType, interval
   - startTime, endTime, status
   - sentCount, targetChats, createdAt

5. **messages** - Отправленные сообщения
   - id, campaignId, chatId, messageId
   - status, error, sentAt, createdAt

6. **payment_transactions** - Транзакции
   - id, userId, amount, currency
   - subscriptionType, subscriptionDays
   - paymentMethod, status, invoiceId
   - createdAt

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Регистрация
- `POST /api/auth/login` - Вход
- `GET /api/auth/me` - Текущий пользователь

### Accounts
- `GET /api/accounts` - Список аккаунтов
- `POST /api/accounts` - Добавить аккаунт
- `DELETE /api/accounts/:id` - Удалить аккаунт

### Chats
- `GET /api/chats` - Список чатов
- `POST /api/chats` - Добавить чат
- `DELETE /api/chats/:id` - Удалить чат

### Campaigns
- `GET /api/campaigns` - Список кампаний
- `POST /api/campaigns` - Создать кампанию
- `PATCH /api/campaigns/:id` - Обновить статус
- `DELETE /api/campaigns/:id` - Удалить кампанию

### Payments
- `POST /api/payment/create-invoice` - Создать инвойс
- `POST /api/payment/webhook` - Webhook от CryptoBot

### Admin
- `GET /api/admin/users` - Список пользователей (admin only)
- `POST /api/admin/users` - Управление подписками (admin only)

### Stats
- `GET /api/stats` - Статистика пользователя

## 🎨 Компоненты UI

### Основные компоненты:
- **App** - Главный компонент, управляет роутингом
- **AuthScreen** - Регистрация и вход
- **Dashboard** - Главная панель с вкладками
- **AdminPanel** - Админ панель

### Вкладки Dashboard:
- **CampaignsTab** - Управление рассылками
- **AccountsTab** - Управление Telegram аккаунтами
- **ChatsTab** - Управление чатами
- **SubscriptionTab** - Покупка подписок

### UI компоненты (ShadCN):
- Button, Input, Card, Dialog
- Select, Tabs, Textarea
- И другие из библиотеки ShadCN UI

## 🔐 Аутентификация

### Процесс:
1. Пользователь регистрируется (username + password)
2. Пароль хешируется с помощью bcrypt
3. При входе генерируется JWT токен (срок действия 30 дней)
4. Токен сохраняется в localStorage
5. Токен отправляется в Authorization header при каждом запросе

### Защита:
- Пароли хешируются (bcrypt)
- JWT токены с истечением срока действия
- Middleware проверяет токены на каждом API endpoint
- Админ права проверяются отдельно

## 💳 Система платежей

### Процесс оплаты:
1. Пользователь выбирает план на SubscriptionTab
2. Нажимает кнопку оплаты (CryptoBot)
3. Создается invoice через CryptoBot API
4. Пользователь переходит на страницу оплаты
5. После оплаты CryptoBot отправляет webhook
6. Webhook обрабатывается в `/api/payment/webhook`
7. Подписка активируется автоматически

### Способы оплаты:
- **CryptoBot** - автоматическая (работает)
- **RU CARD** - через менеджера (в разработке)
- **UA CARD** - через менеджера (в разработке)

## 📊 Система подписок

### Basic подписка:
- До 200 чатов
- До 3 аккаунтов
- Интервал 15 минут
- До 100 сообщений/день
- С рекламной подписью

### Premium подписка (+20%):
- Неограниченное кол-во чатов
- Неограниченное кол-во аккаунтов
- Интервал 10 секунд
- Неограниченное кол-во сообщений
- Без рекламной подписи

### Периоды:
- 1 день, 14 дней, 30 дней
- 3 месяца, 1 год

## 🔧 Технологии

### Frontend:
- React 19
- TypeScript
- Tailwind CSS 4
- ShadCN UI
- Astro 5

### Backend:
- Astro 5 (SSR)
- Node.js
- SQLite (better-sqlite3)
- JWT (jsonwebtoken)
- bcrypt.js

### APIs:
- Telegram Bot API
- CryptoBot API
- (Telegram MTProto - заглушка)

### Deployment:
- Railway
- Cloudflare Workers

## 🚀 Workflow разработки

### Локальная разработка:
```bash
npm run dev          # Запуск dev сервера
npm run build        # Сборка проекта
npm run preview      # Предпросмотр production сборки
```

### Деплой:
```bash
railway up           # Деплой на Railway
```

### Обновление:
```bash
git add .
git commit -m "Update"
git push
railway up           # Или автоматически через GitHub integration
```

## 📝 Переменные окружения

Обязательные переменные в `.env`:

```env
TELEGRAM_BOT_TOKEN=...      # От @BotFather
CRYPTOBOT_TOKEN=...         # От @CryptoBot
JWT_SECRET=...              # Случайная строка 32+ символов
DOMAIN=ayo-msg.com          # Ваш домен
SUPPORT_USERNAME=aYomsg_support  # Telegram поддержки
```

## 🔍 Логирование и мониторинг

### Где смотреть логи:
- **Локально:** В терминале где запущен `npm run dev`
- **Railway:** В панели Railway → Deployments → Logs

### Что логируется:
- Инициализация базы данных
- API запросы и ошибки
- Webhook события от CryptoBot
- Telegram операции

## 🐛 Отладка

### Частые проблемы:

1. **База данных не создается**
   - Проверьте что папка `data/` существует
   - Проверьте права доступа

2. **Токены не работают**
   - Проверьте что `.env` файл существует
   - Проверьте что переменные названы правильно
   - Перезапустите сервер после изменения `.env`

3. **Webhook не работает**
   - Проверьте что webhook установлен
   - Проверьте что URL доступен извне
   - Проверьте логи на наличие ошибок

4. **Ошибки компиляции**
   - Запустите `npm install` заново
   - Очистите `node_modules` и `package-lock.json`
   - Проверьте версию Node.js (нужна 18+)

## 📚 Дальнейшее развитие

### Приоритетные доработки:

1. **Telegram MTProto интеграция**
   - Заменить заглушку в `telegram-service.ts`
   - Использовать gram.js или telegram библиотеку
   - Реализовать авторизацию через код

2. **Система очередей**
   - Добавить Bull или BullMQ
   - Реализовать надежную отправку
   - Добавить retry логику

3. **Медиа файлы**
   - Загрузка файлов
   - Поддержка фото, видео, документов
   - Превью в UI

4. **Аналитика**
   - Графики рассылок
   - Статистика по кампаниям
   - Экспорт отчетов

5. **Безопасность**
   - 2FA для админов
   - Rate limiting
   - Логирование всех действий
   - Шифрование чувствительных данных

---

**Нужна помощь?** Читайте ЧИТАЙ_ТУТ.md или пишите @aYomsg_support
