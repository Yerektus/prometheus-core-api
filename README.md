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

API будет доступно по адресу `http://localhost:8080/api`, PostgreSQL — на `localhost:5432`. Оба сервиса доступны только с локального компьютера. Остановить контейнеры можно командой `docker compose down`; данные PostgreSQL сохраняются в Docker volume.

Compose не запускает миграции автоматически. Не используйте значения из `.env.example` в production.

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
