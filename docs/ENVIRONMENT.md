# Environment Variables

Copy the example files and fill in real values:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

## Server (`server/.env`)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NODE_ENV` | – | `development` | `development` / `production` / `test` |
| `PORT` | – | `5000` | API port |
| `API_PREFIX` | – | `/api/v1` | Base path for all routes |
| `CLIENT_URL` | – | `http://localhost:5173` | Allowed CORS origin (credentials) |
| `MONGO_URI` | **yes** | `mongodb://127.0.0.1:27017/fashion_ecommerce` | Mongo connection string |
| `JWT_ACCESS_SECRET` | **yes** | – | Access token secret (≥ 32 chars) |
| `JWT_ACCESS_EXPIRES` | – | `15m` | Access token TTL |
| `JWT_REFRESH_SECRET` | **yes** | – | Refresh token secret (≥ 32 chars) |
| `JWT_REFRESH_EXPIRES` | – | `7d` | Refresh token TTL |
| `JWT_RESET_SECRET` | – | – | Password-reset token secret |
| `JWT_VERIFY_SECRET` | – | – | Email-verification token secret |
| `COOKIE_SECRET` | – | – | Cookie signing secret |
| `COOKIE_SECURE` | – | `false` | `true` in production (HTTPS) |
| `CLOUDINARY_CLOUD_NAME` | – | – | Cloudinary account (image uploads) |
| `CLOUDINARY_API_KEY` | – | – | Cloudinary key |
| `CLOUDINARY_API_SECRET` | – | – | Cloudinary secret |
| `SMTP_HOST` | – | – | SMTP server (email) |
| `SMTP_PORT` | – | `2525` | SMTP port |
| `SMTP_USER` / `SMTP_PASS` | – | – | SMTP credentials |
| `EMAIL_FROM` | – | `Fashion Store <no-reply@fashionstore.com>` | From header |
| `RATE_LIMIT_WINDOW_MS` | – | `900000` | Rate-limit window (15 min) |
| `RATE_LIMIT_MAX` | – | `300` | Max requests per window per IP |
| `STRIPE_SECRET_KEY` | – | – | Enables real Stripe intents when set |
| `STRIPE_WEBHOOK_SECRET` | – | – | Stripe webhook signature secret |

> The app **fails fast at boot** if a required (`MONGO_URI`, JWT access/refresh secrets) variable is
> missing in production.

## Client (`client/.env`)

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_URL` | `/api/v1` | API base; in dev, Vite proxies `/api` → `:5000` |
| `VITE_APP_NAME` | `Fashion Store` | Display name |
| `VITE_STRIPE_PUBLIC_KEY` | – | Public Stripe key (optional) |
| `VITE_PAYPAL_CLIENT_ID` | – | PayPal client id (optional) |

> Only `VITE_`-prefixed variables are exposed to the browser bundle. Never put secrets here.
