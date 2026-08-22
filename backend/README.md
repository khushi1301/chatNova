# chatNova — Chat Backend

Express + native `ws` WebSocket server + MongoDB (Mongoose). Built to match
the frontend's `useWebSocket` hook exactly — point `VITE_WS_URL` at this
server and it works with no frontend changes.

## Stack
- Node.js + Express — REST API
- `ws` — WebSocket server (mounted at `/ws` on the same HTTP server as Express)
- MongoDB + Mongoose — persistence
- JWT (`jsonwebtoken`) — stateless auth, access + refresh tokens
- `bcrypt` — password hashing
- `multer` — file attachment uploads (stored locally under `uploads/`, swap for S3 later)
- No Redis — single-instance only for now (see "Scaling" below)

## Setup
```bash
npm install
cp .env.example .env     # then edit MONGO_URI etc. if needed
npm run dev               # nodemon, auto-restarts on change
# or: npm start
```

Requires a running MongoDB instance (local or Atlas) at the URI in `.env`.

## REST API

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | `{ name, email, password }` → user + tokens |
| POST | `/api/auth/login` | — | `{ email, password }` → user + tokens |
| POST | `/api/auth/refresh` | — | `{ refreshToken }` → new access token |
| POST | `/api/auth/logout` | — | no-op (stateless JWT) |
| GET | `/api/users/search?q=` | ✓ | search users by name |
| GET | `/api/conversations` | ✓ | list the current user's conversations |
| POST | `/api/conversations` | ✓ | `{ otherUserId }` → find-or-create a direct conversation |
| GET | `/api/conversations/:id/messages` | ✓ | paginated history (`?before=&limit=`) |
| PATCH | `/api/conversations/:id/read` | ✓ | mark a conversation as read |
| POST | `/api/conversations/attachments` | ✓ | multipart upload (`field: file`) → `{ url, fileName, mimeType, size }` |

Protected routes expect `Authorization: Bearer <accessToken>`.

## WebSocket protocol

Connect to `ws://localhost:4000/ws?token=<accessToken>` (JWT passed as a
query param since browsers can't set custom WS handshake headers).

Every frame — in both directions — is:
```json
{ "type": "message" | "typing" | "presence" | "ack", "payload": { ... } }
```

- **`message`** (client → server): `{ conversationId, text, clientId, attachment? }`.
  Server persists it, sends `ack` back to the sender, and relays `message` to
  the other participant(s) if they're online.
- **`typing`** (client → server → other participants): `{ conversationId, isTyping }`.
  Not persisted, just relayed live.
- **`presence`** (server → client): `{ userId, status }`, broadcast automatically
  on connect/disconnect to everyone who shares a conversation with that user.
- **`ack`** (server → client): `{ clientId, status: 'delivered', messageId }`,
  lets the frontend flip its optimistic message from "sent" to "delivered".

## Project structure
```
chat-backend/
├── server.js                 → HTTP server bootstrap, connects Mongo, attaches WS
├── src/
│   ├── app.js                  → Express app (middleware + routes)
│   ├── config/                 → env.js, db.js
│   ├── models/                 → User, Conversation, Message (Mongoose schemas)
│   ├── routes/                 → auth, users, conversations
│   ├── controllers/            → thin HTTP handlers
│   ├── services/                → business logic shared by REST + sockets
│   ├── middlewares/             → auth, validate (Zod), errorHandler
│   └── sockets/
│       ├── index.js             → WS server, handshake auth, heartbeat
│       ├── connectionManager.js → userId → live socket(s) map
│       └── handlers/            → message, typing, presence
└── uploads/                    → local attachment storage (dev only)
```

## Notes / next steps
- **Scaling**: this uses an in-memory `connectionManager` — fine for one
  server process. Running multiple instances needs Redis pub/sub so a
  message can reach a user whose socket lives on a different instance.
- **Read receipts**: `PATCH /conversations/:id/read` marks everything read;
  you could split this into a `read` socket event if you want live read
  receipts instead of poll-on-focus.
- **Attachments**: currently written to local disk and served via
  `express.static('/uploads')`. Swap the multer storage engine for
  `multer-s3` (or similar) when you're ready for cloud storage.
