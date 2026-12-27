# CampusHub

A University Society Event Management System built with the MERN stack.
Students find and register for society events, organizers run them, and admins approve them.

**Status:** Milestone 4 of 7 (event pages and student registration)

## Tech stack

- **Client:** React (Vite), React Router, Tailwind CSS, Axios
- **Server:** Node.js, Express, MongoDB Atlas, Mongoose
- **Auth:** JWT in an httpOnly cookie, bcrypt password hashing, role-based access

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
| `JWT_SECRET` | Long random string used to sign login tokens          |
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

Created by `npm run seed`.

| Role      | Email                                                | Password        |
| --------- | ---------------------------------------------------- | --------------- |
| Admin     | `admin@campushub.test`                               | `Admin@123`     |
| Organizer | `bilal@campushub.test`, `sara@campushub.test`        | `Organizer@123` |
| Student   | `ali@`, `fatima@`, `hamza@`, `zainab@`, `usman@campushub.test` | `Student@123` |

## Roles

| Role      | Dashboard    | How the account is created       |
| --------- | ------------ | -------------------------------- |
| Student   | `/student`   | Register page                    |
| Organizer | `/organizer` | By an admin, on their dashboard  |
| Admin     | `/admin`     | Seed script                      |

## Pages

| Page          | Who        | What it does                                              |
| ------------- | ---------- | --------------------------------------------------------- |
| `/`           | Everyone   | Next three upcoming events                                |
| `/events`     | Everyone   | Search, filter, sort and page through events              |
| `/events/:id` | Everyone   | Event details, students can register                      |
| `/student`    | Students   | Upcoming and past registrations, ticket codes, cancelling |
| `/organizer`  | Organizers | Create, edit and delete own events                        |
| `/admin`      | Admins     | Approve events, create organizers, list users             |

## API

| Method | Route                          | Access         | Description                                     |
| ------ | ------------------------------ | -------------- | ----------------------------------------------- |
| GET    | `/api/health`                  | Public         | API and database status                         |
| POST   | `/api/auth/register`           | Public         | Create a student account and log in             |
| POST   | `/api/auth/login`              | Public         | Log in                                          |
| POST   | `/api/auth/logout`             | Public         | Clear the login cookie                          |
| GET    | `/api/auth/me`                 | Logged in      | Current user                                    |
| GET    | `/api/events`                  | Public         | Approved events, see the filters below          |
| GET    | `/api/events/:id`              | Public         | One event with seats left                       |
| GET    | `/api/events/mine`             | Organizer      | Own events with registration counts             |
| POST   | `/api/events`                  | Organizer      | Create an event (always pending)                |
| PUT    | `/api/events/:id`              | Event's owner  | Edit an event (goes back to pending)            |
| DELETE | `/api/events/:id`              | Event's owner  | Delete an event that has no registrations       |
| POST   | `/api/events/:id/register`     | Student        | Register and get a ticket code                  |
| GET    | `/api/registrations/mine`      | Student        | Own registrations with event details            |
| DELETE | `/api/registrations/:id`       | Student        | Cancel own registration before the event starts |
| GET    | `/api/admin/events`            | Admin          | All events, optional `?status=` filter          |
| PATCH  | `/api/admin/events/:id/status` | Admin          | Approve, or reject with a `reason`              |
| GET    | `/api/admin/users`             | Admin          | List users, optional `?role=` filter            |
| POST   | `/api/admin/organizers`        | Admin          | Create an organizer account                     |

Unapproved events are visible only to their organizer and admins.

Filters for `GET /api/events`, all optional:

| Parameter  | Values                                                                     |
| ---------- | -------------------------------------------------------------------------- |
| `search`   | Text to find in the title, description or venue                            |
| `category` | `Technical`, `Cultural`, `Sports`, `Workshop`, `Seminar`, `Social`         |
| `upcoming` | `true` hides past events                                                   |
| `sort`     | `soonest` (default), `latest`, `newest`                                    |
| `page`     | Page number, default 1                                                     |
| `limit`    | Events per page, default 9, at most 50                                     |

Limits per IP address: 10 failed logins per 15 minutes and 20 registration attempts per hour.
Restarting the server resets them.
