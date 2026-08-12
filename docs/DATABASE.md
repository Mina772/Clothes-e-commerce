# Database Design & ER Diagram

MongoDB (Mongoose). Collections model a fashion catalog with variant-level inventory, carts,
orders, coupons, reviews, wishlists and notifications.

## ER diagram

```
┌──────────────┐        ┌──────────────┐        ┌──────────────┐
│    User      │        │   Category   │◀───┐   │    Brand     │
│──────────────│        │──────────────│    │   │──────────────│
│ _id          │        │ _id          │    │   │ _id          │
│ name         │        │ name, slug   │    │   │ name, slug   │
│ email (uniq) │        │ parent ──────┼────┘   │ logo         │
│ password     │        └──────┬───────┘        └──────┬───────┘
│ role         │               │                        │
│ addresses[]  │               │  category              │ brand
│ refreshTokens│               ▼                        ▼
└──────┬───────┘        ┌───────────────────────────────────┐
       │ user           │            Product                 │
       │                │───────────────────────────────────│
       │                │ _id, title, slug, description      │
       │                │ basePrice, gender, images[]        │
       │                │ variants[] { sku,size,color,       │
       │                │   stock, price }                   │
       │                │ ratingsAverage, ratingsCount       │
       │                │ soldCount, isActive, isFeatured    │
       │                └───────┬─────────────┬──────────────┘
       │                        │ product     │ product
       │        ┌───────────────▼──┐     ┌────▼─────────┐
       │        │     Review       │     │  Wishlist    │
       │        │──────────────────│     │──────────────│
       ├───────▶│ user, product    │◀────┤ user         │
       │        │ rating, comment  │     │ products[]   │
       │        └──────────────────┘     └──────────────┘
       │
       │        ┌──────────────┐          ┌──────────────┐
       ├───────▶│    Cart      │          │   Coupon     │
       │        │──────────────│          │──────────────│
       │        │ user (uniq)  │   code   │ code (uniq)  │
       │        │ items[] {    │◀─────────│ type, value  │
       │        │  product,sku,│          │ minOrderAmt  │
       │        │  qty, price} │          │ maxDiscount  │
       │        │ coupon ──────┼─────────▶│ usageLimit   │
       │        └──────────────┘          │ perUserLimit │
       │                                  │ usedBy[]     │
       │        ┌──────────────┐          └──────────────┘
       ├───────▶│    Order     │
       │        │──────────────│
       │        │ orderNumber  │
       │        │ user         │
       │        │ items[] {product,sku,title,size,color,price,qty,image}
       │        │ pricing {subtotal,discount,shipping,tax,total}
       │        │ shippingAddress, paymentMethod, paymentStatus
       │        │ status, statusHistory[], tracking
       │        └──────────────┘
       │
       │        ┌──────────────┐
       └───────▶│ Notification │
                │ user, type,  │
                │ title, body, │
                │ read         │
                └──────────────┘
```

## Collections & key fields

### users
- `email` (unique, indexed), `password` (bcrypt), `role` (`customer|manager|admin`)
- `isActive`, `isEmailVerified`, `passwordChangedAt`
- `addresses[]` (fullName, phone, line1, line2, city, state, postalCode, country, isDefault)
- `refreshTokens[]` (hashed token + expiry) for rotation/revocation
- Methods: `comparePassword`, `changedPasswordAfter`, token helpers

### products
- `title`, `slug` (unique), `description`, `basePrice`, `gender`, `images[]`
- `variants[]` — embedded `{ sku (unique), size, color, stock, price? }`
- Virtuals: `finalPrice`, `totalStock`, `inStock`
- `ratingsAverage`, `ratingsCount`, `soldCount`, `isActive`, `isFeatured`
- Indexes: text index on `title`/`description`; compound on `category`,`brand`,`gender`,`basePrice`

### categories / brands
- `name`, `slug` (unique), `image`/`logo`, `isActive`; category has optional `parent` (self-ref)

### carts
- One per user (`user` unique). `items[]` snapshot price; optional applied `coupon`.

### coupons
- `code` (unique, upper), `type` (`percentage|fixed`), `value`, `minOrderAmount`,
  `maxDiscount`, `usageLimit`, `perUserLimit`, `usedCount`, `usedBy[]`, `expiresAt`, `isActive`
- Static `evaluate(subtotal, userId)` → `{ valid, reason, discount }`

### orders
- `orderNumber` (unique, human-readable), `user`, `items[]` (denormalized snapshot)
- `pricing` (subtotal, discount, shipping, tax, total)
- `shippingAddress`, `paymentMethod` (`cod|stripe|paypal`), `paymentStatus`, `transactionId`
- `status` (`pending→confirmed→processing→shipped→delivered` / `cancelled` / `returned`)
- `statusHistory[]` (status, at, note), `tracking` (carrier, trackingNumber)

### reviews
- `user` + `product` (compound unique — one review per user per product), `rating`, `comment`
- Post-save hook recomputes product `ratingsAverage`/`ratingsCount`

### wishlists
- One per user; `products[]` references. `notifications` per user with `read` flag.

## Indexing strategy
- Unique: `users.email`, `products.slug`, `variants.sku`, `coupons.code`, `orders.orderNumber`
- Text: `products` title+description for search
- Compound: product filters, `orders.user + createdAt`, `reviews.user + product`
