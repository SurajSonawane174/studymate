// ─── server.js (or index.js) additions ──────────────────────────
// Add this to your existing Express server setup
// npm install socket.io

const { Server } = require("socket.io");

/**
 * Call this function with your existing http server:
 *   const server = app.listen(PORT, ...);
 *   initSocket(server);
 */
function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      credentials: true,
    },
  });

  // Track online users: userId → Set of socketIds
  const onlineUsers = new Map();

  io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id);

    // ── User comes online ────────────────────────────────────────
    socket.on("user:online", ({ userId }) => {
      if (!onlineUsers.has(userId)) onlineUsers.set(userId, new Set());
      onlineUsers.get(userId).add(socket.id);
      socket.userId = userId;

      // Send current online list to newly connected user
      socket.emit("users:online", [...onlineUsers.keys()]);

      // Notify others
      socket.broadcast.emit("user:came-online", { userId });
    });

    // ── User goes offline ────────────────────────────────────────
    const handleOffline = (userId) => {
      if (!userId) return;
      const sockets = onlineUsers.get(userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          onlineUsers.delete(userId);
          io.emit("user:went-offline", { userId });
        }
      }
    };

    socket.on("user:offline", ({ userId }) => handleOffline(userId));
    socket.on("disconnect", () => handleOffline(socket.userId));

    // ── Chat rooms ───────────────────────────────────────────────
    socket.on("chat:join", ({ chatId }) => {
      socket.join(chatId);
    });

    socket.on("chat:leave", ({ chatId }) => {
      socket.leave(chatId);
    });

    // ── New message broadcast ────────────────────────────────────
    socket.on("message:new", (message) => {
      const chatId = message.chatId || message.chat?._id || message.chat;
      if (!chatId) return;
      // Emit to all others in the chat room
      socket.to(chatId).emit("message:received", message);
      // Mark as delivered to all online recipients
      socket.to(chatId).emit("message:delivered", {
        messageId: message._id,
        chatId,
      });
    });

    // ── Typing indicators ────────────────────────────────────────
    socket.on("typing:start", ({ chatId, userId }) => {
      socket.to(chatId).emit("typing:start", { chatId, userId });
    });

    socket.on("typing:stop", ({ chatId, userId }) => {
      socket.to(chatId).emit("typing:stop", { chatId, userId });
    });

    // ── Read receipts ────────────────────────────────────────────
    socket.on("messages:read", ({ chatId, msgIds, readBy }) => {
      // Notify sender their messages were read (blue ticks)
      socket.to(chatId).emit("messages:seen", { chatId, msgIds, readBy });
    });
  });

  return io;
}

module.exports = { initSocket };

// ─── Usage in server.js ──────────────────────────────────────────
/*
const express = require("express");
const http = require("http");
const { initSocket } = require("./socket");

const app = express();
const server = http.createServer(app);
initSocket(server);

server.listen(5000, () => console.log("Server running on port 5000"));
*/
