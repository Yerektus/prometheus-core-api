# Prometheus Core API

REST API системы мониторинга пожарных датчиков. Хранит объекты, датчики и их показания: температуру, влажность и концентрацию газа. Веб-интерфейс: [prometheus-client](https://github.com/Yerektus/prometheus-client).

## Возможности

- Регистрация и вход по JWT, доступ по ролям.
- Управление пользователями, ролями, объектами и датчиками.
- Приём и выдача показаний датчиков.
- Миграции базы данных.

## Стек

NestJS 11, TypeScript, PostgreSQL, TypeORM, Passport и JWT, class-validator.

## Запуск

Создайте `.env`:

```env
APP_PORT=8080
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=prometheus
JWT_SECRET=your_secret
```

```bash
npm install
npm run migration:run
npm run start:dev      # http://localhost:8080/api
```

## Запуск в Docker

Скопируйте пример переменных окружения и при необходимости измените значения:

```bash
cp .env.example .env
docker compose up --build
```

API будет доступно по адресу `http://localhost:8080/api`, PostgreSQL — на `localhost:5432`, Loki — на `localhost:3100`, Prometheus — на `http://localhost:9090`, Grafana — на `http://localhost:3000`. Порты опубликованы только на локальном компьютере. Остановить контейнеры можно командой `docker compose down`; данные PostgreSQL, Loki, Prometheus и Grafana сохраняются в Docker volumes.

Compose не запускает миграции автоматически. Не используйте значения из `.env.example` в production.

## Promtail

Конфигурация [config/promtail.yaml](config/promtail.yaml) читает Docker JSON-логи из `/var/lib/docker/containers` и отправляет их в Loki. Укажи доступный Promtail адресу Loki в `LOKI_URL` из `.env`; при запуске включи подстановку переменных (`-config.expand-env=true`) и смонтируй Docker logs read-only в тот же путь, а также постоянный volume для `/var/lib/promtail`.

Loki настроен в [config/loki.yaml](config/loki.yaml), запускается через Compose и сохраняет данные в Docker volume `loki_data`. Внутри Docker-сети Promtail должен отправлять логи на `http://loki:3100/loki/api/v1/push`. Compose пока запускает только Loki; Promtail нужно запускать отдельно и подключить к той же Docker-сети.

Эта конфигурация Promtail рассчитана на Docker Engine с `json-file` логированием.

> Promtail завершил поддержку 2 марта 2026 года. Для новых production-развёртываний Grafana рекомендует Grafana Alloy.

## Prometheus

Конфигурация [config/prometheus.yaml](config/prometheus.yaml) запускается через Compose. Prometheus собирает собственные метрики, метрики Loki и метрики API с endpoint `/api/metrics`.

## Grafana

Источники Prometheus и Loki автоматически настраиваются из [datasources.yaml](config/grafana/provisioning/datasources/datasources.yaml). Для входа используй логин `GRAFANA_ADMIN_USER` и пароль `GRAFANA_ADMIN_PASSWORD` из `.env`.

## API

Все адреса начинаются с `/api/v1`.

| Раздел | Адрес | Что делает |
|---|---|---|
| Авторизация | `/auth/register`, `/auth/login` | Регистрация и вход |
| Пользователи | `/users` | Профиль, поиск, изменение, удаление |
| Роли | `/roles` | Управление ролями |
| Объекты | `/locations` | Адреса, где стоят датчики |
| Датчики | `/fire_sensors` | Датчики и их показания |
| Показания | `/sensor_readings` | Приём и просмотр показаний |

## Архитектура

Каждый модуль разделён на слои: `presenter` (контроллеры), `domain` (бизнес-логика), `data` (работа с базой). Подробнее в [ARCHITECTURE.md](ARCHITECTURE.md).
