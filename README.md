# CampusHub

A University Society Event Management System built with the MERN stack.
Students find and register for society events, organizers run them, and admins approve them.

**Status:** Milestone 1 of 7 (foundation, database models, seed data)

## Tech stack

- **Client:** React (Vite), React Router, Tailwind CSS, Axios
- **Server:** Node.js, Express, MongoDB Atlas, Mongoose

## Setup

You need Node.js 22.12 or newer and a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster.

### 1. Database

1. Create a free cluster in Atlas.
2. Under **Database Access**, add a database user.
3. Under **Network Access**, allow your current IP address.
4. Click **Connect > Drivers** and copy the connection string.

### 2. Server

```bash
cd server
npm install
cp .env.example .env
```

Fill in `server/.env`:

| Variable     | Purpose                                               |
| ------------ | ----------------------------------------------------- |
| `PORT`       | Port the API runs on (default 5000)                   |
| `MONGO_URI`  | Your Atlas connection string                          |
| `JWT_SECRET` | Long random string, used for login from Milestone 2   |
| `CLIENT_URL` | Address of the React app, the only origin CORS allows |

If your database password contains symbols such as `@` or `#`, URL-encode them (`@` becomes `%40`).

```bash
npm run seed   # deletes existing CampusHub data, then adds demo data
npm run dev    # http://localhost:5000
```

### 3. Client

In a second terminal:

```bash
cd client
npm install
npm run dev    # http://localhost:5173
```

## Demo accounts

Created by `npm run seed`. Login itself arrives in Milestone 2.

| Role      | Email                                                | Password        |
| --------- | ---------------------------------------------------- | --------------- |
| Admin     | `admin@campushub.test`                               | `Admin@123`     |
| Organizer | `bilal@campushub.test`, `sara@campushub.test`        | `Organizer@123` |
| Student   | `ali@`, `fatima@`, `hamza@`, `zainab@`, `usman@campushub.test` | `Student@123` |

## API

| Method | Route         | Description                     |
| ------ | ------------- | ------------------------------- |
| GET    | `/api/health` | API status and database status  |
