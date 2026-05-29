import { createContext, useContext, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

const SocketContext = createContext(null);

export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || window.location.origin;

export function SocketProvider({ currentUser, children }) {
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState({});
  const [typingMap, setTypingMap] = useState({});

  useEffect(() => {
    if (!currentUser?._id) return;

    const socket = io(SOCKET_URL, {
      withCredentials: true,
      transports: ["websocket", "polling"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      socket.emit("user:online", { userId: currentUser._id });
    });

    socket.on("disconnect", () => setConnected(false));

    socket.on("users:online", (users) => {
      const map = {};
      users.forEach((id) => (map[id] = true));
      setOnlineUsers(map);
    });

    socket.on("user:came-online", ({ userId }) =>
      setOnlineUsers((p) => ({ ...p, [userId]: true }))
    );

    socket.on("user:went-offline", ({ userId }) =>
      setOnlineUsers((p) => { const n = { ...p }; delete n[userId]; return n; })
    );

    socket.on("typing:start", ({ chatId, userId }) =>
      setTypingMap((p) => ({ ...p, [`${chatId}:${userId}`]: true }))
    );

    socket.on("typing:stop", ({ chatId, userId }) =>
      setTypingMap((p) => { const n = { ...p }; delete n[`${chatId}:${userId}`]; return n; })
    );

    return () => {
      socket.emit("user:offline", { userId: currentUser._id });
      socket.disconnect();
    };
  }, [currentUser?._id]);

  const joinChat = (chatId) => socketRef.current?.emit("chat:join", { chatId });
  const leaveChat = (chatId) => socketRef.current?.emit("chat:leave", { chatId });
  const emitTypingStart = (chatId) =>
    socketRef.current?.emit("typing:start", { chatId, userId: currentUser._id });
  const emitTypingStop = (chatId) =>
    socketRef.current?.emit("typing:stop", { chatId, userId: currentUser._id });
  const emitMessageSent = (msg) => socketRef.current?.emit("message:new", msg);
  const emitMessageRead = (chatId, msgIds) =>
    socketRef.current?.emit("messages:read", { chatId, msgIds, readBy: currentUser._id });
  const onMessage = (cb) => {
    socketRef.current?.on("message:received", cb);
    return () => socketRef.current?.off("message:received", cb);
  };
  const onMessagesRead = (cb) => {
    socketRef.current?.on("messages:seen", cb);
    return () => socketRef.current?.off("messages:seen", cb);
  };

  return (
    <SocketContext.Provider value={{
      socket: socketRef.current, connected, onlineUsers, typingMap,
      joinChat, leaveChat, emitTypingStart, emitTypingStop,
      emitMessageSent, emitMessageRead, onMessage, onMessagesRead,
    }}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);
