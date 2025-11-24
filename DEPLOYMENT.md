# 🚀 Инструкция по деплою aYo Message

## Подготовка к деплою

### 1. Проверка файлов

Убедитесь что у вас есть все необходимые файлы:
- ✅ База данных инициализируется автоматически
- ✅ Все зависимости установлены
- ✅ Переменные окружения настроены

### 2. Переменные окружения

Создайте следующие переменные окружения на платформе деплоя:

```env
# ОБЯЗАТЕЛЬНЫЕ
JWT_SECRET=your_super_secret_jwt_key_minimum_32_characters_long
ADMIN_PASSWORD=your_strong_admin_password_here

# ОПЦИОНАЛЬНЫЕ (можно добавить позже)
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
CRYPTOBOT_API_TOKEN=your_cryptobot_api_token

# PRODUCTION
NODE_ENV=production
START_WORKER=true
```

⚠️ **КРИТИЧНО**: 
- JWT_SECRET должен быть минимум 32 символа
- Используйте генератор случайных строк для JWT_SECRET
- Никогда не используйте одинаковые пароли в dev и production

## Деплой на Railway

### Шаг 1: Создание проекта

1. Перейдите на https://railway.app
2. Нажмите "New Project"
3. Выберите "Deploy from GitHub repo"
4. Выберите ваш репозиторий

### Шаг 2: Настройка переменных

1. Откройте проект в Railway
2. Перейдите во вкладку "Variables"
3. Добавьте все переменные окружения:

```
JWT_SECRET=<ваш_секретный_ключ>
ADMIN_PASSWORD=<ваш_админ_пароль>
NODE_ENV=production
START_WORKER=true
```

### Шаг 3: Настройка сборки

Railway автоматически определит настройки из `package.json`:
- Build Command: `npm run build`
- Start Command: `npm run preview`

### Шаг 4: Настройка домена

1. Перейдите во вкладку "Settings"
2. В разделе "Domains" нажмите "Generate Domain"
3. Или добавьте свой кастомный домен

### Шаг 5: Мониторинг

1. Проверьте логи в разделе "Deployments"
2. Убедитесь что база данных инициализирована:
   ```
   ✅ Database initialized successfully
   ✅ Campaign worker started
   ```

## Деплой на Cloudflare Pages/Workers

### Подготовка

1. Установите Wrangler CLI:
```bash
npm install -g wrangler
```

2. Авторизуйтесь:
```bash
wrangler login
```

### Настройка

1. Обновите `wrangler.toml` (если нужно):
```toml
name = "ayo-message"
compatibility_date = "2024-01-01"
main = "./dist/_worker.js"

[vars]
NODE_ENV = "production"
START_WORKER = "true"

[env.production.vars]
# Секреты добавляются через wrangler secret
```

2. Добавьте секреты:
```bash
wrangler secret put JWT_SECRET
wrangler secret put ADMIN_PASSWORD
```

### Деплой

```bash
npm run build
wrangler publish
```

## Деплой на Vercel

### Шаг 1: Установка Vercel CLI

```bash
npm install -g vercel
```

### Шаг 2: Настройка

1. В корне проекта создайте `vercel.json`:
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "framework": "astro",
  "env": {
    "NODE_ENV": "production",
    "START_WORKER": "true"
  }
}
```

### Шаг 3: Деплой

```bash
vercel
```

### Шаг 4: Добавление переменных

```bash
vercel env add JWT_SECRET production
vercel env add ADMIN_PASSWORD production
```

## Деплой на собственный VPS

### Требования

- Node.js 18+
- PM2 (для управления процессом)
- Nginx (для reverse proxy)

### Шаг 1: Установка зависимостей

```bash
# Установка Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Установка PM2
sudo npm install -g pm2

# Установка Nginx
sudo apt-get install -y nginx
```

### Шаг 2: Клонирование и сборка

```bash
cd /var/www
git clone <your-repo-url> ayo-message
cd ayo-message
npm install
npm run build
```

### Шаг 3: Создание .env файла

```bash
nano .env
```

Добавьте переменные окружения:
```env
JWT_SECRET=your_secret_key_here
ADMIN_PASSWORD=your_admin_password
NODE_ENV=production
START_WORKER=true
```

### Шаг 4: Настройка PM2

Создайте файл `ecosystem.config.js`:
```javascript
module.exports = {
  apps: [{
    name: 'ayo-message',
    script: 'npm',
    args: 'run preview',
    cwd: '/var/www/ayo-message',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
  }]
};
```

Запустите приложение:
```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### Шаг 5: Настройка Nginx

Создайте конфигурацию:
```bash
sudo nano /etc/nginx/sites-available/ayo-message
```

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Активируйте конфигурацию:
```bash
sudo ln -s /etc/nginx/sites-available/ayo-message /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Шаг 6: SSL сертификат (Let's Encrypt)

```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## После деплоя

### 1. Проверка работоспособности

- ✅ Откройте сайт в браузере
- ✅ Зарегистрируйте тестового пользователя
- ✅ Проверьте вход в админ панель
- ✅ Проверьте логи на наличие ошибок

### 2. Мониторинг

Настройте мониторинг:
- Логи приложения
- Использование памяти/CPU
- Статус campaign worker
- Ошибки базы данных

### 3. Резервное копирование

Настройте регулярное резервное копирование базы данных:

```bash
# Создайте скрипт backup.sh
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
cp /var/www/ayo-message/data/database.db /backup/database_$DATE.db
find /backup -name "database_*.db" -mtime +7 -delete
```

Добавьте в crontab:
```bash
0 2 * * * /path/to/backup.sh
```

### 4. Обновления

Для обновления приложения:

```bash
cd /var/www/ayo-message
git pull
npm install
npm run build
pm2 restart ayo-message
```

## Troubleshooting

### База данных не создается

```bash
# Проверьте права доступа
chmod 755 data
chmod 644 data/database.db

# Или создайте вручную
mkdir -p data
touch data/database.db
```

### Campaign worker не запускается

Проверьте переменную окружения:
```bash
echo $START_WORKER
# Должно быть: true
```

### Ошибки Telegram API

- Проверьте что API ID и API Hash корректны
- Убедитесь что аккаунт авторизован
- Проверьте интернет соединение сервера

### 502 Bad Gateway (Nginx)

```bash
# Проверьте что приложение запущено
pm2 status

# Проверьте логи
pm2 logs ayo-message

# Перезапустите
pm2 restart ayo-message
```

## Полезные команды

### Railway
```bash
# Просмотр логов
railway logs

# Перезапуск
railway restart

# SSH доступ
railway shell
```

### PM2
```bash
# Статус
pm2 status

# Логи
pm2 logs ayo-message

# Перезапуск
pm2 restart ayo-message

# Остановка
pm2 stop ayo-message
```

### Проверка портов
```bash
# Linux
netstat -tulpn | grep :3000
lsof -i :3000

# Убить процесс
kill -9 <PID>
```

## Безопасность

### 1. Firewall

```bash
# UFW (Ubuntu)
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### 2. Fail2ban

```bash
sudo apt-get install fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

### 3. Регулярные обновления

```bash
sudo apt-get update
sudo apt-get upgrade
```

## Поддержка

Если у вас возникли проблемы:
1. Проверьте логи приложения
2. Проверьте документацию платформы деплоя
3. Создайте issue в GitHub репозитории
4. Напишите в поддержку: @aYoProject

---

**Успешного деплоя! 🚀**
