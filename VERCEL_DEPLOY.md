# 🚀 Деплой aYo Message на Vercel

## 📋 Подготовка

### 1. Создайте аккаунт на Vercel
- Перейдите на https://vercel.com
- Зарегистрируйтесь через GitHub (рекомендуется)

### 2. Установите Vercel CLI (опционально)
```bash
npm install -g vercel
```

## 🗄️ Настройка базы данных

### Vercel Postgres

1. **Создайте базу данных Postgres в Vercel:**
   - Перейдите в Dashboard → Storage → Create Database
   - Выберите **Postgres**
   - Выберите регион (ближайший к вашим пользователям)
   - Нажмите **Create**

2. **Получите данные для подключения:**
   - После создания БД, перейдите во вкладку **Settings**
   - Скопируйте переменные окружения (они будут автоматически добавлены в проект)

## 🔑 Настройка переменных окружения

Добавьте следующие переменные в настройках проекта Vercel:

```bash
# JWT секрет (сгенерируйте случайную строку)
JWT_SECRET=your-super-secret-jwt-key-change-this

# Пароль администратора
ADMIN_PASSWORD=your-admin-password

# Telegram Bot Token (от @BotFather)
TELEGRAM_BOT_TOKEN=your-bot-token

# Telegram API credentials (от https://my.telegram.org)
TELEGRAM_API_ID=your-api-id
TELEGRAM_API_HASH=your-api-hash

# Postgres connection (автоматически добавляются при создании БД)
POSTGRES_URL=postgresql://...
POSTGRES_PRISMA_URL=postgresql://...
POSTGRES_URL_NON_POOLING=postgresql://...
```

### Как добавить переменные:
1. Откройте ваш проект в Vercel Dashboard
2. Перейдите в **Settings → Environment Variables**
3. Добавьте каждую переменную отдельно
4. Выберите окружения: Production, Preview, Development

## 📦 Деплой через GitHub (рекомендуется)

### 1. Подготовьте репозиторий

```bash
# Инициализируйте Git (если еще не сделано)
git init

# Добавьте все файлы
git add .

# Создайте коммит
git commit -m "Initial commit: aYo Message"

# Создайте репозиторий на GitHub
# Затем свяжите локальный репозиторий с GitHub
git remote add origin https://github.com/your-username/ayo-message.git
git branch -M main
git push -u origin main
```

### 2. Подключите проект к Vercel

1. Войдите в Vercel Dashboard
2. Нажмите **Add New... → Project**
3. Выберите ваш GitHub репозиторий
4. Настройте проект:
   - **Framework Preset:** Astro
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`

5. Добавьте переменные окружения (см. выше)
6. Нажмите **Deploy**

### 3. Подключите Postgres к проекту

1. В Dashboard проекта перейдите в **Storage**
2. Нажмите **Connect Store**
3. Выберите созданную ранее базу Postgres
4. Нажмите **Connect**

## 🖥️ Деплой через CLI

```bash
# Войдите в Vercel
vercel login

# Деплой проекта
vercel

# Следуйте инструкциям:
# - Set up and deploy? Yes
# - Which scope? (выберите ваш аккаунт)
# - Link to existing project? No
# - What's your project's name? ayo-message
# - In which directory is your code located? ./
# - Want to override the settings? No

# После успешного деплоя добавьте переменные окружения:
vercel env add JWT_SECRET
vercel env add ADMIN_PASSWORD
vercel env add TELEGRAM_BOT_TOKEN
vercel env add TELEGRAM_API_ID
vercel env add TELEGRAM_API_HASH

# Повторный деплой с переменными окружения
vercel --prod
```

## ⚙️ Инициализация базы данных

После первого деплоя база данных будет автоматически инициализирована при первом запуске приложения.

Если нужно инициализировать вручную, выполните:

```bash
# Создайте файл init-db.js в корне проекта
cat > init-db.js << 'EOF'
import { initDatabase } from './dist/server/chunks/db-vercel.js';

initDatabase()
  .then(() => {
    console.log('✅ Database initialized successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error initializing database:', error);
    process.exit(1);
  });
EOF

# Запустите скрипт на Vercel
vercel dev
node init-db.js
```

## 🔍 Проверка деплоя

1. **Откройте ваш сайт:**
   - URL будет вида: `https://ayo-message.vercel.app`

2. **Проверьте функциональность:**
   - Регистрация/вход работает ✓
   - Подключение Telegram аккаунтов ✓
   - Создание кампаний ✓
   - Отправка сообщений ✓

3. **Проверьте логи:**
   ```bash
   vercel logs
   ```

## 🐛 Устранение проблем

### Проблема: "Database not initialized"
**Решение:**
- Убедитесь, что Postgres база подключена
- Проверьте переменные окружения `POSTGRES_URL`
- Перезапустите деплой

### Проблема: "Invalid JWT token"
**Решение:**
- Проверьте переменную `JWT_SECRET`
- Убедитесь, что она установлена для Production окружения

### Проблема: "Telegram API error"
**Решение:**
- Проверьте `TELEGRAM_API_ID` и `TELEGRAM_API_HASH`
- Убедитесь, что они корректны (получены с https://my.telegram.org)

### Проблема: Build failed
**Решение:**
```bash
# Проверьте локально
npm run build

# Если есть ошибки TypeScript
npm run astro check
```

## 📊 Мониторинг

### Просмотр логов
```bash
# Real-time logs
vercel logs --follow

# Логи конкретного деплоя
vercel logs [deployment-url]
```

### Метрики и аналитика
- Перейдите в Dashboard → Analytics
- Отслеживайте производительность, ошибки, трафик

## 🔄 Обновление проекта

### Через GitHub (автоматически)
```bash
# Внесите изменения в код
git add .
git commit -m "Update: описание изменений"
git push

# Vercel автоматически запустит новый деплой
```

### Через CLI
```bash
vercel --prod
```

## 🔐 Безопасность

### Рекомендации:
1. ✅ Используйте сложные пароли для `JWT_SECRET` и `ADMIN_PASSWORD`
2. ✅ Включите HTTPS (автоматически на Vercel)
3. ✅ Регулярно обновляйте зависимости
4. ✅ Мониторьте логи на подозрительную активность
5. ✅ Используйте переменные окружения для всех секретов

### Генерация безопасного JWT_SECRET:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## 📈 Масштабирование

Vercel автоматически масштабирует ваше приложение в зависимости от нагрузки.

### Лимиты Free плана:
- 100 GB bandwidth/месяц
- 100 GB-Hours serverless function execution
- Unlimited deployments

### Для увеличения лимитов:
- Перейдите на Pro план ($20/месяц)
- Или Team/Enterprise для больших проектов

## 🌐 Настройка домена

1. Перейдите в **Settings → Domains**
2. Добавьте ваш домен
3. Следуйте инструкциям по настройке DNS
4. Vercel автоматически настроит SSL сертификат

## 📚 Полезные ссылки

- [Vercel Documentation](https://vercel.com/docs)
- [Vercel Postgres Documentation](https://vercel.com/docs/storage/vercel-postgres)
- [Astro on Vercel](https://docs.astro.build/en/guides/deploy/vercel/)
- [Vercel CLI Reference](https://vercel.com/docs/cli)

---

## ✅ Чеклист перед продакшеном

- [ ] Все переменные окружения установлены
- [ ] База данных создана и подключена
- [ ] Проверена регистрация и вход
- [ ] Проверено подключение Telegram аккаунтов
- [ ] Проверена отправка сообщений
- [ ] Настроены уведомления об ошибках
- [ ] Проверены логи на ошибки
- [ ] Настроен мониторинг
- [ ] Документация обновлена
- [ ] Backup стратегия определена

---

**🎉 Готово! Ваш проект aYo Message успешно задеплоен на Vercel!**

Если возникнут проблемы, проверьте логи: `vercel logs --follow`
