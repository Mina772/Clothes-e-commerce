# API Reference

Base URL: `http://localhost:5000/api/v1`

All responses follow a consistent envelope:

```json
{ "success": true, "message": "…", "data": { }, "meta": { "page": 1, "limit": 20, "total": 100, "totalPages": 5 } }
```

Errors:

```json
{ "success": false, "message": "Human readable message", "errors": [ { "path": "email", "message": "Invalid email" } ] }
```

Auth: send the access token as `Authorization: Bearer <token>` (also set as an httpOnly cookie).

---

## Auth — `/auth`

| Method | Path                 | Auth | Description                          |
|--------|----------------------|------|--------------------------------------|
| POST   | `/register`          | –    | Create account, send verify email    |
| POST   | `/login`             | –    | Login, returns access+refresh         |
| POST   | `/refresh`           | cookie/body | Rotate refresh, new access token |
| POST   | `/logout`            | –    | Revoke refresh token                  |
| POST   | `/verify-email`      | –    | `{ token }` verify email              |
| POST   | `/forgot-password`   | –    | `{ email }` send reset link           |
| POST   | `/reset-password`    | –    | `{ token, password }`                 |
| GET    | `/me`                | user | Current user profile                  |
| POST   | `/change-password`   | user | `{ currentPassword, newPassword }`    |

## Users — `/users` (admin)

| Method | Path            | Auth  | Description               |
|--------|-----------------|-------|---------------------------|
| GET    | `/`             | admin | List users (search/page)  |
| PATCH  | `/:id/role`     | admin | `{ role }` update role    |
| PATCH  | `/:id/status`   | admin | Toggle active/blocked     |
| GET    | `/me/addresses` | user  | List saved addresses      |
| POST   | `/me/addresses` | user  | Add address               |

## Products — `/products`

| Method | Path                    | Auth          | Description                       |
|--------|-------------------------|---------------|-----------------------------------|
| GET    | `/`                     | optional      | List (filter/sort/search/paginate)|
| GET    | `/featured`             | –             | Featured products                 |
| GET    | `/:idOrSlug`            | –             | Product detail                    |
| GET    | `/:productId/reviews`   | –             | Product reviews                   |
| POST   | `/`                     | admin/manager | Create product                    |
| PATCH  | `/:id`                  | admin/manager | Update product                    |
| DELETE | `/:id`                  | admin/manager | Delete product                    |
| POST   | `/:id/images`           | admin/manager | Upload images (multipart, Cloudinary) |

Query params for list: `page, limit, sort, search, category, brand, gender, minPrice, maxPrice, size, color, inStock`.

## Categories — `/categories` · Brands — `/brands`
`GET /` (list), `GET /:idOrSlug`; `POST/PATCH/DELETE` for admin/manager.

## Cart — `/cart` (user)

| Method | Path              | Description                     |
|--------|-------------------|---------------------------------|
| GET    | `/`               | Get current cart                |
| POST   | `/items`          | `{ productId, sku, quantity }`  |
| PATCH  | `/items/:itemId`  | `{ quantity }`                  |
| DELETE | `/items/:itemId`  | Remove item                     |
| DELETE | `/`               | Clear cart                      |
| POST   | `/coupon`         | `{ code }` apply coupon         |
| DELETE | `/coupon`         | Remove coupon                   |

## Orders — `/orders` (user + admin)

| Method | Path                       | Auth          | Description                    |
|--------|----------------------------|---------------|--------------------------------|
| POST   | `/`                        | user          | Create order from cart         |
| GET    | `/`                        | user          | My orders (paginated)          |
| GET    | `/:id`                     | user          | Order detail                   |
| POST   | `/:id/cancel`              | user          | Cancel (pending/confirmed)     |
| POST   | `/:id/pay/stripe-intent`   | user          | Create Stripe PaymentIntent    |
| POST   | `/:id/pay/confirm`         | user          | Confirm payment                |
| GET    | `/admin/all`               | admin/manager | All orders (filter/paginate)   |
| PATCH  | `/:id/status`              | admin/manager | `{ status, note, tracking }`   |

## Coupons — `/coupons` (admin) · Reviews — `/reviews` · Wishlist — `/wishlist` · Notifications — `/notifications`

- Coupons: `GET /`, `POST /`, `DELETE /:id` (admin).
- Reviews: `POST /` create, `PATCH /:id`, `DELETE /:id` (owner/admin).
- Wishlist: `GET /`, `POST /toggle` `{ productId }`.
- Notifications: `GET /`, `PATCH /:id/read`, `PATCH /read-all`.

## Admin — `/admin` (admin/manager)

| Method | Path                        | Description                 |
|--------|-----------------------------|-----------------------------|
| GET    | `/dashboard`                | KPI metrics                 |
| GET    | `/analytics/sales?days=30`  | Revenue time series         |
| GET    | `/analytics/top-products`   | Best sellers                |

## Health

`GET /health` → `{ status: "ok", uptime, timestamp }` (outside the versioned prefix).
