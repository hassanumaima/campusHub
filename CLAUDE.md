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
- Auth: JWT in an httpOnly cookie, bcryptjs, express-rate-limit

## Roadmap

- [x] 1. Foundation, folder structure, database models, seed data
- [x] 2. Authentication and role-based authorization
- [x] 3. Event REST APIs and admin approval
- [x] 4. React pages: event listing, details, registration, forms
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
  middleware/    auth (protect, optionalAuth, authorize), requireFields, validateId, rateLimiter,
                 notFound, errorHandler
  utils/         ApiError, authCookie (sign JWT, set and clear cookie), generateTicketCode
  seed/          seed.js (npm run seed)
client/src/
  main.jsx       entry point
  App.jsx        all routes
  index.css      Tailwind, primary color, button classes
  api/           axios.js (shared Axios instance), getErrorMessage.js
  context/       AuthContext (AuthProvider, useAuth)
  hooks/         useEvents (loads the public event list)
  components/    layout: Layout, Navbar, Footer
                 route guards: ProtectedRoute, GuestRoute
                 shared UI: FormField, Alert, Loading, StatusBadge, Pagination
                 events: EventGrid, EventCard, EventPoster, SeatsLabel, RegisterPanel
                 student: RegistrationItem
                 organizer: EventForm, MyEventItem
                 admin: PendingEvents, PendingEventItem, CreateOrganizerForm, UsersTable
  utils/         dates.js, eventCategories.js (keep in sync with the Event model)
  pages/         one component per route
```

## Authentication

- Login sets a 7-day JWT in the httpOnly cookie `token`. Never put the token in localStorage or a response body.
- Cookie: `secure: false, sameSite: 'lax'` in development; `secure: true, sameSite: 'strict'` in production.
- `protect` loads the user from the database into `req.user`. `authorize(...roles)` must come after it.
- Status codes: 401 means not logged in, 403 means logged in with the wrong role.
- Public registration always creates a student. Only an admin creates organizers. Admins come from the seed.
- `ProtectedRoute` is only for the user interface. Every protected API route needs its own `protect` and `authorize`.
- Dashboard paths match the role name: `/student`, `/organizer`, `/admin`.

## Event rules

- A new event is always `pending`. `organizer` comes from `req.user`, never from the client.
- `startsAt` must be in the future when creating or editing. This check is in the controller, not the model,
  because past events must still be saved (the seed has one).
- Editing an approved or rejected event sends it back to `pending` and clears `rejectionReason`.
- Past events cannot be edited. Capacity cannot go below `registrationCount`.
- Events with registrations cannot be deleted.
- Only pending events can be reviewed. Rejecting needs a reason. An event that has started cannot be approved.
- Unapproved events return 404 to everyone except their organizer and admins.
- `posterUrl` is optional and must be an http or https link. `EventPoster` shows a category poster without one.
- `seatsLeft` and `isRegistrationOpen` are virtuals on the Event model. They are calculated, not stored.
- Seed: only the Git workshop is in the past (approved, two students attended) for the certificate demo.
  All other events must stay in the future.

## Registration rules

- Only students register, only for approved events that have not started and have a free seat, and only once.
- **Seats:** `Event.registrationCount` is stored. Registering increases it with one conditional
  `findOneAndUpdate` (approved, upcoming, count < capacity), so simultaneous requests cannot overbook.
- The count and the Registration always change together in a transaction (`mongoose.connection.transaction`).
  Never create or delete a Registration, or change the count, any other way. Transactions need a replica set
  (Atlas has one, a plain local `mongod` does not).
- Changing capacity and deleting an event also check `registrationCount` inside the query itself.
- Cancelling deletes the registration and frees the seat. It is blocked after the event starts or once attended.
- If an approved event is edited, registered students keep their seats while it waits for re-approval.

## Deployment (Milestone 7)

- Prefer serving the client and the API from the same domain, for example Express serving `client/dist`,
  because some browsers block cross-site cookies. The production cookie (`sameSite: 'strict'`) relies on this.
- Set `VITE_API_URL=/api` for the client build, `NODE_ENV=production`, and use HTTPS.
- Behind a hosting proxy, set Express `trust proxy`, or the rate limiter sees every user as one IP address.
- The seed is disabled in production, so plan how the first admin account is created. Do not use the demo passwords.

## Commands

- `server/`: `npm run dev`, `npm start`, `npm run seed` (deletes existing data first)
- `client/`: `npm run dev`, `npm run build`

## Coding rules

- Work on one milestone at a time. Show a short plan and wait for approval before coding.
- No over-engineering. Add a package or abstraction only when the current milestone needs it.
- ES modules everywhere. Server imports need the `.js` extension.
- Server: named exports, except routers and `app`, which are default exports. Client: default export per component
  (AuthContext uses named exports).
- Short comments only where the logic is not obvious.
- Errors: `throw new ApiError(status, message)`. Express 5 forwards errors from async handlers
  to `errorHandler`, so controllers need no try/catch.
- Error responses are `{ success: false, message }`. Success responses include `success: true`.
- Read environment variables only through `config/env.js`. Never commit `.env`.
- Public event filters live in the URL query string, not in component state.
- Never pass `req.body` straight to a model. Pick the allowed fields, so clients cannot set `role` or `status`.
- Use `requireFields(...)` for required text input. Detailed rules belong in the Mongoose models.
- Never return passwords. Load the hash only with `.select('+password')`.
- Create users with `create()` or `save()`, not `insertMany()` or `updateOne()`, which skip password hashing.
- Client: call the API only through `api/axios.js`. Use the `primary` color, not a raw Tailwind color, for branding.
- When a milestone is done: run everything, fix errors, update this file and the README,
  then commit as `Milestone N: short description`.
