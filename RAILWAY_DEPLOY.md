# 🚂 Деплой aYo Message на Railway - Пошаговая инструкция

## 📋 Содержание
1. [Подготовка проекта](#подготовка-проекта)
2. [Регистрация на Railway](#регистрация-на-railway)
3. [Деплой через CLI](#деплой-через-cli)
4. [Деплой через GitHub](#деплой-через-github)
5. [Настройка переменных](#настройка-переменных)
6. [Настройка домена](#настройка-домена)
7. [Настройка webhook](#настройка-webhook)
8. [Проверка работы](#проверка-работы)
9. [Решение проблем](#решение-проблем)

---

## 1. Подготовка проекта

### Проверьте что все готово:

```bash
# Проверьте что проект собирается
npm run build

# Должен быть создан dist/ папка
ls -la dist/

# Проверьте что .env настроен
cat .env
```

### Убедитесь что в .gitignore есть:
```
.env
.env.production
data/*.db
data/*.db-*
node_modules/
dist/
```

---

## 2. Регистрация на Railway

1. Откройте https://railway.app
2. Нажмите "Login"
3. Войдите через GitHub
4. Подтвердите email

---

## 3. Деплой через CLI (Рекомендуется)

### Шаг 1: Установите Railway CLI

```bash
npm install -g @railway/cli
```

### Шаг 2: Авторизуйтесь

```bash
railway login
```

Откроется браузер для авторизации.

### Шаг 3: Инициализируйте проект

```bash
# В корне проекта
railway init
```

Выберите:
- "Create new Project"
- Введите имя: `ayo-message`

### Шаг 4: Добавьте переменные окружения

⚠️ **ВАЖНО:** Используйте НОВЫЕ токены, не те что были в чате!

```bash
# Telegram Bot Token (получите новый от @BotFather)
railway variables set TELEGRAM_BOT_TOKEN="ВАШ_НОВЫЙ_ТОКЕН"

# CryptoBot Token (получите новый от @CryptoBot)
railway variables set CRYPTOBOT_TOKEN="ВАШ_НОВЫЙ_ТОКЕН"

# JWT Secret (сгенерируйте длинную случайную строку)
railway variables set JWT_SECRET="длинная_случайная_строка_минимум_32_символа"

# Домен
railway variables set DOMAIN="ayo-msg.com"

# Support username
railway variables set SUPPORT_USERNAME="aYomsg_support"
```

### Шаг 5: Задеплойте проект

```bash
railway up
```

Дождитесь завершения сборки и деплоя (2-5 минут).

### Шаг 6: Получите URL

```bash
railway domain
```

Или в панели Railway откройте Settings → Networking.

---

## 4. Деплой через GitHub (Альтернатива)

### Шаг 1: Создайте Git репозиторий

```bash
# Инициализируйте git (если еще не сделали)
git init

# Добавьте все файлы
git add .

# Сделайте коммит
git commit -m "Initial commit"
```

### Шаг 2: Запушьте на GitHub

```bash
# Создайте репозиторий на GitHub.com
# Затем:
git remote add origin https://github.com/YOUR_USERNAME/ayo-message.git
git branch -M main
git push -u origin main
```

### Шаг 3: Деплой на Railway

1. Откройте https://railway.app/new
2. Нажмите "Deploy from GitHub repo"
3. Выберите ваш репозиторий
4. Railway автоматически начнет деплой

### Шаг 4: Добавьте переменные

В панели Railway:
1. Откройте ваш проект
2. Перейдите в Variables
3. Добавьте все переменные (см. шаг 4 выше)
4. Railway автоматически передеплоит

---

## 5. Настройка переменных

### Обязательные переменные:

| Переменная | Описание | Где получить |
|------------|----------|--------------|
| `TELEGRAM_BOT_TOKEN` | Токен бота | @BotFather → `/newbot` |
| `CRYPTOBOT_TOKEN` | API токен | @CryptoBot → `/createapp` |
| `JWT_SECRET` | Секрет для JWT | Случайная строка 32+ символа |
| `DOMAIN` | Ваш домен | Ваш домен или Railway домен |
| `SUPPORT_USERNAME` | Username поддержки | @aYomsg_support |

### Как добавить через панель:

1. Откройте проект на Railway
2. Перейдите в Variables
3. Нажмите "New Variable"
4. Введите имя и значение
5. Сохраните

---

## 6. Настройка домена

### Вариант A: Использовать Railway домен

Railway автоматически даст вам домен вида:
```
your-project-name.up.railway.app
```

Найдите его в Settings → Networking.

### Вариант B: Подключить свой домен

#### Шаг 1: В Railway

1. Откройте Settings → Networking
2. Нажмите "Add Domain"
3. Введите `ayo-msg.com`
4. Railway покажет DNS записи которые нужно добавить

#### Шаг 2: У регистратора домена

Добавьте одну из записей:

**Вариант 1: CNAME (рекомендуется)**
```
Type: CNAME
Name: @  (или оставьте пустым)
Value: your-project.up.railway.app
```

**Вариант 2: A запись**
```
Type: A
Name: @
Value: IP адрес от Railway
```

#### Шаг 3: Проверка

Подождите 5-60 минут для распространения DNS.

Проверьте:
```bash
# Проверьте DNS
nslookup ayo-msg.com

# Проверьте что сайт открывается
curl https://ayo-msg.com
```

---

## 7. Настройка webhook

⚠️ **Выполните ПОСЛЕ того как домен заработает!**

### Установите webhook для CryptoBot:

```bash
curl -X POST https://pay.crypt.bot/api/setWebhook \
  -H "Crypto-Pay-API-Token: ВАШ_CRYPTOBOT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://ayo-msg.com/api/payment/webhook"
  }'
```

Замените:
- `ВАШ_CRYPTOBOT_TOKEN` на ваш реальный токен
- `ayo-msg.com` на ваш реальный домен

### Проверьте что webhook установлен:

```bash
curl -X GET https://pay.crypt.bot/api/getWebhook \
  -H "Crypto-Pay-API-Token: ВАШ_CRYPTOBOT_TOKEN"
```

Должен вернуть:
```json
{
  "ok": true,
  "result": {
    "url": "https://ayo-msg.com/api/payment/webhook"
  }
}
```

---

## 8. Проверка работы

### Базовые проверки:

```bash
# 1. Проверьте что сайт открывается
curl https://ayo-msg.com

# 2. Проверьте API
curl https://ayo-msg.com/api/auth/me
# Должен вернуть 401 (нормально)

# 3. Проверьте webhook endpoint
curl -X POST https://ayo-msg.com/api/payment/webhook
# Должен вернуть 403 (нормально, нет подписи)
```

### Проверка в браузере:

1. Откройте https://ayo-msg.com
2. Должен открыться экран входа/регистрации
3. Зарегистрируйте тестовый аккаунт
4. Проверьте что все страницы работают

### Проверка админки:

1. Войдите с логином `helper001` и паролем `de_Dust2`
2. Нажмите "Админ панель"
3. Проверьте что список пользователей загружается

### Проверка платежей:

1. Перейдите на вкладку "Подписка"
2. Выберите любой план
3. Нажмите "CryptoBot"
4. Должна открыться страница оплаты CryptoBot
5. (Опционально) Совершите тестовый платеж

---

## 9. Решение проблем

### Проблема: Сайт не открывается

**Решение:**
```bash
# Проверьте логи Railway
railway logs

# Проверьте что проект запущен
railway status
```

### Проблема: 500 Internal Server Error

**Решение:**
1. Проверьте логи в Railway панели
2. Проверьте что все переменные окружения установлены
3. Проверьте что база данных создается (логи должны показать "Database initialized")

### Проблема: База данных не создается

**Решение:**
```bash
# Railway использует in-memory файловую систему
# База создается автоматически в /tmp или в persistent volume

# Проверьте логи:
railway logs | grep -i database
```

### Проблема: Webhook не работает

**Решение:**
1. Проверьте что webhook URL правильный
2. Проверьте что домен доступен извне
3. Проверьте логи webhook запросов:
```bash
railway logs | grep webhook
```

### Проблема: Платежи не активируются

**Решение:**
1. Проверьте что webhook установлен правильно
2. Проверьте webhook endpoint работает:
```bash
curl https://ayo-msg.com/api/payment/webhook
```
3. Проверьте логи:
```bash
railway logs | grep payment
```

### Проблема: Не работает авторизация

**Решение:**
1. Проверьте что JWT_SECRET установлен
2. Очистите localStorage в браузере
3. Попробуйте заново зарегистрироваться

### Проблема: CSS не загружается

**Решение:**
1. Очистите кэш браузера (Ctrl+Shift+R)
2. Проверьте что `/generated/webflow.css` доступен
3. Проверьте логи сборки

---

## 📊 Мониторинг

### Просмотр логов:

```bash
# Последние логи
railway logs

# Следить за логами в реальном времени
railway logs --follow
```

### Проверка статуса:

```bash
# Статус проекта
railway status

# Список переменных
railway variables
```

### Метрики:

В панели Railway:
- Перейдите в Metrics
- Смотрите CPU, Memory, Network usage

---

## 🔄 Обновление проекта

### Через CLI:

```bash
# Просто задеплойте заново
railway up
```

### Через GitHub:

```bash
# Закоммитьте изменения
git add .
git commit -m "Update"
git push

# Railway автоматически передеплоит
```

---

## 💰 Стоимость Railway

**Free Tier:**
- $5 бесплатно каждый месяц
- Достаточно для малых проектов

**Pro Plan:**
- $20/месяц
- Больше ресурсов
- Приоритетная поддержка

**Hobby Plan:**
- $5/месяц
- Для личных проектов

---

## ✅ Финальный чеклист

- [ ] Проект задеплоен на Railway
- [ ] Все переменные окружения установлены
- [ ] Сайт открывается на домене
- [ ] SSL сертификат работает (https)
- [ ] Регистрация работает
- [ ] Вход работает
- [ ] Админка доступна
- [ ] Webhook CryptoBot установлен
- [ ] Тестовый платеж проходит
- [ ] Подписка активируется автоматически
- [ ] База данных работает
- [ ] Логи чистые (нет критических ошибок)

---

## 🆘 Поддержка

**Проблемы с Railway?**
- Документация: https://docs.railway.app
- Discord: https://discord.gg/railway
- Поддержка: support@railway.app

**Проблемы с проектом?**
- Telegram: @aYomsg_support
- GitHub Issues

---

**Готово! Ваш проект запущен! 🎉**
