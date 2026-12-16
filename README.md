# Learning E-Commerce API (Node / NestJS / TypeScript)

A RESTful e-commerce backend built with **NestJS 12** (ESM), **TypeScript**, **Prisma ORM**, and **PostgreSQL**. It provides JWT-based authentication, role-based access control (`admin` and `user`), product catalog management with search and pagination, and purchase recording.

---

## Tech Stack

- **Framework**: NestJS 12 (`@nestjs/core`, `@nestjs/common`, `@nestjs/platform-express`, `@nestjs/jwt`)
- **Language**: TypeScript 6 (`NodeNext` ESM modules)
- **Database & ORM**: PostgreSQL + Prisma (`@prisma/client` v6)
- **Auth & Security**: `bcrypt` password hashing, `jsonwebtoken` / `@nestjs/jwt` Bearer tokens, `class-validator` + `class-transformer`
- **Testing**: Vitest, `@nestjs/testing`, Supertest
- **Linting & Formatting**: `oxlint` (`--type-aware`), Prettier

---

## Project Structure

```text
├── prisma/
│   └── schema.prisma              # PostgreSQL models: user, product, Purchase
├── src/
│   ├── auth/                      # User/admin registration & login (JWT)
│   │   ├── dto/create-auth.dto.ts
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   └── auth.module.ts
│   ├── product/                   # Product CRUD, search & pagination
│   │   ├── dto/create-product.dto.ts
│   │   ├── product.controller.ts
│   │   ├── product.service.ts
│   │   └── product.module.ts
│   ├── purchase/                  # Order/purchase creation
│   │   ├── dto/create-purchase.dto.ts
│   │   ├── purchase.controller.ts
│   │   ├── purchase.service.ts
│   │   └── purchase.module.ts
│   ├── middleware/                # Guards for JWT auth & role authorization
│   │   ├── auth-middle-ware/auth-middle-ware.guard.ts
│   │   └── authorization-middleware/authorization-middleware.guard.ts
│   ├── common/                    # Response helpers, status codes, messages, @Roles()
│   ├── config/                    # Env validation & PrismaClient singleton
│   ├── app.module.ts
│   └── main.ts                    # Global `/api` prefix & ValidationPipe(whitelist: true)
├── test/
│   └── app.e2e-spec.ts
└── .vscode/
    └── launch.json                # VS Code debug configurations
```

---

## Database Schema

Defined in `prisma/schema.prisma`:

- **`user`**: `id` (Int, PK), `email` (String, unique), `password` (String, bcrypt hash), `role` (String, default `"user"`), `purchase` (`Purchase[]`)
- **`product`**: `id` (Int, PK), `name` (String), `price` (Float), `description` (String), `purchase` (`Purchase[]`)
- **`Purchase`**: `id` (Int, PK), `userId` (Int, FK -> `user.id`), `productId` (Int, FK -> `product.id`), `quantity` (Int), `totalPrice` (Float)

---

## Environment Variables

Create a `.env` file in the project root. `src/config/env.ts` validates required variables at startup:

| Variable         | Required | Default | Description                                                  |
| ---------------- | -------- | ------- | ------------------------------------------------------------ |
| `DATABASE_URL`   | Yes      | —       | PostgreSQL connection string                                 |
| `JWT_SECRET`     | Yes      | —       | Secret key for signing and verifying JWTs                    |
| `JWT_EXPIRES_IN` | No       | `1d`    | JWT expiration (e.g., `1d`, `12h`)                           |
| `PORT`           | No       | `3000`  | HTTP port the server listens on                              |
| `NODE_ENV`       | No       | —       | Set to `development` to include `stackTrace` in error bodies |

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Generate Prisma Client and sync schema to PostgreSQL
npx prisma generate
npx prisma db push

# 3. Build the project
npm run build
```

### Running the Application

```bash
# Development
npm run start

# Watch mode
npm run start:dev

# Debug watch mode (port 9229)
npm run start:debug

# Production (runs compiled dist/main)
npm run start:prod
```

---

## API Reference

All routes are served under the global `/api` prefix (`src/main.ts`), and request bodies are validated with `ValidationPipe({ whitelist: true })` (extra properties are stripped).

### Health / Root

- `GET /api` — Basic application health/greeting endpoint.

### Authentication (`/api/auth`)

Uses `UserDto`: `email` (valid email, required) and `password` (string, min 6 chars, required).

| Method | Endpoint                  | Auth   | Description                                  |
| ------ | ------------------------- | ------ | -------------------------------------------- |
| `POST` | `/api/auth/register-user` | Public | Register a new account with role `"user"`    |
| `POST` | `/api/auth/register-admin`| Public | Register a new account with role `"admin"`   |
| `POST` | `/api/auth/login`         | Public | Verify credentials and return a signed JWT   |

### Products (`/api/product`)

All product routes require `Authorization: Bearer <token>` (`AuthenticationGuard`) and role check (`AuthorizationMiddlewareGuard`).

Uses `RegisterProductDto`: `name` (string, required), `price` (positive number, max 2 decimal places), `description` (optional string, 5–500 chars).

| Method   | Endpoint           | Roles           | Description                                                                 |
| -------- | ------------------ | --------------- | --------------------------------------------------------------------------- |
| `POST`   | `/api/product`     | `admin`         | Create a new product                                                        |
| `GET`    | `/api/product`     | `admin`, `user` | List products with `?search=&page=1&limit=100` (searches name, description, and numeric price; max limit 100) |
| `GET`    | `/api/product/:id` | `admin`, `user` | Get a single product by ID                                                  |
| `PUT`    | `/api/product/:id` | `admin`         | Update a product by ID                                                      |
| `DELETE` | `/api/product/:id` | `admin`         | Delete a product by ID (blocked if referenced by an existing purchase)      |

### Purchases (`/api/purchase`)

Uses `PurchasesDto`: `productId` (positive integer), `quantity` (positive integer). The `userId` is extracted from the authenticated JWT (`req.user.userId`), and `totalPrice` is calculated as `product.price * quantity`.

| Method | Endpoint        | Roles           | Description           |
| ------ | --------------- | --------------- | --------------------- |
| `POST` | `/api/purchase` | `admin`, `user` | Create a new purchase |

---

## Response Format

Responses follow the helpers in `src/common/commonresponse.ts`:

- **Common**: `{ statusCode, message }`
- **Single data**: `{ statusCode, message, data }`
- **Paginated**: `{ statusCode, message, data, totalCount, hasNext, hasPrevious }`
- **Error**: `{ statusCode, message, stackTrace }` (`stackTrace` is `null` unless `NODE_ENV === "development"`)

---

## Testing, Linting & Formatting

```bash
# Unit tests (Vitest)
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:cov

# End-to-end tests
npm run test:e2e

# Lint (oxlint type-aware)
npm run lint

# Format (Prettier)
npm run format
```

---

## Debugging in VS Code

`.vscode/launch.json` provides three configurations:

- **Debug NestJS (Launch)**: Runs `npm: build`, loads `.env`, and launches `dist/main.js` with source maps.
- **Debug NestJS (Attach)**: Attaches to `npm run start:debug` on port `9229` with auto-restart on watch reloads.
- **Debug Vitest Tests**: Runs `npm run test:debug` (`vitest --inspect-brk --no-file-parallelism`) on port `9229`.
