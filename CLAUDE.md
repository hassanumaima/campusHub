# CampusHub

University Society Event Management System. A Web Development course project, built in one week.
It must be easy to demo and explain in a viva: keep it clean, simple and well structured.

## Product

- Roles: student, organizer, admin
- Organizers create events; an admin approves or rejects them
- Students browse, search and register for approved events (limited seats) and get a ticket code with QR
- Organizers mark attendance by ticket code; attended students download a certificate
- Dashboards with basic stats
- Societies have public profiles that students can follow
- Full events have a waitlist that gives out freed seats automatically
- Students who attended can rate and comment on an event

## Stack

- Client: React (Vite), React Router, Tailwind CSS v4, Axios, qrcode.react, motion, JavaScript (no TypeScript)
- Server: Node.js, Express 5, MongoDB Atlas with Mongoose 9, MVC
- Hosting: Netlify, API as one function with serverless-http
- Auth: JWT in an httpOnly cookie, bcryptjs, express-rate-limit

## Roadmap

- [x] 1. Foundation, folder structure, database models, seed data
- [x] 2. Authentication and role-based authorization
- [x] 3. Event REST APIs and admin approval
- [x] 4. React pages: event listing, details, registration, forms
- [x] 5. Ticket QR, attendance, certificate
- [x] 6. Dashboards, UI polish, error handling, validation
- [x] 8. Societies, waitlist, feedback (done before 7)
- [x] 7. Deployment on Netlify, API tests, viva notes

## Folder structure

```
netlify.toml     all Netlify build settings and redirects
docs/VIVA.md     viva questions and answers
server/netlify/functions/api.js   runs app.js on Netlify
server/tests/    API tests, helpers.js has the shared setup
server/src/
  server.js      local development: connects to the database, then starts listening
  app.js         Express setup: middleware, routes, error handling
  config/        env.js (loads and checks .env), db.js (one cached MongoDB connection)
  models/        User, Society, Event, Registration, WaitlistEntry, RateLimit
  controllers/   request logic, one file per resource
  routes/        URL to controller mapping, one file per resource
  middleware/    auth (protect, optionalAuth, authorize), requireFields, validateId, rateLimiter,
                 notFound, errorHandler
  utils/         ApiError, authCookie (sign JWT, set and clear cookie), codes (ticket codes,
                 certificate IDs), findOwnEvent, toCsv, isWebLink, waitlist (fillFreeSeats, getPosition),
                 ratings (averages), dates (Pakistan time), MongoRateLimitStore
  seed/          seed.js (npm run seed), societies.js and feedback.js (its texts),
                 migrate.js (npm run migrate, turns the old society text into Society documents)
client/src/
  main.jsx       entry point
  App.jsx        all routes
  index.css      Tailwind, color tokens for both themes, shared classes
  api/           axios.js (shared Axios instance), getErrorMessage.js
  context/       AuthContext (AuthProvider, useAuth), ToastContext (ToastProvider, useToast),
                 ThemeContext (ThemeProvider, useTheme)
  hooks/         useEvents (public event list), useFetch (load and reload data), useForm (values, field
                 errors, submitting), useTab (open tab from ?tab=)
  components/    layout: Layout, Navbar, ThemeToggle, Footer
                 route guards: ProtectedRoute, GuestRoute
                 shared UI: FormField, Alert, Loading, Skeleton, EmptyState, ErrorBoundary, ConfirmBox,
                 Tabs, StatCard, CountUp, Bar, BarChart, StatusBadge, Pagination, Icon, SuccessTick, Stars
                 home: HomeStats, HowItWorks
                 events: FeaturedEvent, EventGrid, EventCard, EventPoster, SeatsLabel, RegisterPanel, WaitlistPanel,
                 FeedbackSection, FeedbackForm
                 societies: SocietyCard, SocietyLogo, FollowButton
                 student: WaitlistItems, FollowedEvents, RegistrationItem, NewTicket, TicketQr, Confetti, Certificate
                 organizer: OrganizerOverview, OrganizerEvents, EventForm, MyEventItem, AttendanceTable
                 admin: AdminOverview, PendingEvents, PendingEventItem, UsersPanel, UsersTable,
                 AssignSociety, CreateOrganizerForm, SocietiesPanel, SocietyForm
  utils/         dates.js, format.js, motion.js (all animation settings), eventCategories.js and
                 societyCategories.js (keep in sync with the models)
  pages/         one component per route
```

## Authentication

- Login sets a 7-day JWT in the httpOnly cookie `token`. Never put the token in localStorage or a response body.
- Cookie: `secure: false, sameSite: 'lax'` in development; `secure: true, sameSite: 'strict'` in production.
- `GET /api/auth/me` returns `user: null` for visitors, not a 401, so normal visits cause no console errors.
- The client treats any other 401 as an expired session: AuthContext clears the user and shows a toast, and
  ProtectedRoute sends them to Login and back to the same page afterwards.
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
- Past events, and events where attendance has been marked, cannot be edited. Capacity cannot go below `registrationCount`.
- Events with registrations cannot be deleted.
- Only pending events can be reviewed. Rejecting needs a reason. An event that has started cannot be approved.
- Unapproved events return 404 to everyone except their organizer and admins.
- `posterUrl` is optional and must be an http or https link. `EventPoster` shows a category poster without one.
- `seatsLeft` and `isRegistrationOpen` are virtuals on the Event model. They are calculated, not stored.
- Seed: the Git workshop (past, two students attended) is for the certificate demo, Open Mic Night (one seat left)
  for limited seats, Tech Quiz Night (starts one hour after the seed runs) for live attendance, and UI Design with
  Figma (full, Zainab then Usman first in line, Hamza registered) for the waitlist. Ali has not rated the Git workshop,
  so feedback can be shown live. Keep these and the demo accounts as they are.
- The seed takes the admin and organizer passwords from `ADMIN_PASSWORD` and `ORGANIZER_PASSWORD` in `server/.env`. The
  repository is public, so never write their values in code or docs. Only the student password is public.
- The seed must keep printing the ticket codes and certificate IDs of the demo students. Names and events must look
  like real university data.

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

## Society rules

- `User.society` (organizers) and `Event.society` are links to a Society. Creating an event copies the organizer's
  society. It is never read from the client, and it stays when the organizer is moved, so certificates stay correct.
- Only admins create and edit societies and assign organizers. Society names are unique, ignoring upper and lower case.
- Follows are ids in `User.followedSocieties`, changed only with `$addToSet` and `$pull`.

## Waitlist rules

- Joining needs a full, approved, upcoming event. The order is `createdAt`, then `_id`. The position is calculated.
- `fillFreeSeats` is the only place that gives seats to the waitlist. Call it in the transaction that freed the seat,
  after that transaction has changed the event. An approved event never has both free seats and a waitlist, so nobody
  can jump the queue.
- It runs after a cancellation and after an approval. A raised capacity needs re-approval, so the seats are given out
  when the admin approves. It does nothing for unapproved or started events.
- `Event.waitlistCount` changes together with the WaitlistEntry in a transaction. Joining changes the event first, so
  simultaneous requests for the same event wait for each other.
- `Registration.fromWaitlist` shows "You got a seat" on the student dashboard.

## Feedback rules

- `rating`, `comment` and `ratedAt` are fields of the Registration, so there is one per student and event.
- Only attended students, once the event has started. The check is in the update filter (`attended: true`).
- Undoing attendance hides the feedback, marking it again brings it back.
- Public replies contain first names only: no full names, emails or ids. Organizers see the same.

## Attendance and certificate rules

- Only the event's organizer sees or changes attendance (403 for other organizers). Use `findOwnEvent`.
- Marking needs an approved event and opens 2 hours before `startsAt`. There is no closing time.
- Marking is one `findOneAndUpdate` with `attended: false` in the filter, so a ticket is never marked twice.
- The attendance list and CSV never contain ticket codes or emails.
- `certificateId` is created when attendance is first marked and kept if it is undone and marked again.
- A certificate is valid only while `attended` is true and once the event has started.
- Public verification returns only name, event, society, date and certificate ID.
- The verification link and its QR code use `window.location.origin`, never a fixed address.
- Build CSV files with `toCsv`, which protects against spreadsheet formula injection.
- Certificates are print-ready HTML (A4 landscape), saved as PDF with the browser's print dialog.

## Statistics

- `statsController` calculates everything on request. Nothing is stored except `registrationCount` and
  `waitlistCount`.
- Attendance rate = attended / registered, only for approved events that have started. `null` means no data yet.
- Charts are plain HTML bars in the primary color, with the number written next to each bar. No chart library.

## UI rules

- Use the shared classes in `index.css` (`page-title`, `section-title`, `card`, `field`, `link`, `btn-*`).
- Forms use `useForm` with `noValidate`, and `FormField` shows the message under the field.
- Success messages are toasts. Form errors stay next to the form.
- Lists show a `Skeleton` while loading and an `EmptyState` with a next step when empty.
- Ask with `ConfirmBox` before anything that cannot be undone. No `alert` or `window.confirm`.
- Dashboard tabs live in the URL (`?tab=`).

## Date rules

- The database stores UTC. Everything shown, printed or exported uses Asia/Karachi, through `utils/dates.js` on the client
  and on the server. Never format a date without a time zone.
- The event form reads and writes Pakistan time with `toInputValue` and `fromInputValue`.

## Theme rules

- Dark is the default. The theme is `data-theme` on `<html>`, and the user's choice is saved in `localStorage`.
- Use the color tokens from `index.css` (`bg-surface`, `text-heading`, `text-muted`, `border-line`, `text-accent`,
  `text-danger` and so on), never `bg-white`, `text-slate-*` or `dark:` classes. A new token needs a light and a dark value.
- `primary-*` directly is only for solid indigo areas with white text, such as buttons and the footer.
- The small script in `index.html` sets the theme before the first paint. The two page colors there must match
  `--color-page`.
- The dark values are inside `@media screen`, so anything printed is light.
- `Certificate` keeps fixed light colors and uses no tokens. Show ticket QR codes with `TicketQr` (white background).
- Normal text needs a contrast of at least 4.5:1 in both themes, large text 3:1.

## Animation rules

- Speeds and entrance styles live in `utils/motion.js`. Reuse them instead of writing new ones.
- Import components with `import * as m from 'motion/react-m'` (`m.div`). `LazyMotion` in `main.jsx` is strict, so
  `motion.div` throws an error.
- Simple hover, press and grow effects are CSS in `index.css`. Use motion for entrances, sliding markers and the
  celebration effects.
- Keep animations short and never make a click wait: only the new page fades in, and confetti ignores the pointer.
- Respect reduced motion: `MotionConfig` handles movement, `useReducedMotion` handles CountUp, Confetti and
  SuccessTick, and CSS animations use `motion-safe:` or the media query in `index.css`.
- Never animate the certificate. It must print the same every time.

## Deployment

- One Netlify site: `client/dist` as static files, Express as one function under `/api`. The same domain is needed for the
  `sameSite: 'strict'` cookie. In `netlify.toml` the `/api/*` redirect must stay above the catch-all.
- Variables in Netlify: `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`. `CLIENT_URL` falls back to Netlify's own `URL`.
- A function can stop as soon as the reply is sent. Finish all database work before replying, never in `res.on('finish')`.
- Nothing may be kept in memory between requests except the database connection. Rate limits are in MongoDB.
- `req.ip` comes from Netlify's `x-nf-client-connection-ip` header. Do not set `trust proxy` or read `X-Forwarded-For`.
- The live site and local development share the `campushub` database, so the seed also resets the live site.
- The free plan runs functions in Ohio, far from the Mumbai database. Measure before changing the region or the cluster.

## Tests

- `npm test` in `server/` runs the API tests with Node's own test runner. Add tests there when an API rule changes.
- Each test file has its own database (`campushub_test_<file>`), set by `DB_NAME` in `tests/helpers.js` and dropped afterwards.
  Tests must never use the real database.

## Commands

- `server/`: `npm run dev`, `npm start`, `npm run seed` (deletes existing data first), `npm run migrate` (keeps data, safe to
  run twice), `npm test`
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
- Error responses are `{ success: false, message }`, plus `errors: { field: message }` when a form field is wrong
  (third argument of `ApiError`). Success responses include `success: true`.
- Read environment variables only through `config/env.js`. Never commit `.env`.
- Public event filters live in the URL query string, not in component state.
- Never pass `req.body` straight to a model. Pick the allowed fields, so clients cannot set `role` or `status`.
- Use `requireFields(...)` for required text input. Detailed rules belong in the Mongoose models.
- Never return passwords. Load the hash only with `.select('+password')`.
- Create users with `create()` or `save()`, not `insertMany()` or `updateOne()`, which skip password hashing.
- Client: call the API only through `api/axios.js`. Use the color tokens, not raw Tailwind colors (see Theme rules).
- When a milestone is done: run everything, fix errors, update this file and the README,
  then commit as `Milestone N: short description`.
