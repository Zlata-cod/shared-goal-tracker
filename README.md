# Shared Goal Tracker — «Копилка на общую цель»

Серверная часть и веб-документация для приложения учёта совместных взносов.

## Сценарии

1. **Взносы.** Участники вносят суммы в общую копилку: POST /api/participants, POST /api/contributions.
2. **Прогресс и доли.** Сервер считает общую сумму, оставшуюся до цели, процент выполнения и долю каждого участника: GET /api/summary.

## Стек

- Node.js 20, TypeScript, Express
- Тесты: Vitest + Supertest
- Линт: ESLint 9
- Документация: OpenAPI 3.0 + Swagger UI
- CI/CD: GitHub Actions, Docker, GitHub Pages, ghcr.io

## Docker

Образ: ghcr.io/zlata-cod/shared-goal-tracker:latest

Запуск локально:

    docker run --rm -p 3000:3000 ghcr.io/zlata-cod/shared-goal-tracker:latest

Проверка:

    curl http://localhost:3000/api/health
    # {"status":"ok"}

## Документация

Swagger UI: https://zlata-cod.github.io/shared-goal-tracker/

## Локальная разработка

    npm ci
    npm run build
    npm test
    npm run lint
    npm start

## Пайплайны

- .github/workflows/ci.yml — при Pull Request запускаются две независимые проверки: Tests и Lint.
- .github/workflows/deploy.yml — при push в main (или merge PR): собирается Docker-образ и публикуется в ghcr.io (доступен для скачивания без авторизации); папка docs/ публикуется в GitHub Pages как Swagger UI.





