# pingboard

[English](README.md) · [Українська](README.uk.md)

[![CI](https://github.com/txltedxgod/pingboard/actions/workflows/ci.yml/badge.svg)](https://github.com/txltedxgod/pingboard/actions/workflows/ci.yml)
![License: MIT](https://img.shields.io/badge/License-MIT-3DA639.svg)

Дошка присутності команди в реальному часі на **FastAPI**, **SQLite (асинхронний SQLAlchemy)** та **Server-Sent Events (SSE)**.

## Ключові особливості

- **Чітка структура на Python** — основні компоненти зосереджені в `Dockerfile`.
- **Автоматична перевірка** — локальні тести та GitHub Actions CI.
- **HTTP API** — надає `7` маршрутів, зокрема `GET /health`.

---

## Архітектура

```mermaid
flowchart LR
    CLI[Клієнт / HTTP] --> API[FastAPI / Точка входу]
    API --> SVC[Основна логіка та сховище]
```

## Структура проєкту

```text
Dockerfile
docker-compose.yml
events.py
main.py
models.py
pyproject.toml
requirements-dev.txt
requirements.txt
static/ (app.js, index.html, style.css)
tests/ (test_pingboard.py)
```

## Швидкий старт

```bash
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

### Docker Compose

```bash
docker compose up --build
```

## Ендпоїнти API

- `GET /health`
- `GET /`
- `POST /api/members`
- `GET /api/members`
- `PUT /api/members/{member_id}/status`
- `DELETE /api/members/{member_id}`
- `GET /api/events`

## Тестування

```bash
ruff check .
pytest -v tests/
```

## Ліцензія

[MIT](LICENSE)
