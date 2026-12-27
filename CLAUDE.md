# CampusHub

University Society Event Management System. A Web Development course project, built in one week.
It must be easy to demo and explain in a viva: keep it clean, simple and well structured.

## Product

- Roles: student, organizer, admin
- Organizers create events; an admin approves or rejects them
- Students browse, search and register for approved events (limited seats) and get a ticket code with QR
- Organizers mark attendance by ticket code; attended students download a certificate
- Dashboards with basic stats

## Stack

- Client: React (Vite), React Router, Tailwind CSS v4, Axios, JavaScript (no TypeScript)
- Server: Node.js, Express 5, MongoDB Atlas with Mongoose 9, MVC
- Auth (Milestone 2): JWT in httpOnly cookies, bcryptjs

## Roadmap

- [x] 1. Foundation, folder structure, database models, seed data
- [ ] 2. Authentication and role-based authorization
- [ ] 3. Event REST APIs and admin approval
- [ ] 4. React pages: event listing, details, registration, forms
- [ ] 5. Ticket QR, attendance, certificate
- [ ] 6. Dashboards, UI polish, error handling, validation
- [ ] 7. Deployment, testing, demo data, README

## Folder structure

```
server/src/
  server.js      connects to the database, then starts listening
  app.js         Express setup: middleware, routes, error handling
  config/        env.js (loads and checks .env), db.js (MongoDB connection)
  models/        User, Event, Registration
  controllers/   request logic, one file per resource
  routes/        URL to controller mapping, one file per resource
  middleware/    notFound, errorHandler
  utils/         ApiError, generateTicketCode
  seed/          seed.js (npm run seed)
client/src/
  main.jsx       entry point
  App.jsx        all routes
  index.css      Tailwind, primary color, button classes
  api/           axios.js (shared Axios instance)
  components/    shared UI: Layout, Navbar, Footer, ApiStatus, PagePlaceholder
  pages/         one component per route
```

## Commands

- `server/`: `npm run dev`, `npm start`, `npm run seed` (deletes existing data first)
- `client/`: `npm run dev`, `npm run build`

## Coding rules

- Work on one milestone at a time. Show a short plan and wait for approval before coding.
- No over-engineering. Add a package or abstraction only when the current milestone needs it.
- ES modules everywhere. Server imports need the `.js` extension.
- Server: named exports, except routers and `app`, which are default exports. Client: default export per component.
- Short comments only where the logic is not obvious.
- Errors: `throw new ApiError(status, message)`. Express 5 forwards errors from async handlers
  to `errorHandler`, so controllers need no try/catch.
- Error responses are `{ success: false, message }`. Success responses include `success: true`.
- Read environment variables only through `config/env.js`. Never commit `.env`.
- Never return passwords. Load the hash only with `.select('+password')`.
- Create users with `create()` or `save()`, not `insertMany()` or `updateOne()`, which skip password hashing.
- Client: call the API only through `api/axios.js`. Use the `primary` color, not a raw Tailwind color, for branding.
- When a milestone is done: run everything, fix errors, update this file and the README,
  then commit as `Milestone N: short description`.
