# Viva questions

Short answers, with the file to open if the examiner wants to see the code.

## The project in one minute

CampusHub lets university societies run their events online. Organizers create events, an admin approves them, and
students register for a limited number of seats and get a ticket with a QR code. At the event, the organizer marks
attendance with the ticket code, and attended students get a certificate that anyone can verify.

The client is React, the API is Express, and the data is in MongoDB Atlas. On Netlify, the client is served as static
files and the API runs as a function.

## Architecture

**What happens when a student clicks Register?**
React sends `POST /api/events/:id/register` with Axios, and the browser adds the login cookie. Express runs `protect`
(who are you), `authorize('student')` (may you do this) and `validateId`, then the controller. It changes the database in
a transaction and replies with the ticket as JSON.
See `routes/eventRoutes.js` and `controllers/registrationController.js`.

**What does MVC mean here?**
Models describe the data and its rules, controllers contain the logic, and the React pages are the view. Routes only
connect a URL to a controller.

**Why are `app.js` and `server.js` separate?**
`app.js` sets up Express: middleware, routes and error handling. `server.js` connects to the database and listens on a
port. So the same app also runs in the tests and as a Netlify Function, where nothing listens on a port.

**How does the central error handler work?**
Express treats middleware with four parameters `(err, req, res, next)` as an error handler. It comes last, so errors from
every route reach it. It turns them into one JSON format with the right status, such as 400 for validation and 409 for
duplicates. Unexpected errors are logged, and the user only sees a general message. See `middleware/errorHandler.js`.

**What is CORS, and why is it needed?**
Browsers stop a page from reading replies of another origin unless that server allows it. In development, the client
(port 5173) and the API (port 5000) are different origins, so the server allows only `CLIENT_URL`. On Netlify both have
the same address, so CORS is not needed there.

## Login and security

**What is the difference between authentication and authorization?**
Authentication checks who you are: `protect` verifies the token and returns 401 if it fails. Authorization checks what you
may do: `authorize('admin')` compares your role and returns 403. See `middleware/auth.js`.

**Why keep the JWT in an httpOnly cookie instead of localStorage?**
Any script on the page can read localStorage, so an XSS attack could steal the token. JavaScript cannot read an httpOnly
cookie, and the browser sends it automatically. See `utils/authCookie.js`.

**Then why is localStorage fine for the theme?**
A theme is not secret. If a script reads it, nothing is lost.

**What about CSRF, where another site sends requests with the user's cookie?**
On the live site the cookie has `sameSite: 'strict'`, so the browser does not send it with requests that come from other
sites. It is also `secure`, so it only travels over HTTPS.

**How are passwords protected?**
A `pre('save')` hook hashes them with bcrypt, which adds a salt and is slow on purpose to make guessing harder.
`select: false` leaves the hash out of queries, and a `toJSON` transform removes it from replies. See `models/User.js`.

**What stops someone registering as an admin?**
The controller picks only name, email, password and roll number from the request and sets `role: 'student'` itself. Any
role the client sends is ignored.

**If React already has protected routes, why check roles on the server too?**
Client code can be changed, or skipped by calling the API directly. React only controls what the user sees, and the server
protects the data.

**How does the user stay logged in after a refresh?**
A refresh clears React's state, but the browser keeps the cookie. `AuthContext` calls `/api/auth/me` at the start, the
server verifies the cookie and returns the user.

**How do you handle an expired session?**
An Axios interceptor checks every reply. On a 401, except from the login form, it clears the user and shows a message.
`ProtectedRoute` then opens the login page and remembers where the user was.

**What is NoSQL injection, and how do you prevent it?**
If a login form accepted objects, `{ "email": { "$gt": "" } }` would match any user. `requireFields` accepts only text for
these fields, so such a request gets a 400.

**How does the rate limit work?**
After 10 failed logins from one IP address, more attempts are refused for 15 minutes. Successful logins do not count,
because many students share one campus address. See `middleware/rateLimiter.js`.

## Database

**How do you stop a student registering twice for the same event?**
Registration has a unique index on `event + student`. MongoDB itself refuses the duplicate, even if two requests arrive
together, and the error handler returns a 409.

**How do you prevent overbooking when two students register at the same moment?**
One atomic `findOneAndUpdate` adds 1 to `registrationCount` only if it is still below the capacity. MongoDB changes the same
event one request at a time, so the second student no longer matches the condition and is refused.

**Why is it not enough to count the registrations and then save?**
There is a gap between the check and the save. Two requests can both see one free seat and then both save. This is called a
race condition.

**What is a transaction, and why use one here?**
It groups several database changes so that all of them happen or none. Registering changes the seat count and creates the
registration. If only one of them happened, the count would be wrong.

**Why store the count but calculate the seats left?**
The atomic check needs the count and the capacity in the same document, and the transaction keeps the count correct.
`seatsLeft` is simply capacity minus count, so it is a Mongoose virtual and can never be out of step.

**What is aggregation, and where do you use it?**
It processes documents in steps inside the database. For example, `$group` adds up `registrationCount` for each category.
The server gets six totals instead of loading every registration. See `controllers/statsController.js`.

**Why does an event store its own society when the organizer already has one?**
An organizer can move to another society. The event keeps the society that ran it, so old events and certificates stay
correct.

**What is a migration, and why is it safe to run twice?**
It changes existing data to fit a new structure, here from society names to links. It only touches records in the old
format, so a second run finds nothing to change. See `seed/migrate.js`.

## Events and approval

**How do you stop an organizer editing someone else's event?**
`authorize('organizer')` only checks the role. The controller then compares the event's `organizer` with `req.user._id` and
returns 403 if they differ. See `utils/findOwnEvent.js`.

**Why does an approved event go back to pending when it is edited?**
Otherwise an organizer could get a harmless event approved and then change it completely.

**Why return 404 instead of 403 for someone else's unapproved event?**
A 403 would confirm that the event exists. A 404 reveals nothing.

**How does pagination work, and why on the server?**
MongoDB uses `skip((page - 1) * limit)` and `limit(limit)`, and a separate count gives the number of pages. The server sends
only one page, so it stays fast with many events.

## Waitlist and feedback

**How does the waitlist avoid overbooking?**
Cancelling, choosing the next student and creating their ticket happen in one transaction. All of these requests change the
same event document, so MongoDB makes conflicting ones wait or retry. See `utils/waitlist.js`.

**Why can a new student not grab a seat that was just freed?**
The seat is freed and given to the waitlist in the same transaction. Other requests only see the result, where the event is
still full.

**Why is feedback stored on the registration and not in its own collection?**
A registration is already unique per student and event, so there can only be one feedback each. The update also requires
`attended: true`, so the permission check and the save are one step.

## Attendance and certificates

**How do you stop a ticket being marked twice?**
One `findOneAndUpdate` looks for the registration with `attended: false` and sets it to true. If two requests arrive
together, only the first still matches, and the second gets "already marked".

**Why is the 2-hour rule checked on the server?**
The page hides the code box, but anyone can call the API directly or change the clock of their computer. The server uses
its own clock.

**How can someone trust a certificate?**
Each has a random 12-character ID that is impractical to guess. The verification page looks it up in the database, so a
changed name on a PDF does not match what the page shows. See `utils/codes.js`.

**What is CSV formula injection?**
Spreadsheets run cells that start with `=`, `+`, `-` or `@` as formulas, so a student could register with a formula as their
name. `toCsv` puts an apostrophe in front, which makes it plain text.

**Why use the browser's print dialog instead of a PDF library?**
The certificate is a normal React component, and print CSS sets it to A4 landscape and hides the navbar. This gives a sharp
PDF without a large package.

**How is the attendance rate calculated?**
Attended divided by registered, only for approved events that have started. Future events would make the rate look too low,
because nobody could have attended yet.

## React

**Why keep the search filters in the URL instead of only in React state?**
They survive a refresh, work with the back button and can be shared as a link. `useSearchParams` reads them.

**What is a custom hook? Give an example.**
A function that starts with `use` and shares logic between components. `useFetch` loads data and gives back the data, the
error and a `reload` function, so the pages do not repeat that code.

**Where do you use Context, and why?**
For the user, the toasts and the theme. Many components need them, and Context avoids passing them through every level as
props.

**What is an error boundary?**
A React component that catches errors while its children render and shows a message instead of a blank page. It does not
catch errors in event handlers or API calls, so those use `try/catch`.

**Why validate on both the client and the server?**
The client check gives quick feedback, but anyone can skip it. The server check protects the data, and its `errors` object
tells the form which field each message belongs to.

**How does the theme work?**
The `<html>` element has a `data-theme` attribute. Components use color names like `bg-surface`, and the CSS gives those
names other values for each theme. No component needs to know which theme is on.

## Deployment

**How does the site run on Netlify?**
Netlify builds the React app and serves it as static files. The whole Express app runs as one function.
`netlify.toml` sends `/api/*` to it, and `serverless-http` turns Netlify's event into a normal Express request.
See `netlify.toml` and `server/netlify/functions/api.js`.

**What is a serverless function?**
Code that runs only when a request arrives. There is no server to look after, and Netlify starts more copies when there is
more traffic. The price is the cold start: the first request after a pause is slower.

**Why cache the database connection?**
Connecting takes much longer than a query. A function stays in memory for a while between requests, so `connectDB` keeps
the connection in a variable and reuses it. See `config/db.js`.

**Why are the rate limits stored in MongoDB?**
Several copies of the function can run at once, and each has its own memory. Counted in memory, an attacker would get 10
attempts per copy. In MongoDB, all copies share one count. See `utils/MongoRateLimitStore.js`.

**How does the function know the visitor's IP address?**
Netlify puts it in the `x-nf-client-connection-ip` header. `X-Forwarded-For` is not used, because a visitor can send any
value in it.

**Why does refreshing `/events` work, although there is no such file?**
Every address that is not a file or the API gets `index.html`. React then starts and React Router shows the right page.

**Why name the time zone everywhere?**
Netlify's servers use UTC, and a visitor's device can be set to any zone. The database stores UTC, and everything shown,
printed or exported uses Asia/Karachi, so an event at 10:00 is 10:00 for everyone.

**Where are the secrets?**
In `server/.env` on the computer and in Netlify's environment variables. `.env` is in `.gitignore`. The code only contains
the names of the variables.

## Testing

**What do the tests check?**
They send real requests to the API and check the replies and the database: roles, approval, seats, waitlist, attendance,
certificates, rate limits and the Netlify function. Run them with `npm test` in `server/`.

**How do you test overbooking?**
Eight students register for three seats at the same moment. Exactly three must succeed, and the stored count must match the
registrations. See `tests/registrations.test.js`.

**Can the tests damage the real data?**
No. Each test file uses its own database, such as `campushub_test_auth`, and deletes it at the end.

## If they ask what you would improve

- Email the ticket, and tell students when they get a seat from the waitlist
- Scan the ticket QR code with the camera instead of typing the code
- Password reset by email
- Run the function close to the database, which needs a paid Netlify plan
