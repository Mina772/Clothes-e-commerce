# Architecture

## Overview

Fashion Store follows a classic **three-tier MERN architecture** with a clear separation between
the presentation layer (React SPA), the application layer (Express REST API), and the data layer
(MongoDB). Everything is JavaScript — CommonJS on the server, ES Modules on the client.

```
┌──────────────────────────┐        HTTPS / JSON        ┌──────────────────────────┐
│   React 19 SPA (Vite)     │  ───────────────────────▶ │   Express REST API        │
│   Redux Toolkit + RQuery  │  ◀───────────────────────  │   /api/v1                 │
│   Tailwind + Framer       │        httpOnly cookies    │   Controllers/Services    │
└──────────────────────────┘                            └────────────┬─────────────┘
                                                                       │ Mongoose
                                                              ┌────────▼─────────┐
                                                              │     MongoDB       │
                                                              └───────────────────┘
```

## Backend layering

```
routes → middleware (auth, validate, authorize, rateLimit) → controllers → models → MongoDB
                                   │
                                   └── utils (ApiResponse, ApiError, token, email, apiFeatures)
```

- **Routes** (`src/routes/v1`) — thin, declare the surface and attach middleware.
- **Middleware** — `authenticate`, `authorize(roles)` / `requirePermissions`, `validate(zodSchema)`,
  `rateLimiter`, `error`, `notFound`, `upload`, `sanitize`.
- **Controllers** — request orchestration + business logic, wrapped in `catchAsync`.
- **Models** — Mongoose schemas with indexes, virtuals, statics and instance methods.
- **Utils** — cross-cutting helpers: standardized `ApiResponse`/`ApiError`, JWT token helpers,
  Nodemailer email, `apiFeatures` (filter/sort/paginate), cookie helpers, logger.

### Cross-cutting concerns
- **Validation** — Zod schemas per resource, executed by a single `validate` middleware.
- **Errors** — every controller uses `catchAsync`; a global error handler normalizes Mongoose,
  JWT, and Zod errors into a consistent JSON envelope.
- **Responses** — `success(res, { message, data, meta })` and `paginate(...)` keep the API uniform.

## Authentication & sessions

- **Access token** (JWT, 15 min) — sent as `Authorization: Bearer` and as an httpOnly cookie.
- **Refresh token** (JWT, 7 days) — stored hashed in `User.refreshTokens[]`, rotated on every
  refresh, and revoked on logout / password change / reset.
- `passwordChangedAt` invalidates access tokens issued before a password change.
- The client's Axios instance transparently refreshes expired access tokens via a request queue.

## RBAC

Roles: `customer < manager < admin`. Permissions are declared in `server/src/config/rbac.js`
(`ROLE_PERMISSIONS`, admin = wildcard `*`). Route guards: `authorize(...roles)` and
`requirePermissions(...perms)`. The frontend mirrors role checks via `selectIsAdmin`.

## Frontend architecture

- **State**: Redux Toolkit for auth/session + UI (theme, menu); **React Query** for all server
  state (products, cart, orders, admin data) with caching, pagination (`keepPreviousData`) and
  invalidation.
- **Data access**: a single Axios client (`lib/axios.js`) with interceptors for auth + refresh.
- **Routing**: `createBrowserRouter` with lazy-loaded routes (code splitting), `ProtectedRoute`
  and `RoleRoute` guards, and a route-level error element.
- **Forms**: React Hook Form + Zod resolver.
- **Design system**: Tailwind (`.btn`, `.input`, `.card`, `.skeleton`) with class-based dark mode;
  Framer Motion for animation; skeletons and toasts for feedback.

## Business logic highlights

- **Stock safety**: orders decrement variant stock atomically with a `$gte` guard
  (`Product.updateOne`), and roll back on failure — safe on standalone MongoDB without transactions.
- **Pricing**: `subtotal → discount (coupon) → shipping (free ≥ $100 else $9.99) → tax (8%) → total`.
  Computed server-side and mirrored in the checkout UI.
- **Coupons**: `Coupon.evaluate(subtotal, userId)` enforces min-order, max-discount cap, global and
  per-user usage limits, active window.

## Performance

Lazy loading + route-based code splitting, Vite manual chunks, React Query caching, DB indexes
(text + compound), gzip compression, immutable caching of hashed assets via NGINX, memoized selectors.
