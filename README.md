# Prometheus Core API

REST API для системы мониторинга пожарных датчиков. API хранит объекты, датчики и показания температуры, влажности и концентрации газа. Веб-клиент: [prometheus-client](https://github.com/Yerektus/prometheus-client).

## Возможности

- Регистрация и авторизация пользователей с JWT и ролями.
- Управление пользователями, ролями, объектами и датчиками.
- Приём и просмотр показаний датчиков.
- Миграции схемы PostgreSQL.
- Метрики API для Prometheus и сбор Docker-логов в Loki через Grafana Alloy.

## Технологии

- NestJS 11 и TypeScript
- PostgreSQL и TypeORM
- Passport, JWT и class-validator
- Prometheus, Loki, Grafana и Grafana Alloy
- Docker Compose

## Быстрый запуск

Нужны Docker и Docker Compose. Если файла `.env` ещё нет, скопируйте пример:

```bash
cp .env.example .env
```

Укажите свои значения для `DB_PASSWORD`, `JWT_SECRET` и `GRAFANA_ADMIN_PASSWORD`. Не публикуйте `.env` и не используйте примерные значения в production.

Запустите стек:

```bash
docker compose up --build -d
docker compose ps
```

Compose запускает PostgreSQL, API, Loki, Prometheus, Grafana и Grafana Alloy. Миграции базы автоматически не выполняются. После запуска сервисов выполните миграции с хоста:

```bash
npm ci
npm run migration:run
```

## Сервисы

| Сервис | Адрес | Примечание |
|---|---|---|
| API | `http://localhost:8080/api` | REST API |
| Метрики API | `http://localhost:8080/api/metrics` | Формат Prometheus |
| Grafana | `http://localhost:3000` | Учётные данные из `GRAFANA_ADMIN_USER` и `GRAFANA_ADMIN_PASSWORD` |
| Prometheus | `http://localhost:9090` | Собирает метрики API, Loki и самого Prometheus |
| Loki | `http://localhost:3100` | Приём и хранение логов |
| Alloy | `http://localhost:12345` | Сбор логов контейнеров `api` и `db` |
| PostgreSQL | `localhost:5432` | Порт доступен только с локального компьютера |

Все опубликованные порты привязаны к localhost. Grafana автоматически получает источники Prometheus и Loki из [datasources.yaml](config/grafana/provisioning/datasources/datasources.yaml). Prometheus настроен в [config/prometheus.yaml](config/prometheus.yaml), Loki — в [config/loki.yaml](config/loki.yaml), а Alloy — в [config/alloy.alloy](config/alloy.alloy).

Alloy подключается к Docker socket для обнаружения контейнеров и чтения их логов. Доступ к Docker socket фактически даёт контроль над Docker daemon, поэтому используйте этот Compose только на доверенной машине.

Остановить контейнеры, сохранив данные в Docker volumes:

```bash
docker compose down
```

Не добавляйте `-v`, если хотите сохранить данные PostgreSQL, Loki, Prometheus, Grafana и Alloy.

## Локальная разработка

Для запуска API на хосте используйте PostgreSQL из Compose:

```bash
docker compose up -d db
npm ci
npm run migration:run
npm run start:dev
```

Локальный API будет доступен по адресу `http://localhost:8080/api`. В `.env` для локального запуска задайте `DB_HOST=localhost`; внутри Compose API использует имя сервиса `db`.

Полезные команды:

```bash
npm run build
npm test -- --runInBand
docker compose logs -f api alloy
```

## API

Основные маршруты начинаются с `/api/v1`.

| Раздел | Маршруты | Назначение |
|---|---|---|
| Авторизация | `/auth/register`, `/auth/login` | Регистрация и вход |
| Пользователи | `/users` | Профили и управление пользователями |
| Роли | `/roles` | Управление ролями |
| Объекты | `/locations` | Объекты установки датчиков |
| Датчики | `/fire_sensors` | Управление датчиками |
| Показания | `/sensor_readings` | Приём и просмотр показаний |

`/api/metrics` публикует метрики HTTP-запросов и процесса Node.js.

## Архитектура

Модули разделены на `presenter` (контроллеры), `domain` (бизнес-логика) и `data` (доступ к данным). Подробнее — в [ARCHITECTURE.md](ARCHITECTURE.md).
