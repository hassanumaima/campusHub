# CampusHub

A University Society Event Management System built with the MERN stack.
Students find and register for society events, organizers run them, and admins approve them.

Answers to likely viva questions are in [docs/VIVA.md](docs/VIVA.md).

## Tech stack

- **Client:** React (Vite), React Router, Tailwind CSS, Axios, Motion
- **Server:** Node.js, Express, MongoDB Atlas, Mongoose
- **Auth:** JWT in an httpOnly cookie, bcrypt password hashing, role-based access
- **Hosting:** Netlify, with the API as a Netlify Function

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
| `ADMIN_PASSWORD` | Your choice for the demo admin, at least 8 characters |
| `ORGANIZER_PASSWORD` | Your choice for the demo organizers, at least 8 characters |

If your database password contains symbols such as `@` or `#`, URL-encode them (`@` becomes `%40`).

```bash
npm run seed   # deletes existing CampusHub data, then adds demo data
npm run dev    # http://localhost:5000
```

The seed adds 31 users, 6 societies, 21 events and 206 registrations, and prints the ticket codes and certificate IDs
of the demo students. Tech Quiz Night starts one hour later, so attendance can be marked live. Run the seed again
shortly before a demo.

If your database is from before Milestone 8, `npm run migrate` links organizers and events to societies without deleting
anything. It is safe to run twice.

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
| Admin     | `admin@campushub.test`                               | `ADMIN_PASSWORD` in `server/.env` |
| Organizer | `bilal@campushub.test`, `sara@campushub.test`        | `ORGANIZER_PASSWORD` in `server/.env` |
| Student   | `ali@`, `fatima@`, `hamza@`, `zainab@`, `usman@campushub.test` | `Student@123` |

The seed also adds three more organizers (`danish@`, `hina@` and `omar@campushub.test`) and 20 more students, with the
same passwords.

## Tests

```bash
cd server
npm test
```

The API tests need `server/.env` and an internet connection. They use their own databases on your cluster
(`campushub_test_...`) and delete them afterwards, so your real data is safe.

## Deployment on Netlify

All build settings are in `netlify.toml`. The client is served as static files, and `/api` runs as one function.

1. In Atlas under **Network Access**, allow `0.0.0.0/0`, because Netlify's functions have no fixed IP address. The database is
   then protected only by its password, so use a long random one.
2. In Netlify, choose **Add new project > Import an existing project** and pick the GitHub repository. Leave the build settings
   as they are.
3. Add these under **Project configuration > Environment variables**, then deploy:

| Variable     | Value                                                    |
| ------------ | -------------------------------------------------------- |
| `MONGO_URI`  | The Atlas connection string                              |
| `JWT_SECRET` | A new long random string, not the one from `server/.env` |
| `NODE_ENV`   | `production`                                             |

Every push to `main` deploys again. The live site and your computer share one database, so `npm run seed` also resets the live
site.

## Roles

| Role      | Dashboard    | How the account is created       |
| --------- | ------------ | -------------------------------- |
| Student   | `/student`   | Register page                    |
| Organizer | `/organizer` | By an admin, on their dashboard  |
| Admin     | `/admin`     | Seed script                      |

## Themes

The app opens in the dark theme. The sun or moon button in the navbar switches it, and the browser remembers the choice.
Certificates always stay light, on screen and on paper.

All dates are shown in Pakistan time (Asia/Karachi), whatever the device is set to.

## Pages

| Page          | Who        | What it does                                              |
| ------------- | ---------- | --------------------------------------------------------- |
| `/`           | Everyone   | The next event and the three after it                     |
| `/events`     | Everyone   | Search, filter, sort and page through events              |
| `/events/:id` | Everyone   | Event details, registration, waitlist and feedback        |
| `/societies`  | Everyone   | All societies                                             |
| `/societies/:id` | Everyone | Profile with upcoming and past events, students can follow |
| `/student`    | Students   | Tabs: tickets, waitlist, followed societies, past events  |
| `/student/certificates/:id` | Students | Certificate, print or save as PDF             |
| `/organizer`  | Organizers | Tabs: statistics, own events                              |
| `/organizer/events/:id/attendance` | Organizers | Mark and undo attendance, download CSV |
| `/verify`     | Everyone   | Check that a certificate ID is genuine                    |
| `/admin`      | Admins     | Tabs: statistics, approvals, societies, users, create organizer |

## API

| Method | Route                          | Access         | Description                                     |
| ------ | ------------------------------ | -------------- | ----------------------------------------------- |
| GET    | `/api/health`                  | Public         | API and database status                         |
| POST   | `/api/auth/register`           | Public         | Create a student account and log in             |
| POST   | `/api/auth/login`              | Public         | Log in                                          |
| POST   | `/api/auth/logout`             | Public         | Clear the login cookie                          |
| GET    | `/api/auth/me`                 | Public         | Current user, or `null` for visitors            |
| GET    | `/api/events`                  | Public         | Approved events, see the filters below          |
| GET    | `/api/events/:id`              | Public         | One event with seats left                       |
| GET    | `/api/events/mine`             | Organizer      | Own events with registration counts             |
| GET    | `/api/events/mine/stats`       | Organizer      | Registrations, attendance and seats per event   |
| POST   | `/api/events`                  | Organizer      | Create an event (always pending)                |
| PUT    | `/api/events/:id`              | Event's owner  | Edit an event (goes back to pending)            |
| DELETE | `/api/events/:id`              | Event's owner  | Delete an event that has no registrations       |
| POST   | `/api/events/:id/register`     | Student        | Register and get a ticket code                  |
| POST   | `/api/events/:id/waitlist`     | Student        | Join the waitlist of a full event               |
| DELETE | `/api/events/:id/waitlist`     | Student        | Leave the waitlist                              |
| GET    | `/api/waitlist/mine`           | Student        | Own waitlist entries with position              |
| GET    | `/api/events/:id/feedback`     | Public         | Average rating and comments with first names    |
| PUT    | `/api/events/:id/feedback`     | Attended student | Give or change own feedback                   |
| GET    | `/api/societies`               | Public         | All societies with follower counts              |
| GET    | `/api/societies/:id`           | Public         | One society with its events                     |
| POST   | `/api/societies/:id/follow`    | Student        | Follow a society                                |
| DELETE | `/api/societies/:id/follow`    | Student        | Unfollow a society                              |
| GET    | `/api/societies/following/events` | Student     | Upcoming events of followed societies           |
| GET    | `/api/registrations/mine`      | Student        | Own registrations with event details            |
| DELETE | `/api/registrations/:id`       | Student        | Cancel own registration before the event starts |
| GET    | `/api/events/:id/attendance`   | Event's owner  | Registered students and who attended            |
| POST   | `/api/events/:id/attendance`   | Event's owner  | Mark attendance with a `ticketCode`             |
| DELETE | `/api/events/:id/attendance/:registrationId` | Event's owner | Undo attendance                    |
| GET    | `/api/events/:id/attendance.csv` | Event's owner | Download the attendance list                   |
| GET    | `/api/registrations/:id/certificate` | Student  | Own certificate for an attended event           |
| GET    | `/api/certificates/:certificateId` | Public     | Verify a certificate                            |
| GET    | `/api/admin/stats`             | Admin          | Totals and chart data                           |
| GET    | `/api/admin/events`            | Admin          | All events, optional `?status=` filter          |
| PATCH  | `/api/admin/events/:id/status` | Admin          | Approve, or reject with a `reason`              |
| GET    | `/api/admin/users`             | Admin          | List users, optional `?role=` filter            |
| POST   | `/api/admin/organizers`        | Admin          | Create an organizer account                     |
| PATCH  | `/api/admin/organizers/:id/society` | Admin     | Assign an organizer to a society                |
| POST   | `/api/admin/societies`         | Admin          | Create a society                                |
| PUT    | `/api/admin/societies/:id`     | Admin          | Edit a society                                  |

Unapproved events are visible only to their organizer and admins.

Errors look like `{ "success": false, "message": "...", "errors": { "email": "..." } }`. `errors` is only there when the
problem belongs to form fields.

Filters for `GET /api/events`, all optional:

| Parameter  | Values                                                                     |
| ---------- | -------------------------------------------------------------------------- |
| `search`   | Text to find in the title, description or venue                            |
| `category` | `Technical`, `Cultural`, `Sports`, `Workshop`, `Seminar`, `Social`         |
| `upcoming` | `true` hides past events                                                   |
| `sort`     | `soonest` (default), `latest`, `newest`                                    |
| `page`     | Page number, default 1                                                     |
| `limit`    | Events per page, default 9, at most 50                                     |

Limits per IP address: 10 failed logins per 15 minutes, 20 registration attempts per hour and
60 certificate checks per 15 minutes.
The counts are stored in MongoDB, so restarting the server does not reset them.
