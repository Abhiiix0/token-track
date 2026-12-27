# TrackToken
 
Real-time queue management for clinics. Patients scan a QR code, get a token and track their turn live on their phone, so they don't have to sit in a waiting room.
 
> **Status:** in development
 
## Features
 
**Patient**
- Join the queue by scanning a QR code, with no account needed
- Get a token number and a private lookup code
- See the token being served, people ahead and estimated wait, all live
- Search by lookup code to reopen a ticket
 
**Admin**
- Log in and see today's tickets live
- Call the next patient
- Mark tickets as done, skip or remove them, or return a skipped patient to the queue
 
## Tech Stack
 
| Part | Technology |
|---|---|
| Frontend | Angular, TypeScript |
| Backend | Node.js, Express, TypeScript |
| Real-time | Socket.IO |
| Database | PostgreSQL, Prisma |
| Auth | JWT, bcrypt |
 
## How It Works
 
1. The patient scans the QR code and enters their name and phone number.
2. The server creates a ticket and returns a token number and lookup code.
3. The admin calls the next patient from the dashboard.
4. The server saves the change, then Socket.IO updates every open page.
 
HTTP requests change the data. Sockets only announce the changes.
 
## Data Model
 
One **Clinic** has many **Tickets**.
 
- **Clinic:** name and admin login details
- **Ticket:** patient details, token number, lookup code, position, status and timestamps
 
Ticket status: `WAITING`, `SERVING`, `DONE`, `SKIPPED` or `REMOVED`
 
Token numbers restart at 1 each day. The lookup code is unique and random, so patients can't easily open each other's tickets.
 
## API
 
| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/clinics/:clinicId/tickets` | Join the queue | Public |
| GET | `/tickets/:lookupCode` | Get ticket details | Public |
| POST | `/auth/login` | Admin login | Public |
| GET | `/admin/tickets` | List today's tickets | Admin |
| POST | `/admin/queue/next` | Call the next patient | Admin |
| PATCH | `/admin/tickets/:id` | Update ticket status | Admin |
 
## Project Structure
 
```
queue-live/
├── frontend/    Angular app
├── backend/     Express API, Socket.IO and Prisma
└── docs/        User flow and ER diagrams
```
 
## Roadmap
 
- [x] User flow and data model
- [ ] Backend setup and database
- [ ] Join queue and ticket lookup
- [ ] Admin login and queue actions
- [ ] Live updates with Socket.IO
- [ ] Angular frontend
- [ ] Deployment
 
