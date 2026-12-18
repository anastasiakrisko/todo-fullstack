Застосунок для списків задач: React-клієнт, NestJS API і база даних PostgreSQL.

| Папка / файл | Що це |
| --- | --- |
| `todo-app/` | Frontend: React, TypeScript, Vite |
| `todo-api/` | Backend: NestJS, TypeScript, Prisma |
| `docker-compose.yml` | Запуск PostgreSQL у Docker |

## Що встановити

1. [Node.js](https://nodejs.org) LTS, версія 22.12 або новіша. Перевірка: `node -v`
2. [Docker Desktop](https://www.docker.com/products/docker-desktop/). Перед запуском проєкту відкрийте його й дочекайтеся, поки Docker запрацює.
3. [Visual Studio Code](https://code.visualstudio.com)

## Перший запуск

Розпакуйте архів і відкрийте папку `todo-fullstack` у VS Code (**File → Open Folder**).
Термінал відкривається через меню **Terminal → New Terminal**.

### 1. База даних

У папці `todo-fullstack`:

```bash
docker compose up -d
```

Перевірка: `docker compose ps` показує `todo-postgres` зі станом `healthy`.

### 2. Backend

У тому самому терміналі:

```bash
cd todo-api
copy .env.example .env
npm install
npm run db:migrate
npm run start:dev
```

На macOS і Linux замість `copy` пишіть `cp`.

Коли з'явиться рядок `Swagger: http://localhost:3000/api/docs`, backend працює. Не закривайте цей термінал.

### 3. Frontend

Відкрийте **другий** термінал (кнопка **+**):

```bash
cd todo-app
copy .env.example .env
npm install
npm run dev
```

Відкрийте http://localhost:5173

> `npm install` може повідомити про вразливості (vulnerabilities) в інструментах розробки, зокрема Jest і Prisma CLI.
> Не запускайте `npm audit fix --force`: ця команда змінить версії пакетів і може зламати проєкт.

## Наступні запуски

1. Відкрити Docker Desktop, у папці проєкту виконати `docker compose up -d`
2. `cd todo-api`, потім `npm run start:dev`
3. У другому терміналі `cd todo-app`, потім `npm run dev`

Зупинити сервери: `Ctrl + C`. Зупинити базу: `docker compose down` (дані збережуться).
`docker compose down -v` зупиняє базу і **видаляє всі дані**.

## Як перевірити, що все працює

| Що | Як |
| --- | --- |
| Frontend | http://localhost:5173: створіть список, додайте задачу, перезавантажте сторінку |
| Backend | http://localhost:3000/api/docs: Swagger з усіма запитами |
| База даних | у папці `todo-api`: `npm run db:studio` відкриває таблиці в браузері |
| Unit-тести | у папці `todo-api`: `npm test` |
| e2e-тести | у папці `todo-api`: `npm run test:e2e` (база має бути запущена) |
| Збірка | `npm run build` у кожній з двох папок |

У Swagger для POST, PATCH і DELETE спершу натисніть **Authorize** і введіть `dev-secret-key` (значення `API_KEY` з `todo-api/.env`).

## API

Усі адреси починаються з `http://localhost:3000/api/v1`.

| Метод | Адреса | Дія | Потрібен `x-api-key` |
| --- | --- | --- | --- |
| GET | `/lists` | усі списки | ні |
| POST | `/lists` | створити список | так |
| DELETE | `/lists/:id` | видалити список разом із задачами | так |
| GET | `/todos?page=1&limit=10&status=active&listId=1` | сторінка задач | ні |
| GET | `/todos/:id` | одна задача (з кешем) | ні |
| POST | `/todos` | створити задачу | так |
| PATCH | `/todos/:id` | змінити текст або позначку виконання | так |
| DELETE | `/todos/:id` | видалити задачу | так |

`status` може бути `all`, `active` або `done`. Усі параметри GET `/todos` необов'язкові.

## Якщо щось не працює

| Проблема | Рішення |
| --- | --- |
| `docker: command not found` або `failed to connect to the docker API` | Відкрийте Docker Desktop і зачекайте, поки він запуститься |
| `Помилка у файлі .env` | Немає файлу `todo-api/.env` або в ньому помилка. Порівняйте його з `.env.example` |
| `Немає зв'язку з базою даних` | Виконайте `docker compose up -d` у папці `todo-fullstack` |
| `port is already allocated` (5433) | Змініть `5433` на інший порт у `docker-compose.yml` і в `DATABASE_URL` |
| `EADDRINUSE: 3000` | Порт зайнятий. Змініть `PORT` у `todo-api/.env` і порт у `VITE_API_URL` у `todo-app/.env`, перезапустіть обидва сервери |
| У браузері «Внутрішня помилка сервера» одразу після встановлення | Не застосовано міграції: `npm run db:migrate` |
| «Неправильний або відсутній x-api-key» | `API_KEY` у `todo-api/.env` і `VITE_API_KEY` у `todo-app/.env` мають збігатися. Після зміни перезапустіть сервери |
| PowerShell: `npm.ps1 cannot be loaded` | Оберіть термінал **Command Prompt** (стрілка біля кнопки **+**) |
