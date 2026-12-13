# Инструкция по развертыванию проекта Samurais

## Варианты развертывания

### 1. VPS с Docker Compose (рекомендуется для production)

#### Требования
- VPS с Ubuntu 20.04+ (минимум 1GB RAM, 1 CPU)
- Домен (опционально, можно использовать IP)
- Docker и Docker Compose

#### Шаг 1: Подготовка сервера

```bash
# Подключитесь к серверу
ssh root@your-server-ip

# Обновите систему
apt update && apt upgrade -y

# Установите Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Docker Compose встроен в Docker (используйте docker compose без дефиса)
# Если нужен отдельный docker-compose:
# apt remove docker-compose-plugin -y
# apt install docker-compose -y

# Добавьте пользователя в группу docker (опционально)
usermod -aG docker $USER
```

#### Шаг 2: Клонирование репозитория

```bash
# Установите git
apt install git -y

# Клонируйте репозиторий
git clone https://github.com/your-username/samurais.git
cd samurais
```

#### Шаг 3: Настройка переменных окружения

```bash
# Скопируйте пример .env
cp .env.example .env

# Отредактируйте .env
nano .env
```

**Обязательно измените:**
- `POSTGRES_PASSWORD` — на безопасный пароль
- `JWT_SECRET` — минимум 32 символа
- `PEPPER` — минимум 32 символа
- `SUPERADMIN_PASSWORD` — пароль админа
- SMTP настройки (если нужна отправка email)

#### Шаг 4: Запуск миграций базы данных

```bash
# Запустите контейнеры
docker compose up -d postgres redis

# Выполните миграции
docker compose run --rm backend alembic upgrade head

# Создайте superadmin (автоматически при первом запуске)
docker compose up -d backend
```

#### Шаг 5: Сборка и запуск

```bash
# Соберите и запустите все сервисы
docker compose up -d --build

# Проверьте статус
docker compose ps
```

#### Шаг 6: Настройка Nginx (опционально)

Если хотите использовать Nginx как reverse proxy:

```bash
# Установите Certbot для SSL
apt install certbot python3-certbot-nginx -y

# Получите SSL сертификат
certbot --nginx -d your-domain.com

# Редактируйте nginx.conf (или используйте готовый)
nano nginx.conf
```

#### Шаг 7: Проверка

- Frontend: http://your-server-ip
- Backend API: http://your-server-ip/api
- API Docs: http://your-server-ip/docs

---

### 2. Railway / Render (самый простой)

#### Railway

1. Зарегистрируйтесь на [railway.app](https://railway.app)
2. Создайте новый проект
3. Подключите GitHub репозиторий
4. Railway автоматически определит Dockerfile и запустит

**Настройка переменных окружения в Railway:**
- DATABASE_URL (Railway создаст PostgreSQL автоматически)
- JWT_SECRET
- PEPPER
- SUPERADMIN_EMAIL
- SUPERADMIN_PASSWORD
- и т.д.

#### Render

1. Зарегистрируйтесь на [render.com](https://render.com)
2. Создайте Web Service для backend
3. Создайте Static Site для frontend
4. Настройте переменные окружения

---

### 3. Vercel (frontend) + Railway (backend)

#### Frontend на Vercel

1. Зарегистрируйтесь на [vercel.com](https://vercel.com)
2. Импортируйте репозиторий
3. Добавьте переменную окружения `VITE_API_URL` с URL вашего backend
4. Разверните

#### Backend на Railway

См. инструкцию выше для Railway.

---

## Локальный тестинг перед деплоем

### Запуск с Docker Compose локально

```bash
# В корне проекта
docker compose up -d

# Просмотр логов
docker compose logs -f

# Остановка
docker compose down
```

### Ручной запуск (без Docker)

#### Backend

```bash
cd backend

# Создайте виртуальное окружение
python -m venv .venv
source .venv/bin/activate  # Linux/Mac
.venv\Scripts\activate     # Windows

# Установите зависимости
pip install poetry
poetry install

# Настройте .env
cp .env.example .env
nano .env

# Запустите миграции
alembic upgrade head

# Запустите сервер
uvicorn app.main:app --reload
```

#### Frontend

```bash
cd frontend

# Установите зависимости
npm install

# Настройте .env
echo "VITE_API_URL=http://localhost:8000" > .env

# Запустите dev сервер
npm run dev
```

---

## Полезные команды

### Docker Compose

```bash
# Просмотр логов
docker compose logs -f backend
docker compose logs -f frontend

# Перезапуск сервиса
docker compose restart backend

# Вход в контейнер
docker compose exec backend bash

# Очистка всех контейнеров и volume
docker compose down -v
```

### Backend миграции

```bash
# Создать новую миграцию
docker compose run --rm backend alembic revision --autogenerate -m "description"

# Применить миграции
docker compose run --rm backend alembic upgrade head

# Откатить последнюю миграцию
docker compose run --rm backend alembic downgrade -1
```

---

## Troubleshooting

### База данных не подключается

```bash
# Проверьте статус контейнера postgres
docker compose ps postgres

# Посмотрите логи
docker compose logs postgres
```

### Frontend не может подключиться к backend

Убедитесь, что:
- `VITE_API_URL` в frontend/.env указывает на правильный URL
- Backend контейнер запущен: `docker compose ps backend`
- CORS настроен правильно в backend/app/main.py

### Миграции не применяются

```bash
# Проверьте текущую версию миграции
docker compose run --rm backend alembic current

# Посмотрите историю миграций
docker compose run --rm backend alembic history
```

---

## Безопасность перед релизом

1. ✅ Измените все пароли и секреты в .env
2. ✅ Отключите debug mode в backend/app/main.py
3. ✅ Настройте правильные CORS origins
4. ✅ Включите HTTPS (SSL сертификат)
5. ✅ Настройте firewall (ufw)
6. ✅ Ограничьте доступ к порту 5432 (PostgreSQL)
7. ✅ Настройте автоматические бэкапы базы данных

---

## Мониторинг

### Просмотр логов

```bash
# Все логи
docker compose logs -f

# Только backend
docker compose logs -f backend

# Только nginx
docker compose logs -f nginx
```

### Проверка здоровья

```bash
# Health check endpoint
curl http://your-server/api/v1/health
```
