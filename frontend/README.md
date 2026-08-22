# ChatNova — Real-Time Chat (Frontend)

Frontend-only real-time chat app. No backend yet — everything runs against
mock data and a mock WebSocket so the UI is fully demoable on its own.

## Stack

- React (Vite)
- Material UI (component library) + plain CSS (design tokens, custom bits)
- Redux Toolkit — conversations, messages, typing state, auth
- React Context — the live WebSocket connection (`SocketContext`) and theme mode (`ThemeModeContext`)
- Native WebSocket API via a `useWebSocket` hook (falls back to an in-memory `MockSocket` until `VITE_WS_URL` is set)

## Run it

```
npm install
npm run dev
```

## Connecting the real backend later

Copy `.env.example` to `.env` and set `VITE_WS_URL` to your Node.js WebSocket
server (e.g. `ws://localhost:4000`). `useWebSocket` will connect to it
directly — no other code changes needed. The expected message envelope is:

```
{ type: 'message' | 'typing' | 'presence' | 'ack', payload: {...} }
```

Swap `src/services/mockData.js` for real REST calls (login, chat history)
whenever the backend's HTTP API is ready.

## Structure

```
src/
├── components/
│   ├── chat/       ChatWindow, ChatHeader, MessageBubble, MessageInput, TypingIndicator
│   ├── sidebar/     Sidebar, ChatListItem, SearchBar
│   ├── common/      PresenceAvatar
│   └── layout/      AppLayout
├── context/         SocketContext, ThemeModeContext
├── store/           Redux Toolkit store + slices (auth, chat, ui)
├── hooks/           useWebSocket
├── services/        mockData, mockSocket
├── pages/           Login, ChatPage
├── routes/          AppRoutes, ProtectedRoute
├── theme/           muiTheme
└── utils/           formatTime
```
