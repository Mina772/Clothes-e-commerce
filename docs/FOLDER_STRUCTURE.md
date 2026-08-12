# Folder Structure

```
shop/
├── package.json                 # root scripts (install:all, dev, seed, docker…)
├── docker-compose.yml           # prod stack: mongo + server + nginx client
├── docker-compose.dev.yml       # dev stack with hot reload
├── README.md
├── docs/                        # ARCHITECTURE, API, DATABASE, ENVIRONMENT, DEPLOYMENT, FOLDER_STRUCTURE
│
├── server/                      # ── Express REST API (CommonJS) ──
│   ├── package.json
│   ├── .env.example
│   ├── Dockerfile / Dockerfile.dev
│   ├── nodemon.json / jest.config.js / .eslintrc.json
│   ├── tests/                   # setup.js, auth.test.js, product.test.js (Jest + supertest)
│   └── src/
│       ├── app.js               # express app (helmet, cors, compression, sanitize, routes)
│       ├── server.js            # bootstrap + graceful shutdown + DB connect
│       ├── config/              # env.js, db.js, cloudinary.js, rbac.js
│       ├── models/              # User, Category, Brand, Product, Review, Cart,
│       │                        #   Coupon, Order, Wishlist, Notification
│       ├── controllers/         # auth, product, category, brand, cart, order,
│       │                        #   coupon, review, wishlist, user, notification,
│       │                        #   admin, payment
│       ├── routes/v1/           # one router per resource + index.js aggregator
│       ├── middleware/          # auth, authorize, validate, error, notFound,
│       │                        #   rateLimiter, upload, sanitize
│       ├── validations/         # Zod schemas per resource
│       ├── utils/               # ApiError, ApiResponse, catchAsync, token,
│       │                        #   sendEmail, emailTemplates, apiFeatures, cookies, logger
│       └── seed/                # data.js (demo dataset) + seed.js (runner)
│
└── client/                      # ── React 19 SPA (Vite, ESM) ──
    ├── package.json
    ├── vite.config.js           # @ alias, /api proxy, manual chunks
    ├── tailwind.config.js / postcss.config.js
    ├── index.html
    ├── .env.example / .eslintrc.cjs
    ├── Dockerfile / Dockerfile.dev / nginx.conf
    ├── public/                  # favicon.svg
    └── src/
        ├── main.jsx             # React root
        ├── App.jsx              # providers: Redux, React Query, Router, Toaster, ErrorBoundary
        ├── index.css            # Tailwind layers + .btn/.input/.card/.skeleton
        ├── app/store.js         # Redux Toolkit store
        ├── features/
        │   ├── auth/authSlice.js
        │   └── ui/uiSlice.js
        ├── lib/                 # axios.js (auth+refresh), queryClient.js, format.js
        ├── hooks/               # useAuth, useCatalog, useCart, useOrders,
        │                        #   useWishlist, useProfile, useAdmin (React Query)
        ├── components/          # Navbar, Footer, Layout, ProductCard, ui.jsx,
        │                        #   ThemeToggle, ProtectedRoute, ErrorBoundary, RouteError
        ├── routes/index.jsx     # createBrowserRouter (lazy + guards)
        └── pages/
            ├── Home, Shop, ProductDetail, Cart, Checkout, Wishlist, NotFound
            ├── auth/            # AuthShell, Login, Register, ForgotPassword,
            │                    #   ResetPassword, VerifyEmail
            ├── account/         # Profile, Orders, OrderDetail
            └── admin/           # AdminLayout, Dashboard, AdminProducts,
                                 #   AdminOrders, AdminCoupons, AdminUsers
```

## Conventions
- **Server**: CommonJS (`require`/`module.exports`), `'use strict'`, thin routes → controllers → models.
- **Client**: ES Modules, `@/` path alias → `src/`, React Query for server state, Redux for session/UI.
- **Naming**: models PascalCase singular; routes/controllers/validations `resource.type.js`;
  React components/pages PascalCase; hooks `useX.js`.
