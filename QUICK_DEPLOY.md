# Быстрый чек-лист деплоя на VPS

## Подготовка перед деплоем

### 1. На локальном компьютере

```bash
# 1. Создайте .env файл
cp .env.example .env

# 2. Заполните его реальными значениями
nano .env

# 3. Закоммитьте изменения (НЕ .env файл!)
git add .
git commit -m "Prepare for deployment"
git push
```

**ВАЖНО:** Не коммитьте `.env` файл! Он уже в `.gitignore`.

---

### 2. На сервере (после покупки VPS и домена)

#### А. Установка базового софта
y@uQDR2-vcpyd2
y@uQDR2-vcpyd2
```bash
# Обновление системы
apt update && apt upgrade -y

# Установка git, docker
apt install git -y
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
# Docker Compose встроен в Docker (используйте docker compose без дефиса)

# Установка ufw (firewall)
apt install ufw -y
```

#### Б. Настройка Firewall

```bash
# Разрешить SSH
ufw allow 22/tcp

# Разрешить HTTP/HTTPS
ufw allow 80/tcp
ufw allow 443/tcp

# Включить firewall
ufw enable

# Проверить статус
ufw status
```

#### В. Настройка доступа к GitHub (если приватный репозиторий)

**Если через SSH ключи:**
```bash
# Генерация ключа
ssh-keygen -t ed25519 -C "your_email@example.com"

# Показать публичный ключ (скопируйте и добавьте в GitHub)
cat ~/.ssh/id_ed25519.pub

# Тест подключения
ssh -T git@github.com
```

**Если через Personal Access Token:**
- Создайте PAT на GitHub: Settings → Developer settings → Personal access tokens → Tokens (classic)
- При git clone будет спрашивать пароль — вставьте PAT

#### Г. Клонирование проекта

```bash
# Если SSH:
git clone git@github.com:username/samurais.git

# Если HTTPS:
git clone https://github.com/username/samurais.git

cd samurais
```

#### Д. Создание .env файла на сервере

```bash
# Скопируйте пример
cp .env.example .env

# Отредактируйте
nano .env
```

**Обязательно измените:**
- `POSTGRES_PASSWORD` — сложный пароль
- `JWT_SECRET` — минимум 32 символа
- `PEPPER` — минимум 32 символа
- `SUPERADMIN_PASSWORD` — пароль админа
- `CORS_ORIGINS` — добавьте ваш домен, например: `http://localhost:5173,https://your-domain.com`

#### Е. Выпуск SSL сертификата (Let's Encrypt)

```bash
# Установка certbot
apt install certbot python3-certbot-nginx -y

# Получение сертификата (домен должен уже указывать на сервер!)
certbot --nginx -d your-domain.com

# Автоматическое обновление сертификата
certbot renew --dry-run
```

#### Ж. Запуск проекта

```bash
# Сборка и запуск
docker compose up -d --build

# Проверка статуса
docker compose ps

# Просмотр логов
docker compose logs -f backend
docker compose logs -f frontend
```

#### З. Применение миграций базы данных

```bash
# Применить миграции
docker compose exec backend alembic upgrade head

# Проверить текущую версию
docker compose exec backend alembic current
```

#### И. Проверка работы

```bash
# Backend API
curl http://localhost:8000/api/v1/health

# Frontend
curl http://localhost

# Документация API
# Откройте в браузере: http://your-domain.com/docs
```

---

## Troubleshooting

### Docker контейнеры не запускаются

```bash
# Посмотреть логи
docker compose logs

# Перезапустить
docker compose restart

# Полная пересборка
docker compose down
docker compose up -d --build
```

### База данных не доступна

```bash
# Проверить статус postgres
docker compose ps postgres

# Подключиться к БД
docker compose exec postgres psql -U samurais_user -d samurais_db
```

### SSL сертификат не работает

```bash
# Проверить nginx конфигурацию
docker compose exec nginx nginx -t

# Перезапустить nginx
docker compose restart nginx
```

### Порт занят

```bash
# Проверить что занимает порт
netstat -tulpn | grep :80
netstat -tulpn | grep :443

# Остановить conflicting сервис
systemctl stop nginx  # если nginx установлен на хосте
```

---

## После успешного деплоя

### Настройка автоматических бэкапов

```bash
# Скрипт для бэкапа (создайте файл backup.sh)
nano ~/backup.sh
```

```bash
#!/bin/bash
# Бэкап базы данных
docker compose exec -T postgres pg_dump -U samurais_user samurais_db > backup_$(date +%Y%m%d).sql

# Бэкап media файлов
tar -czf media_backup_$(date +%Y%m%d).tar.gz backend/media/

# Удаление старых бэкапов (старше 7 дней)
find . -name "backup_*.sql" -mtime +7 -delete
find . -name "media_backup_*.tar.gz" -mtime +7 -delete
```

```bash
# Сделать исполняемым
chmod +x ~/backup.sh

# Добавить в crontab (ежедневно в 2 ночи)
crontab -e
# Добавьте строку:
0 2 * * * /root/backup.sh
```

### Мониторинг

```bash
# Логи в реальном времени
docker compose logs -f

# Статус контейнеров
docker compose ps

# Использование ресурсов
docker stats
```

---

## Безопасность

1. ✅ Firewall настроен (только 22, 80, 443)
2. ✅ Все пароли изменены в .env
3. ✅ Debug mode отключен (DEBUG=false)
4. ✅ CORS настроен на ваш домен
5. ✅ SSL сертификат установлен
6. ✅ Регулярные бэкапы настроены
7. ✅ Мониторинг логов

---

## Доступ к админке

После первого запуска автоматически создастся superadmin:
- Email: из .env (SUPERADMIN_EMAIL)
- Пароль: из .env (SUPERADMIN_PASSWORD)

Войдите: http://your-domain.com/admin/login
