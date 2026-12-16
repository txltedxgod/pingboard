# pingboard

[English](README.md) · [Українська](README.uk.md)

Real-time team presence board powered by **FastAPI**, **SQLite (SQLAlchemy async)**, and **Server-Sent Events (SSE)**.

---

## Features

- Live presence updates across connected clients via `GET /api/events` (SSE).
- Member check-in, status updates (`available`, `busy`, `away`, `meeting`, `offline`), custom status messages, and board removal (`DELETE /api/members/{id}`).
- Monochrome light theme by default with dark theme toggle and EN/UK localization persisted in `localStorage`.
- Empty, loading, validation, and SSE reconnection states.

## Quick Start

```bash
pip install -r requirements.txt
uvicorn main:app --reload
```

Open `http://127.0.0.1:8000` in your browser.

### Docker

```bash
docker build -t pingboard .
docker run --rm -p 8000:8000 pingboard
```

## API Endpoints

- `GET /health` — Health check
- `GET /api/members` — List board members
- `POST /api/members` — Add member (`name`, `avatar`)
- `PUT /api/members/{id}/status` — Update member status & message
- `DELETE /api/members/{id}` — Remove member from board
- `GET /api/events` — SSE stream of board updates

## Testing

```bash
pip install -r requirements.txt pytest httpx
pytest -v tests/
```

## License

[MIT](LICENSE)
