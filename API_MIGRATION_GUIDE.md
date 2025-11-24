# 🔄 Миграция API для Cloudflare D1

## ⚠️ Важно

После деплоя на Cloudflare Workers вам нужно будет обновить **API endpoints** для использования D1 вместо SQLite.

---

## 📝 Что нужно изменить

### Старый код (SQLite):

```typescript
import { getDb } from '../lib/db';

const db = getDb();
const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
```

### Новый код (D1):

```typescript
import { D1Helper } from '../lib/db-d1';

const db = new D1Helper(context.locals.runtime.env.DB);
const user = await db.getUserById(userId);
```

---

## 🔧 Примеры изменений

### 1. Получение базы данных

#### ❌ Старый (SQLite):
```typescript
import { getDb } from '../lib/db';
const db = getDb();
```

#### ✅ Новый (D1):
```typescript
import { D1Helper } from '../lib/db-d1';
const db = new D1Helper(context.locals.runtime.env.DB);
```

---

### 2. Создание пользователя

#### ❌ Старый:
```typescript
const stmt = db.prepare('INSERT INTO users (username, password) VALUES (?, ?)');
const result = stmt.run(username, hashedPassword);
const userId = result.lastInsertRowid;
```

#### ✅ Новый:
```typescript
const userId = await db.createUser(username, hashedPassword);
```

---

### 3. Получение пользователя

#### ❌ Старый:
```typescript
const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
```

#### ✅ Новый:
```typescript
const user = await db.getUserByUsername(username);
```

---

### 4. Обновление пользователя

#### ❌ Старый:
```typescript
db.prepare('UPDATE users SET subscription_type = ?, subscription_expires_at = ? WHERE id = ?')
  .run(subscriptionType, expiresAt, userId);
```

#### ✅ Новый:
```typescript
await db.updateUserSubscription(userId, subscriptionType, expiresAt);
```

---

### 5. Получение списка

#### ❌ Старый:
```typescript
const users = db.prepare('SELECT * FROM users').all();
```

#### ✅ Новый:
```typescript
const users = await db.getAllUsers();
```

---

## 📋 Список методов D1Helper

### Users
- `createUser(username, password)` → userId
- `getUserByUsername(username)` → user
- `getUserById(id)` → user
- `getAllUsers()` → users[]
- `updateUserSubscription(userId, subscriptionType, expiresAt)`

### Telegram Accounts
- `createTelegramAccount(userId, phone, session, apiId, apiHash)` → accountId
- `getTelegramAccountsByUserId(userId)` → accounts[]
- `getTelegramAccountById(id)` → account
- `updateTelegramAccountSession(id, session)`
- `deleteTelegramAccount(id)`

### Chats
- `createChat(userId, accountId, chatId, chatName, chatType)` → chatId
- `getChatsByUserId(userId)` → chats[]
- `deleteChat(id)`

### Campaigns
- `createCampaign(userId, name, message, mediaUrl, intervalMinutes)` → campaignId
- `getCampaignsByUserId(userId)` → campaigns[]
- `getCampaignById(id)` → campaign
- `updateCampaignStatus(id, status)`
- `updateCampaignLastSent(id, timestamp)`
- `deleteCampaign(id)`

### Campaign Chats
- `addChatToCampaign(campaignId, chatId)`
- `getCampaignChats(campaignId)` → chats[]

### Messages
- `createMessage(campaignId, chatId, message, status)` → messageId

### Payment Transactions
- `createPaymentTransaction(userId, amount, currency, subscriptionType, subscriptionDuration, paymentMethod)` → transactionId
- `updatePaymentTransactionStatus(id, status, transactionId)`
- `getPaymentTransactionsByUserId(userId)` → transactions[]

### Stats
- `getStats()` → { totalUsers, totalAccounts, totalCampaigns, totalMessages }

---

## 🛠 Автоматическая миграция

Вы можете создать скрипт для автоматической замены:

```bash
#!/bin/bash

# Найти все файлы API
find src/pages/api -type f -name "*.ts" | while read file; do
  echo "Processing: $file"
  
  # Заменить импорты
  sed -i "s/import { getDb } from '.*lib\/db'/import { D1Helper } from '..\/..\/lib\/db-d1'/g" "$file"
  
  # Заменить инициализацию
  sed -i "s/const db = getDb()/const db = new D1Helper(context.locals.runtime.env.DB)/g" "$file"
  
  echo "✅ Updated: $file"
done
```

---

## ⚠️ Важные заметки

1. **Все запросы асинхронные** — добавьте `await` перед вызовами методов
2. **Контекст Cloudflare** — база данных доступна через `context.locals.runtime.env.DB`
3. **Типизация** — используйте TypeScript для автокомплита методов
4. **Обработка ошибок** — оборачивайте вызовы в `try/catch`

---

## 📂 Файлы для обновления

Нужно обновить все API endpoints в:

```
src/pages/api/
├── auth/
│   ├── login.ts        ✏️ Обновить
│   ├── register.ts     ✏️ Обновить
│   └── me.ts          ✏️ Обновить
├── accounts/
│   ├── index.ts        ✏️ Обновить
│   ├── [id].ts        ✏️ Обновить
│   ├── authorize.ts    ✏️ Обновить
│   └── dialogs.ts     ✏️ Обновить
├── chats/
│   ├── index.ts        ✏️ Обновить
│   └── [id].ts        ✏️ Обновить
├── campaigns/
│   ├── index.ts        ✏️ Обновить
│   └── [id].ts        ✏️ Обновить
├── payment/
│   ├── create-invoice.ts ✏️ Обновить
│   └── webhook.ts     ✏️ Обновить
├── admin/
│   └── users.ts       ✏️ Обновить
└── stats.ts           ✏️ Обновить
```

---

## ✅ Чеклист миграции API

- [ ] Обновлены импорты (`import { D1Helper }`)
- [ ] Изменена инициализация БД (`new D1Helper(...)`)
- [ ] Добавлен `await` перед всеми запросами
- [ ] Проверена типизация
- [ ] Добавлена обработка ошибок
- [ ] Протестированы все endpoints

---

## 🧪 Тестирование

После миграции протестируйте каждый endpoint:

```bash
# 1. Регистрация
curl -X POST https://your-app.workers.dev/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"testpass123"}'

# 2. Вход
curl -X POST https://your-app.workers.dev/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"testpass123"}'

# 3. Получение пользователя
curl -X GET https://your-app.workers.dev/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 📞 Помощь

Если возникли проблемы:

1. Проверьте логи: `npx wrangler tail`
2. Проверьте binding D1 в `wrangler.jsonc`
3. Убедитесь что схема применена
4. Проверьте типы в `worker-configuration.d.ts`

---

**🚀 Удачи с миграцией!**
