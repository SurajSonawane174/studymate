import { useState, useEffect, useCallback, useRef } from "react";
import ChatList from "./components/ChatList";
import ChatWindow from "./components/ChatWindow";
import SettingsPanel from "./components/SettingsPanel";
import WelcomePanel from "./components/WelcomePanel";
import { NewChatModal, NewGroupModal } from "./components/Modals";
import { SocketProvider, useSocket } from "./socket/SocketContext";
import { SettingsProvider } from "./context/SettingsContext";
import { API_BASE, playNotificationSound } from "./utils/helpers";
import { useSettings } from "./context/SettingsContext";

// ─── Inner app (needs socket + settings contexts) ────────────────
function AppInner({ currentUser }) {
  const [chats, setChats] = useState([]);
  const [loadingChats, setLoadingChats] = useState(true);
  const [activeChat, setActiveChat] = useState(null);
  const [view, setView] = useState("chats"); // "chats" | "settings"
  const [modal, setModal] = useState(null); // null | "newChat" | "newGroup"
  const [unreadMap, setUnreadMap] = useState({});
  const { onMessage } = useSocket() || {};
  const { settings } = useSettings();

  // Fetch chats
  const fetchChats = useCallback(async () => {
    setLoadingChats(true);
    try {
      const res = await fetch(API_BASE, { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setChats(data);
      }
    } catch (_) {}
    setLoadingChats(false);
  }, []);

  useEffect(() => { fetchChats(); }, [fetchChats]);

  // Socket: new incoming message → update chat list + unread badge
  useEffect(() => {
    if (!onMessage) return;
    return onMessage((msg) => {
      const chatId = msg.chat?._id || msg.chat;
      // Update latest message in list
      setChats((prev) => {
        const idx = prev.findIndex((c) => c._id === chatId);
        if (idx === -1) { fetchChats(); return prev; }
        const updated = [...prev];
        updated[idx] = { ...updated[idx], latestMessage: msg, updatedAt: msg.createdAt };
        // Sort to top
        updated.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        return updated;
      });
      // Unread badge if not in active chat
      if (activeChat?._id !== chatId && msg.sender?._id !== currentUser?._id) {
        setUnreadMap((prev) => ({ ...prev, [chatId]: (prev[chatId] || 0) + 1 }));
        if (settings.notificationSound) playNotificationSound();
      }
    });
  }, [onMessage, activeChat, currentUser?._id, settings.notificationSound, fetchChats]);

  const handleSelectChat = (chat) => {
    setActiveChat(chat);
    setView("chats");
    // Clear unread
    setUnreadMap((prev) => { const n = { ...prev }; delete n[chat._id]; return n; });
  };

  const handleChatCreated = (chat) => {
    setModal(null);
    setChats((prev) => {
      const exists = prev.find((c) => c._id === chat._id);
      return exists ? prev.map((c) => c._id === chat._id ? chat : c) : [chat, ...prev];
    });
    handleSelectChat(chat);
  };

  const isMobile = window.innerWidth < 768;

  // Mobile: show either list or chat
  const showList = !isMobile || !activeChat || view === "settings";
  const showChat = !isMobile || (activeChat && view === "chats");

  return (
    <div style={{
      display: "flex", height: "100%", fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
      position: "relative", overflow: "hidden",
      fontSize: settings.fontSize === "small" ? 13 : settings.fontSize === "large" ? 17 : 15,
    }}>
      <style>{`
        * { box-sizing: border-box; }
        @keyframes bubbleIn { from{opacity:0;transform:scale(0.9)} to{opacity:1;transform:scale(1)} }
        @keyframes wa-blink { 0%,80%,100%{opacity:.25} 40%{opacity:1} }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #2A3942; border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: #3D4A52; }
      `}</style>

      {/* LEFT: Chat list / Settings */}
      {showList && (
        <div style={{
          width: isMobile ? "100%" : 360,
          minWidth: isMobile ? "100%" : 300,
          maxWidth: isMobile ? "100%" : 420,
          borderRight: "1px solid #2A3942",
          display: "flex", flexDirection: "column",
          position: "relative", flexShrink: 0,
        }}>
          {view === "settings" ? (
            <SettingsPanel currentUser={currentUser} onClose={() => setView("chats")} />
          ) : (
            <ChatList
              chats={chats}
              currentUser={currentUser}
              activeChat={activeChat}
              loadingChats={loadingChats}
              unreadMap={unreadMap}
              onSelect={handleSelectChat}
              onNewChat={() => setModal("newChat")}
              onNewGroup={() => setModal("newGroup")}
              onOpenSettings={() => setView("settings")}
            />
          )}

          {/* Modals portal over left panel */}
          {modal === "newChat" && (
            <NewChatModal onClose={() => setModal(null)} onChatCreated={handleChatCreated} />
          )}
          {modal === "newGroup" && (
            <NewGroupModal onClose={() => setModal(null)} onGroupCreated={handleChatCreated} />
          )}
        </div>
      )}

      {/* RIGHT: Chat or welcome */}
      {showChat && (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
          {activeChat ? (
            <ChatWindow
              chat={activeChat}
              currentUser={currentUser}
              onBack={() => { setActiveChat(null); }}
              onOpenChatInfo={() => {/* TODO: chat info panel */}}
            />
          ) : (
            <WelcomePanel />
          )}
        </div>
      )}
    </div>
  );
}

// ─── Root export: wraps providers ───────────────────────────────
export default function WhatsAppApp({ currentUser, fullPage = false }) {
  const containerStyle = fullPage
    ? { position: "fixed", inset: 0, zIndex: 1000 }
    : { width: "100%", height: "100vh" };

  return (
    <SettingsProvider>
      <SocketProvider currentUser={currentUser}>
        <div style={{ ...containerStyle, background: "#111B21" }}>
          <AppInner currentUser={currentUser} />
        </div>
      </SocketProvider>
    </SettingsProvider>
  );
}
