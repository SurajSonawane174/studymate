# WhatsApp Clone — Integration Guide

## File Structure
```
src/
├── WhatsAppApp.jsx              ← Root component (import this)
├── components/
│   ├── Avatar.jsx
│   ├── ChatList.jsx             ← Left sidebar
│   ├── ChatWindow.jsx           ← Right message area
│   ├── MessageBubble.jsx        ← Individual message
│   ├── Modals.jsx               ← New chat / new group
│   ├── SettingsPanel.jsx        ← Full settings UI
│   ├── Ticks.jsx                ← ✓ ✓✓ blue ticks
│   ├── TypingIndicator.jsx      ← Animated dots
│   └── WelcomePanel.jsx         ← Empty state
├── context/
│   └── SettingsContext.js       ← App-wide settings
├── socket/
│   ├── SocketContext.js         ← Frontend socket
│   └── socket.server.js        ← Backend socket (copy to server)
└── utils/
    └── helpers.js               ← Shared utilities
```

## 1. Install dependencies
```bash
npm install socket.io-client    # Frontend
npm install socket.io           # Backend
```

## 2. Use the component
```jsx
// In your main App.jsx or layout
import WhatsAppApp from "./WhatsAppApp";

// As full-page app:
{currentUser && <WhatsAppApp currentUser={currentUser} fullPage />}

// As embedded (takes full height of parent):
{currentUser && <WhatsAppApp currentUser={currentUser} />}
```

## 3. Backend socket setup
Copy `socket/socket.server.js` to your server and call `initSocket(server)`:
```js
// server.js
const express = require("express");
const http = require("http");
const { initSocket } = require("./socket.server");

const app = express();
const server = http.createServer(app);
initSocket(server);
server.listen(5000);
```

## 4. Environment variable
```env
VITE_SOCKET_URL=http://localhost:5000   # or your production URL
```

## 5. Features implemented

### Real-time
- ✅ Online/offline presence (green dot)
- ✅ Typing indicator (animated dots in header + chat list)
- ✅ Message delivery (single ✓ sent, double ✓✓ delivered, blue ✓✓ seen)
- ✅ Real-time message push via Socket.io
- ✅ Notification sound on new message

### Messages
- ✅ Text messages
- ✅ File/image attachments
- ✅ Reply-to with quote preview
- ✅ Optimistic UI (message appears instantly, confirmed when server responds)
- ✅ Date dividers (Today, Yesterday, date)
- ✅ Context menu (reply, copy, delete)
- ✅ Deleted message placeholder

### Chats
- ✅ 1-on-1 chat by MIS number
- ✅ Group chat creation (multi-step)
- ✅ Unread message badges
- ✅ Filter tabs: All / Unread / Groups
- ✅ Search chats

### Settings (persisted to localStorage)
- ✅ Read receipts toggle (disables blue ticks for others)
- ✅ Last seen visibility
- ✅ Profile photo visibility
- ✅ Notifications toggle
- ✅ Notification sound toggle
- ✅ Theme (dark/light)
- ✅ Font size (small/medium/large)
- ✅ Wallpaper color
- ✅ Enter to send toggle

## 6. Backend message schema additions (recommended)
To support tick statuses, add to your Message model:
```js
readBy: [{ type: ObjectId, ref: "User" }],
deliveredTo: [{ type: ObjectId, ref: "User" }],
deleted: { type: Boolean, default: false },
replyTo: { type: ObjectId, ref: "Message" },
```
