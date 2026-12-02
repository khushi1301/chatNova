# ChatNova<img width="959" height="423" alt="image" src="https://github.com/user-attachments/assets/d0e0da5c-69a7-407f-8500-47f6e9e5972a" />


A real-time 1:1 chat app — React + Redux Toolkit on the frontend, Express +
native WebSocket (`ws`) + MongoDB on the backend. Built for instant delivery,
live presence, read receipts, and the small details (reactions, replies,
edit/delete, pin/mute) that make a chat app feel finished.

## Features

- **Real-time messaging** over a native WebSocket connection, with REST as
  the source of truth for history and auth
- **Presence** — online / away / offline, with "last seen X ago" when offline
- **Read receipts** — ✓ sent → ✓✓ delivered → ✓✓ read (mint), updated live
- **Typing indicators**
- **Emoji reactions** on any message
- **Reply-to** with a quoted preview
- **Edit & delete** your own messages
- **Image / file attachments** with inline previews
- **Pin & mute** conversations from a hover menu
- **Search** across conversations with match highlighting
- **Reconnect handling** — auto-reconnect with a toast when the connection
  drops or comes back, and optimistic messages that flip to "failed — tap
  to retry" if no ack arrives
- **Notifications** — sound + browser notification for new messages when
  the tab isn't focused (skipped for muted conversations)
- **Unread badge** in the browser tab title
- JWT auth (access + refresh tokens), password hashing with bcrypt

## Stack

| | |
|---|---|
| Frontend | React , Redux Toolkit, React Router, MUI, Vite |
| Backend | Node.js, Express, `ws` (WebSocket), MongoDB + Mongoose |
| Auth | JWT (access + refresh), bcrypt |
| Uploads | Multer (local disk in dev — swap for S3/Cloudinary in prod) |

## Project structure

```
chatNova/
├── backend/               Express + WebSocket + MongoDB API
│   ├── server.js
│   ├── src/
│   │   ├── app.js
│   │   ├── config/         env.js, db.js
│   │   ├── models/         User, Conversation, Message
│   │   ├── routes/         auth, users, conversations
│   │   ├── controllers/
│   │   ├── services/       shared business logic (REST + sockets)
│   │   ├── middlewares/    auth, validate (Zod), errorHandler
│   │   └── sockets/        WS server, connection manager, event handlers
│   └── uploads/            local attachment storage (dev only)
└── frontend/               React + Redux Toolkit client
    └── src/
        ├── components/     chat/, sidebar/, layout/, common/
        ├── context/         SocketContext (WS connection)
        ├── hooks/           useWebSocket
        ├── store/slices/    authSlice, chatSlice, uiSlice
        ├── services/        api.js (REST client)
        └── utils/           formatTime, notificationSound
```

## Getting started

You'll need a MongoDB instance — a local install or a free
[Atlas](https://mongodb.com/atlas) cluster both work.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env    # edit MONGO_URI and JWT secrets
npm run dev              # http://localhost:4000, WS at ws://localhost:4000/ws
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env    # defaults already point at localhost:4000
npm run dev              # http://localhost:5173
```

Open the frontend URL in two different browsers (or one normal + one
incognito window), register two accounts, and start a conversation between
them to see the real-time features in action.

## Environment variables

**`backend/.env`**

| Variable | Description |
|---|---|
| `PORT` | API/WS server port (default `4000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | Long random strings (`openssl rand -hex 64`) |
| `JWT_ACCESS_EXPIRY` / `JWT_REFRESH_EXPIRY` | Token lifetimes (e.g. `15m`, `7d`) |
| `CLIENT_ORIGIN` | Frontend URL, for CORS |
| `UPLOAD_DIR` | Local folder for uploaded attachments |

**`frontend/.env`**

| Variable | Description |
|---|---|
| `VITE_API_URL` | REST API base, e.g. `http://localhost:4000/api` |
| `VITE_WS_URL` | WebSocket base, e.g. `ws://localhost:4000` |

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
| PATCH | `/api/conversations/:id/pin` | ✓ | toggle pin for the current user |
| PATCH | `/api/conversations/:id/mute` | ✓ | toggle mute for the current user |
| POST | `/api/conversations/attachments` | ✓ | multipart upload (`field: file`) → `{ url, fileName, mimeType, size }` |

Protected routes expect `Authorization: Bearer <accessToken>`.

## WebSocket protocol
<img 
https://github.com/user-attachments/assets/4c41c4f7-e34d-44c4-81c6-47e1fa9f520e
="957" height="437" alt="image" src="https://github.com/user-attachments/assets/5aa3b006-6625-4459-b859-728f20385648" />

Connect to `ws://localhost:4000/ws?token=<accessToken>` (JWT passed as a
query param, since browsers can't set custom headers on a WS handshake).

Every frame, in both directions, is `{ type, payload }`:

| Type | Direction | Payload |
|---|---|---|
| `message` | client → server | `{ conversationId, text, clientId, attachment?, replyTo? }` |
| `ack` | server → client | `{ clientId, status: 'delivered', messageId }` |
| `message` | server → client | the persisted message, relayed to other online participants |
| `typing` | client ↔ server | `{ conversationId, isTyping }` (not persisted, just relayed) |
| `presence` | server → client | `{ userId, status, lastSeenAt }`, broadcast on connect/disconnect |
| `reaction` | client → server → all | `{ conversationId, messageId, emoji, action: 'add'\|'remove' }` |
| `message:edit` | client → server → all | `{ conversationId, messageId, text }` |
| `message:delete` | client → server → all | `{ conversationId, messageId }` |
| `read` | server → client | `{ conversationId, readByUserId }`, sent to the message's original sender when the recipient reads it |


https://github.com/user-attachments/assets/860a79c2-252a-4e27-989d-09333ab8ab0e


## Notes & known limitations

- Single-instance only — presence and WebSocket routing are held in memory
  (`connectionManager.js`), so this doesn't yet scale horizontally. Add
  Redis pub/sub across instances before deploying more than one node.
- File attachments are stored on local disk in dev; swap the `multer`
  storage engine for S3/Cloudinary before production.
- No group chat support yet — conversations are 1:1 only.
