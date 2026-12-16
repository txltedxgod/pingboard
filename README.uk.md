# pingboard

[English](README.md) · [Українська](README.uk.md)

Дошка присутності команди в реальному часі на **FastAPI**, **SQLite (асинхронний SQLAlchemy)** та **Server-Sent Events (SSE)**.

---

## Можливості

- Миттєве оновлення статусів у всіх підключених клієнтів через `GET /api/events` (SSE).
- Додавання учасника, зміна статусу (`available`, `busy`, `away`, `meeting`, `offline`), текстове повідомлення та вихід із дошки (`DELETE /api/members/{id}`).
- Світла монохромна тема за замовчуванням із перемикачем темної теми та локалізацією EN/UK у `localStorage`.
- Повноцінні стани завантаження, порожньої дошки, помилок валідації та перепідключення SSE.

## Швидкий старт

```bash
pip install -r requirements.txt
uvicorn main:app --reload
```

Відкрийте `http://127.0.0.1:8000` у браузері.

### Docker

```bash
docker build -t pingboard .
docker run --rm -p 8000:8000 pingboard
```

## Ендпоїнти API

- `GET /health` — Перевірка стану сервісу
- `GET /api/members` — Список учасників дошки
- `POST /api/members` — Додати учасника (`name`, `avatar`)
- `PUT /api/members/{id}/status` — Оновити статус та повідомлення
- `DELETE /api/members/{id}` — Видалити учасника з дошки
- `GET /api/events` — SSE-потік оновлень дошки

## Тестування

```bash
pip install -r requirements.txt pytest httpx
pytest -v tests/
```

## Ліцензія

[MIT](LICENSE)
