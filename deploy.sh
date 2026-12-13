#!/bin/bash

# Скрипт для быстрого деплоя на VPS
# Запуск: bash deploy.sh

set -e

echo "🚀 Начинаем деплой Samurais..."

# Проверка root
if [ "$EUID" -ne 0 ]; then
    echo "❌ Пожалуйста, запустите скрипт от root (sudo)"
    exit 1
fi

# Обновление системы
echo "📦 Обновление системы..."
apt update && apt upgrade -y

# Установка софта
echo "🔧 Установка Docker, Git, UFW..."
apt install -y git curl ufw

# Установка Docker
if ! command -v docker &> /dev/null; then
    echo "🐳 Установка Docker..."
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
else
    echo "✅ Docker уже установлен"
fi

# Проверка docker compose (встроенный в Docker)
if ! docker compose version &> /dev/null; then
    echo "⚠️  Docker compose не найден, устанавливаем отдельно..."
    apt remove docker-compose-plugin -y
    apt install -y docker-compose
else
    echo "✅ Docker compose уже установлен"
fi

# Настройка Firewall
echo "🔒 Настройка Firewall..."
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

# Запрос репозитория
echo ""
echo "📥 Введите URL вашего GitHub репозитория:"
read -p "Например: git@github.com:username/samurais.git или https://github.com/username/samurais.git: " REPO_URL

# Клонирование репозитория
echo "📥 Клонирование репозитория..."
git clone $REPO_URL /opt/samurais
cd /opt/samurais

# Создание .env
if [ ! -f .env ]; then
    echo "📝 Создание .env файла..."
    cp .env.example .env
    echo "⚠️  Пожалуйста, отредактируйте .env файл:"
    echo "   nano /opt/samurais/.env"
    echo ""
    read -p "Нажмите Enter после редактирования .env..."
else
    echo "✅ .env файл уже существует"
fi

# Сборка и запуск
echo "🔨 Сборка и запуск контейнеров..."
docker compose up -d --build

# Применение миграций
echo "🗄️  Применение миграций базы данных..."
docker compose exec -T backend alembic upgrade head

echo ""
echo "✅ Деплой завершён!"
echo ""
echo "📊 Проверьте статус:"
echo "   docker compose ps"
echo ""
echo "📋 Просмотр логов:"
echo "   docker compose logs -f"
echo ""
echo "🌐 Проверьте работу:"
echo "   http://$(curl -s ifconfig.me)"
echo ""
echo "📚 Документация:"
echo "   http://$(curl -s ifconfig.me)/docs"
