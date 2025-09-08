# Family Tree (React + FastAPI)

This is a minimal full‑stack starter for an interactive family tree.

## Backend (FastAPI)

### Setup
```bash
cd backend
python -m venv .venv && source .venv/bin/activate  # on Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env  # edit DATABASE_URL if you use Postgres
uvicorn main:app --reload
```

- Default uses SQLite (`familytree.db`). For Postgres, set `DATABASE_URL` in `.env`.
- Photos are uploaded to `backend/uploads` and served at `http://localhost:8000/static/<file>`.

### Endpoints
- `POST /api/persons/` create person (set `primary_parent_id` to link as child)
- `GET /api/persons` list people (for dropdowns)
- `PATCH /api/persons/{id}` update person
- `POST /api/persons/{id}/photo` upload a photo
- `POST /api/marriages/` create a couple entry (optionally provide `child_ids` to associate kids)
- `GET /api/tree/{root_id}` get nested tree data for visualization

## Frontend (React + Vite)

### Setup
```bash
cd frontend
npm i
cp .env.example .env
npm run dev
```

- Open the app at `http://localhost:5173`.
- Choose a root person, add new persons, upload photos, and optionally create a couple entry.

## Notes

- **Design choice**: We store one `primary_parent_id` for layout (who the child hangs from in the tree).
- We also record marriages and can associate children to a marriage via `marriage_children` (for both‑parent knowledge).
- You can extend to support two biological parents, divorces, and more complex unions as needed.