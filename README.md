# pingboard

[English](README.md) · [Українська](README.uk.md)

[![CI](https://github.com/txltedxgod/pingboard/actions/workflows/ci.yml/badge.svg)](https://github.com/txltedxgod/pingboard/actions/workflows/ci.yml)
![License: MIT](https://img.shields.io/badge/License-MIT-3DA639.svg)

Real-time team presence board powered by **FastAPI**, **SQLite (SQLAlchemy async)**, and **Server-Sent Events (SSE)**.

## Highlights

- **Focused Python codebase** — structured around `Dockerfile`.
- **Automated verification** — includes local checks and GitHub Actions CI.
- **HTTP API** — exposes `7` documented route(s) including `GET /health`.

---

## Architecture

```mermaid
flowchart LR
    CLI[Client / HTTP] --> API[FastAPI / App Entrypoint]
    API --> SVC[Core Logic & Storage]
```

## Project layout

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

## Quick start

```bash
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

### Docker Compose

```bash
docker compose up --build
```

## API endpoints

- `GET /health`
- `GET /`
- `POST /api/members`
- `GET /api/members`
- `PUT /api/members/{member_id}/status`
- `DELETE /api/members/{member_id}`
- `GET /api/events`

## Testing

```bash
ruff check .
pytest -v tests/
```

## License

[MIT](LICENSE)
