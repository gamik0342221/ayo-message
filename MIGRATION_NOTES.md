# 📝 Миграция с SQLite на Cloudflare D1

## Что изменилось?

Проект был адаптирован для работы на **Cloudflare Workers** с использованием **D1 Database** вместо SQLite.

---

## ❌ Удаленные зависимости

- `better-sqlite3` — не работает на Cloudflare Workers (нативный модуль)
- `@types/better-sqlite3` — типы для SQLite

---

## ✅ Добавлено

- **D1 адаптер** (`src/lib/db-d1.ts`) — работа с Cloudflare D1
- **Schema SQL** (`schema.sql`) — схема базы данных для D1
- **Wrangler config** (`wrangler.jsonc`) — конфигурация Cloudflare Workers
- **Worker types** (`worker-configuration.d.ts`) — типы для Workers

---

## 🔄 Обновленные файлы

### `package.json`
- Удалена зависимость `better-sqlite3`
- Добавлен скрипт `deploy`: `npm run build && wrangler deploy`

### `wrangler.jsonc`
- Добавлен binding для D1: `d1_databases`
- Имя проекта изменено на `ayo-message`

### `worker-configuration.d.ts`
- Добавлены типы для D1 и Env
- Определены секреты (JWT_SECRET, ADMIN_PASSWORD, и т.д.)

---

## 📋 Старые файлы (можно удалить)

Эти файлы были созданы для Railway/Node.js деплоя:

```bash
# Railway конфигурация
Dockerfile
nixpacks.toml
Procfile
railway.json

# README файлы для Railway
RAILWAY_DEPLOY.md
RAILWAY_FIX.md
БЫСТРЫЙ_СТАРТ_RAILWAY.txt

# SQLite база данных
data/ayo.db
data/ayo.db-shm
data/ayo.db-wal
```

### Команда для очистки:

```bash
# Удалить Railway файлы
rm -f Dockerfile nixpacks.toml Procfile railway.json
rm -f RAILWAY_DEPLOY.md RAILWAY_FIX.md БЫСТРЫЙ_СТАРТ_RAILWAY.txt

# Удалить старую базу SQLite
rm -rf data/*.db data/*.db-shm data/*.db-wal
```

⚠️ **Внимание:** Если вы планируете деплоить на Railway, НЕ удаляйте эти файлы!

---

## 🚀 Новый процесс деплоя

### Старый (Railway):
```bash
railway up
```

### Новый (Cloudflare):
```bash
# Создать D1 базу
npx wrangler d1 create ayo-message-db

# Применить схему
npx wrangler d1 execute ayo-message-db --file=./schema.sql

# Установить секреты
npx wrangler secret put JWT_SECRET
npx wrangler secret put ADMIN_PASSWORD
# ... и т.д.

# Задеплоить
npm run deploy
```

---

## 📊 Сравнение платформ

| Параметр | Railway (SQLite) | Cloudflare (D1) |
|----------|------------------|-----------------|
| База данных | SQLite (файл) | D1 (serverless) |
| Стоимость | $5+/месяц | Бесплатно (100k req/день) |
| Скорость | Средняя | Очень быстрая (CDN) |
| Масштабирование | Ограничено | Автоматическое |
| Глобальность | Один регион | Весь мир |
| Холодные старты | Есть | Минимальные |

---

## 🔄 Миграция данных

Если у вас есть данные в старой SQLite базе:

### 1. Экспортируйте данные из SQLite:

```bash
sqlite3 data/ayo.db .dump > sqlite_backup.sql
```

### 2. Преобразуйте SQL для D1:

Откройте `sqlite_backup.sql` и удалите строки с:
- `PRAGMA`
- `BEGIN TRANSACTION`
- `COMMIT`

### 3. Импортируйте в D1:

```bash
npx wrangler d1 execute ayo-message-db --file=sqlite_backup.sql
```

⚠️ **Проверьте данные после импорта:**

```bash
npx wrangler d1 execute ayo-message-db --command="SELECT COUNT(*) FROM users"
```

---

## ✅ Чеклист миграции

- [ ] Экспортированы данные из SQLite (если нужно)
- [ ] Создана D1 база данных
- [ ] Применена схема `schema.sql`
- [ ] Импортированы данные (если были)
- [ ] Установлены все секреты
- [ ] Проект собран и задеплоен
- [ ] Приложение работает
- [ ] Удалены старые Railway файлы (опционально)

---

## 🆘 Помощь

Если у вас возникли проблемы:

1. Проверьте логи: `npx wrangler tail`
2. Проверьте секреты: `npx wrangler secret list`
3. Проверьте таблицы в D1:
   ```bash
   npx wrangler d1 execute ayo-message-db --command="SELECT name FROM sqlite_master WHERE type='table'"
   ```

---

**Удачи с миграцией! 🚀**
