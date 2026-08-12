# Deployment Guide

## Options

1. **Docker Compose** (recommended for a single VM) — bundles MongoDB, API, and NGINX-served client.
2. **Managed split** — API on a Node host (Render/Railway/Fly/EC2), client on static hosting
   (Netlify/Vercel/S3+CloudFront), MongoDB on Atlas.

---

## 1. Docker Compose

```bash
# From the repo root
export JWT_ACCESS_SECRET="$(openssl rand -hex 32)"
export JWT_REFRESH_SECRET="$(openssl rand -hex 32)"
export JWT_RESET_SECRET="$(openssl rand -hex 32)"
export JWT_VERIFY_SECRET="$(openssl rand -hex 32)"
export COOKIE_SECRET="$(openssl rand -hex 32)"

docker compose up -d --build
docker compose exec server npm run seed     # optional: demo data
```

Services:
- `client` → `http://localhost:8080` (NGINX serves the SPA and proxies `/api` to the server)
- `server` → `http://localhost:5000`
- `mongo`  → internal, volume-persisted at `mongo_data`

Put a TLS-terminating reverse proxy (Caddy/Traefik/NGINX) or a cloud load balancer in front for HTTPS,
then set `COOKIE_SECURE=true` and `CLIENT_URL` to your public origin.

---

## 2. Managed split deployment

### Backend (Node host)
1. Set all env vars from [`ENVIRONMENT.md`](ENVIRONMENT.md) (`MONGO_URI` → Atlas, strong JWT secrets,
   `NODE_ENV=production`, `COOKIE_SECURE=true`, `CLIENT_URL=https://yourapp.com`).
2. Build/run: `npm ci && node src/server.js` (or `npm start`).
3. Health check path: `/health`.

### Frontend (static host)
1. Set `VITE_API_URL=https://api.yourapp.com/api/v1`.
2. `npm ci && npm run build` → deploy the `dist/` folder.
3. Configure SPA fallback to `index.html` for client-side routing.

### Database
- MongoDB Atlas M10+ for production; enable IP allow-list, TLS, and automated backups.
- Indexes are declared in the models and created on connect.

---

## Production checklist

- [ ] Unique, 32+ char secrets for every JWT/cookie secret
- [ ] `NODE_ENV=production`, `COOKIE_SECURE=true`, HTTPS everywhere
- [ ] `CLIENT_URL` set to the exact browser origin (CORS credentials)
- [ ] MongoDB Atlas with backups + network restrictions
- [ ] Cloudinary + SMTP credentials configured (uploads & email)
- [ ] Rate limits tuned (`RATE_LIMIT_*`)
- [ ] Reverse proxy sets forwarded headers; `app.set('trust proxy', 1)` behind LB
- [ ] Log aggregation + uptime monitoring on `/health`
- [ ] Run `npm run seed` only once (or with an admin-only bootstrap)

---

## CI/CD suggestion

```
lint → test (server Jest) → build client → build & push Docker images → deploy
```

A minimal GitHub Actions pipeline: install deps, `npm --prefix server test`,
`npm --prefix client run build`, then `docker build` + push to your registry and deploy.
