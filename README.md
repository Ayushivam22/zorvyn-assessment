# Finance Dashboard API

A Node.js and Express backend for a finance dashboard system, built with Prisma and PostgreSQL. It includes JWT authentication, role-based access control, validation, soft delete support, pagination, and Swagger API documentation.

## Tech Stack

- Node.js
- Express
- PostgreSQL
- Prisma ORM
- JWT authentication
- express-validator
- Swagger / OpenAPI

## Features

- User registration and login
- JWT-based auth
- Role-based access control
- Admin user management
- Financial record CRUD with soft delete
- Filtering by date range, category, and type
- Pagination for records
- Dashboard summary endpoints
- Centralized error handling
- Swagger documentation with bearer token support

## Folder Structure

```text
src/
  controllers/
  configs/
  middleware/
  routes/
  services/
  utils/
  app.js
  server.js
prisma/
  schema.prisma
```

## Prerequisites

- Node.js 18+
- PostgreSQL database

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a guide.

Required values:

```env
PORT=5000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/zorvyn_finance?schema=public
JWT_SECRET=replace_with_a_strong_secret
JWT_EXPIRES_IN=7d
```

### 3. Generate Prisma Client

```bash
npm run prisma:generate
```

### 4. Create and apply the database migration

```bash
npm run prisma:migrate
```

This will create the PostgreSQL tables from `prisma/schema.prisma` and generate Prisma Client artifacts.

### 5. Start the server

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

## API Base URL

Local development:

```text
http://localhost:5000
```

## Swagger Documentation

Swagger UI is available at:

```text
http://localhost:5000/api-docs
```

The Swagger docs include bearer token support. Use a JWT in the `Authorization` header like this:

```text
Bearer <your-token>
```

## Authentication and Roles

### Roles

- `viewer` - dashboard read access only
- `analyst` - dashboard + records read access
- `admin` - full access

### Auth Flow

1. Register or login.
2. Copy the returned JWT.
3. Send it in the `Authorization` header for protected routes.

Example:

```text
Authorization: Bearer eyJhbGciOi...
```

## Data Models

### User

- `id`
- `name`
- `email`
- `password`
- `role` - `viewer`, `analyst`, `admin`
- `status` - `active`, `inactive`
- `lastLogin`
- timestamps

### Record

- `id`
- `amount`
- `type` - `income`, `expense`
- `category`
- `date`
- `notes`
- `createdById`
- `isDeleted`
- `deletedAt`
- timestamps

## API Reference

All protected endpoints require JWT authentication unless stated otherwise.

### Auth

#### POST /api/auth/register
Create a new user.

Request body:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123",
  "role": "viewer"
}
```

#### POST /api/auth/login
Login with email and password.

Request body:

```json
{
  "email": "john@example.com",
  "password": "Password123"
}
```

Response includes a JWT token and sanitized user data.

### Users

Base path: `/api/users`

Protected by admin-only access.

#### GET /
List all users.

#### POST /
Create a user as admin.

Request body:

```json
{
  "name": "Jane Analyst",
  "email": "jane@example.com",
  "password": "Password123",
  "role": "analyst"
}
```

#### PATCH /:id/role
Update a user role.

Request body:

```json
{
  "role": "admin"
}
```

#### PATCH /:id/status
Activate or deactivate a user.

Request body:

```json
{
  "status": "inactive"
}
```

### Records

Base path: `/api/records`

Access rules:

- `GET /` - `analyst` and `admin`
- `POST /` - `admin`
- `PATCH /:id` - `admin`
- `DELETE /:id` - `admin`

#### GET /
List records with optional filters.

Query parameters:

- `page`
- `limit`
- `type` - `income` or `expense`
- `category`
- `dateFrom`
- `dateTo`

Example:

```text
/api/records?page=1&limit=10&type=expense&category=travel
```

#### POST /
Create a new financial record.

Request body:

```json
{
  "amount": 2500,
  "type": "income",
  "category": "salary",
  "date": "2026-04-03T00:00:00.000Z",
  "notes": "Monthly salary"
}
```

#### PATCH /:id
Update an existing record.

Request body:

```json
{
  "amount": 2750,
  "notes": "Updated amount"
}
```

#### DELETE /:id
Soft delete a record.

### Dashboard

Base path: `/api/dashboard`

Accessible by `viewer`, `analyst`, and `admin`.

#### GET /
Returns dashboard summary data:

- total income
- total expenses
- net balance
- category-wise totals
- monthly trends
- recent transactions

## Response Format

Successful responses generally follow this shape:

```json
{
  "success": true,
  "message": "...",
  "data": {}
}
```

Error responses follow this shape:

```json
{
  "success": false,
  "message": "...",
  "error": "..."
}
```

## Validation

The API validates incoming payloads using `express-validator` and returns proper HTTP status codes for invalid requests.

## Notes

- Records are soft deleted using `isDeleted` and `deletedAt`.
- Prisma is configured for PostgreSQL in `prisma/schema.prisma`.
- Use `npm run prisma:migrate` after changing the schema.

## Useful Commands

```bash
npm run dev
npm start
npm run prisma:generate
npm run prisma:migrate
```
