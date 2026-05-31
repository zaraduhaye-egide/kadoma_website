# Kadoma Shop — Local E-commerce & Stock Management

Full-stack grocery e-commerce system for a local shop in Rwanda. Customers shop as **guests** (no account). Admins manage products, stock, and orders via a secure dashboard.

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React, Tailwind CSS, Axios, React Router DOM, Context API |
| Backend | Node.js, Express.js |
| Database | MySQL (mysql2, connection pooling) |

## Features

- Landing page with hero, featured products, categories, search
- Guest shopping cart & checkout (MTN MoMo, Airtel Money, Cash on Delivery)
- Automatic stock reduction on order placement
- Stock validation ("Out of Stock" / "Only X items left")
- Admin dashboard with stats, low-stock alerts
- Product CRUD with image upload (Multer)
- Order management with status workflow
- JWT-secured admin authentication (bcrypt passwords)

## Project Structure

```
E-commerce website/
├── backend/
│   ├── config/          # DB init & seed
│   ├── controllers/
│   ├── middleware/      # auth, upload, errors
│   ├── routes/
│   ├── uploads/         # product images
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/     # Cart & Auth
│   │   ├── pages/
│   │   └── utils/
│   └── package.json
├── database/
│   └── kadoma_db.sql    # Reference schema
└── README.md
```

## Prerequisites

- **Node.js** 18+
- **MySQL** 8.0+ (running locally)
- npm

## Installation

### 1. MySQL

Ensure MySQL server is running. The backend **auto-creates** `kadoma_db` and all tables on startup — no manual import required.

Optional: import reference schema:
```bash
mysql -u root -p < database/kadoma_db.sql
```

### 2. Backend

```bash
cd backend
npm install
```

Copy environment file and edit MySQL credentials:

```bash
copy .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=kadoma_db
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRES_IN=7d
ADMIN_USERNAME=kadomaadmin@gmail.com
ADMIN_EMAIL=kadomaadmin@gmail.com
ADMIN_PASSWORD=kadoma@20066
CLIENT_URL=http://localhost:5173
```

Start backend:

```bash
npm run dev
# or
npm start
```

Expected terminal output:

```
Connected to MySQL
Database kadoma_db created or already exists
Categories table ready
Products table ready
Orders table ready
Order items table ready
Admins table ready
Database initialization complete
Default admin account created (kadomaadmin@gmail.com)
🛒 Kadoma Shop API running on http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open **http://localhost:5173**

## Default Admin Login

| Field | Value |
|-------|-------|
| URL | http://localhost:5173/admin/login |
| Email | `kadomaadmin@gmail.com` |
| Password | `kadoma@20066` |

## API Routes

### Public

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/products` | List products (`?search=`, `?category=`, `?featured=true`) |
| GET | `/api/products/:id` | Single product |
| GET | `/api/categories` | List categories |
| POST | `/api/orders` | Create guest order |

### Admin (Bearer JWT)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Admin login |
| GET | `/api/auth/profile` | Admin profile |
| POST | `/api/products` | Create product (multipart) |
| PUT | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Delete product |
| GET | `/api/products/low-stock` | Low stock list |
| POST | `/api/categories` | Create category |
| GET | `/api/orders` | All orders |
| GET | `/api/orders/:id` | Single order |
| PUT | `/api/orders/:id/status` | Update order status |
| GET | `/api/orders/stats/dashboard` | Dashboard statistics |

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `PORT` | API port (default 5000) |
| `DB_HOST` | MySQL host |
| `DB_USER` | MySQL user |
| `DB_PASSWORD` | MySQL password |
| `DB_NAME` | Database name (`kadoma_db`) |
| `JWT_SECRET` | Secret for JWT signing |
| `JWT_EXPIRES_IN` | Token expiry |
| `ADMIN_USERNAME` | Default admin username (seed) |
| `ADMIN_EMAIL` | Default admin email |
| `ADMIN_PASSWORD` | Default admin password |
| `CLIENT_URL` | Frontend URL for CORS |

### Frontend (`frontend/.env`)

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend URL (`http://localhost:5000`) |

## How to Run (Summary)

**Terminal 1 — Backend:**
```bash
cd backend
npm install
# configure .env
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## Stock Management

When a customer places an order:
1. Stock is checked inside a MySQL transaction (`FOR UPDATE`)
2. If insufficient → order rejected with clear message
3. On success → `stock_quantity` reduced automatically
4. Cancelling an order restores stock

## Security

- Admin passwords hashed with **bcrypt**
- Admin routes protected with **JWT**
- Parameterized SQL queries (SQL injection prevention)
- Multer file type & size validation for uploads

## License

MIT — Built for Kadoma Local Shop.
