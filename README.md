# Employee Management CRUD

Basic employee dashboard built with **FastAPI**, **MySQL**, and a simple HTML frontend.

## Features

- Create, read, update, and delete employees
- Dashboard with search and summary counts
- Auto-generated API docs at `/docs`

## Project structure

```
app/
  config.py          # Settings from .env
  database.py        # SQLAlchemy engine & session
  main.py            # FastAPI entry point
  models/            # ORM models
  schemas/           # Pydantic request/response schemas
  crud/              # Database operations
  routers/           # API routes
frontend/            # Dashboard UI
```

## Setup

1. Create and activate the virtual environment:

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

2. Copy `.env.example` to `.env` and set your MySQL password:

```bash
cp .env.example .env
```

3. Create the MySQL database:

```bash
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS employee_db;"
```

4. Run the app:

```bash
source venv/bin/activate
uvicorn app.main:app --reload
```

5. Open:

- Dashboard: http://127.0.0.1:8000/
- Swagger docs: http://127.0.0.1:8000/docs

## API endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/employees/` | List employees |
| GET | `/api/employees/{id}` | Get one employee |
| POST | `/api/employees/` | Create employee |
| PUT | `/api/employees/{id}` | Update employee |
| DELETE | `/api/employees/{id}` | Delete employee |
| GET | `/api/health` | Health check |
