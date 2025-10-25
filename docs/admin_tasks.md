# Admin Tasks Management (HySmartEarn)

You can manage SmartEarn tasks via the Admin API or Admin UI (frontend route `/admin/tasks`).

## API
- GET /api/admin/tasks (admin JWT required)
- POST /api/admin/tasks (admin JWT required) -- body: { id, partner, title, description, reward, link, videoSrc }
- PUT /api/admin/tasks/:id (admin JWT)
- DELETE /api/admin/tasks/:id (admin JWT)

Admin endpoints are protected with JWT (role 'admin') as implemented in `backend/middleware/auth.js`.
Alternatively, supply an API admin key with `COMMISSIONS_ADMIN_API_KEY` if you prefer server-to-server calls.

Tasks are stored in MongoDB `Task` collection. The frontend `/tasks` list will read tasks from DB if present, else fallback to `backend/data/affiliateTasks.json` static file.
