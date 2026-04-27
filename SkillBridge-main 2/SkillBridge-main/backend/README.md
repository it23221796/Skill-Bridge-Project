# SkillBridge Backend Authentication

This backend uses:

- Node.js
- Express
- MongoDB native driver
- bcrypt
- jsonwebtoken

## Folder Structure

```text
backend/
├── config/
│   └── db.js
├── middleware/
│   └── authMiddleware.js
├── routes/
│   └── authRoutes.js
├── server.js
├── .env
├── .env.example
└── package.json
```

## How To Run The Server

1. Install dependencies:

```bash
cd backend
npm install
```

2. Create your environment file:

```bash
cp .env.example .env
```

3. Start the server:

```bash
npm run dev
```

Or run without nodemon:

```bash
npm start
```

## Example Postman Request Bodies

### Register

`POST /api/auth/register`

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### Login

`POST /api/auth/login`

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Profile

`GET /api/auth/profile`

Header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```
