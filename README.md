# Nexus Website

Professional split architecture:

- `frontend/` - React + Vite application with modular SCSS.
- `backend/` - Node HTTP API/server for CMS, auth, proxying, and static files.

## Development

From PowerShell or Command Prompt, first go to the project folder:

```powershell
cd "C:\Users\katwa\OneDrive\Desktop\nexus web remake"
```

Then run:

```powershell
npm.cmd run dev
```

Or run the included launcher from this folder:

```powershell
.\dev.cmd
```

If you use Git Bash:

```bash
cd ~/OneDrive/Desktop/"nexus web remake"
npm run dev
```

Install frontend dependencies first:

```bash
npm --prefix frontend install
```

Run backend:

```bash
npm run dev:backend
```

Run frontend dev server:

```bash
npm run dev:frontend
```

Backend: `http://localhost:5173`

Frontend: `http://localhost:5174`

Admin: `http://localhost:5174/admin`

Default local admin credentials:

- Username: `admin`
- Password: `nexus-admin`

Set `ADMIN_USER` and `ADMIN_PASSWORD` in the backend environment for production.
