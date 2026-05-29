import { useState, useEffect, useRef, useCallback } from "react";

const API_BASE = "/api/chats";

const formatTime = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

const getInitials = (name = "") =>
  name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

const AVATAR_COLORS = [
  "#1D9E75", "#378ADD", "#D4537E", "#D85A30",
  "#7F77DD", "#BA7517", "#639922", "#3B6D11",
];
const avatarColor = (name = "") => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];

function Avatar({ name, size = 38, profilePic }) {
  if (profilePic) {
    return (
      <img
        src={profilePic}
        alt={name}
        style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }}
      />
    );
  }
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%", flexShrink: 0,
      background: avatarColor(name),
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.36, fontWeight: 600, color: "#fff", letterSpacing: "0.03em",
    }}>
      {getInitials(name)}
    </div>
  );
}

function TypingDots() {
  return (
    <span style={{ display: "inline-flex", gap: 3, alignItems: "center", padding: "2px 0" }}>
      {[0, 1, 2].map((i) => (
        <span key={i} style={{
          width: 6, height: 6, borderRadius: "50%", background: "#8696A0",
          animation: `blink 1.4s ${i * 0.2}s infinite`,
        }} />
      ))}
    </span>
  );
}

function MessageBubble({ msg, isMine }) {
  return (
    <div style={{
      display: "flex", justifyContent: isMine ? "flex-end" : "flex-start",
      marginBottom: 2,
    }}>
      <div style={{
        maxWidth: "72%", padding: "7px 12px 5px",
        background: isMine ? "#005C4B" : "#202C33",
        borderRadius: isMine ? "12px 12px 2px 12px" : "12px 12px 12px 2px",
        color: "#E9EDEF",
        fontSize: 14, lineHeight: 1.5, position: "relative",
        boxShadow: "0 1px 0.5px rgba(0,0,0,0.3)",
      }}>
        {msg.attachmentUrl && (
          <div style={{ marginBottom: 6 }}>
            <img
              src={msg.attachmentUrl}
              alt="attachment"
              style={{ maxWidth: "100%", borderRadius: 8, display: "block" }}
              onError={(e) => { e.target.style.display = "none"; }}
            />
          </div>
        )}
        {msg.content && <span>{msg.content}</span>}
        <span style={{
          fontSize: 11, color: "#8696A0", marginLeft: 8, float: "right",
          marginTop: 2, marginBottom: -2,
        }}>
          {formatTime(msg.createdAt)}
          {isMine && (
            <span style={{ marginLeft: 3, color: "#53BDEB" }}>✓✓</span>
          )}
        </span>
      </div>
    </div>
  );
}

function ChatWindow({ chat, currentUser, onClose }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const otherUser = chat.isGroupChat
    ? null
    : chat.users?.find((u) => u._id !== currentUser?._id || u.mis !== currentUser?.mis);

  const displayName = chat.isGroupChat ? chat.chatName : (otherUser?.name || chat.chatName);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/${chat._id}/messages`, { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch (_) {}
    setLoading(false);
  }, [chat._id]);

  useEffect(() => {
    setLoading(true);
    setMessages([]);
    fetchMessages();
    inputRef.current?.focus();
  }, [chat._id, fetchMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    setSending(true);
    setText("");
    try {
      const res = await fetch(`${API_BASE}/${chat._id}/messages`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: trimmed }),
      });
      if (res.ok) {
        const newMsg = await res.json();
        setMessages((prev) => [...prev, newMsg]);
      }
    } catch (_) {}
    setSending(false);
    inputRef.current?.focus();
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Header */}
      <div style={{
        background: "#202C33", padding: "10px 16px",
        display: "flex", alignItems: "center", gap: 12,
        borderBottom: "1px solid #2A3942", flexShrink: 0,
      }}>
        <button
          onClick={onClose}
          style={{
            background: "none", border: "none", color: "#8696A0",
            cursor: "pointer", fontSize: 20, padding: "2px 6px 2px 0",
            display: "flex", alignItems: "center",
          }}
          aria-label="Back"
        >
          ←
        </button>
        <Avatar name={displayName} size={40} profilePic={otherUser?.profilePic} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ color: "#E9EDEF", fontWeight: 500, fontSize: 15, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {displayName}
          </div>
          <div style={{ color: "#8696A0", fontSize: 12 }}>
            {chat.isGroupChat ? `${chat.users?.length} members` : (otherUser?.mis || "")}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div style={{
        flex: 1, overflowY: "auto", padding: "12px 16px",
        background: "#0B141A",
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Crect width='80' height='80' fill='%230B141A'/%3E%3C/svg%3E")`,
        display: "flex", flexDirection: "column",
      }}>
        {loading && (
          <div style={{ margin: "auto", color: "#8696A0", fontSize: 13 }}>Loading messages…</div>
        )}
        {!loading && messages.length === 0 && (
          <div style={{ margin: "auto", color: "#8696A0", fontSize: 13 }}>No messages yet. Say hi!</div>
        )}
        {messages.map((msg) => {
          const isMine = msg.sender?._id === currentUser?._id || msg.sender?.mis === currentUser?.mis;
          return <MessageBubble key={msg._id} msg={msg} isMine={isMine} />;
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{
        background: "#202C33", padding: "10px 12px",
        display: "flex", alignItems: "flex-end", gap: 10, flexShrink: 0,
      }}>
        <textarea
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Type a message"
          rows={1}
          style={{
            flex: 1, background: "#2A3942", border: "none", borderRadius: 10,
            padding: "9px 14px", color: "#E9EDEF", fontSize: 15,
            resize: "none", outline: "none", fontFamily: "inherit",
            lineHeight: 1.5, maxHeight: 100, overflowY: "auto",
            caretColor: "#00A884",
          }}
        />
        <button
          onClick={sendMessage}
          disabled={!text.trim() || sending}
          style={{
            width: 44, height: 44, borderRadius: "50%",
            background: text.trim() ? "#00A884" : "#2A3942",
            border: "none", cursor: text.trim() ? "pointer" : "default",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0, transition: "background 0.2s",
            color: "#fff", fontSize: 18,
          }}
          aria-label="Send"
        >
          ➤
        </button>
      </div>
    </div>
  );
}

function ChatList({ chats, loading, onSelect, currentUser, onNewChat }) {
  const [search, setSearch] = useState("");
  const filtered = chats.filter((c) => {
    const other = c.isGroupChat ? null : c.users?.find((u) => u.mis !== currentUser?.mis);
    const name = c.isGroupChat ? c.chatName : (other?.name || c.chatName);
    return name.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Header */}
      <div style={{
        background: "#202C33", padding: "16px 16px 12px",
        borderBottom: "1px solid #2A3942", flexShrink: 0,
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <span style={{ color: "#E9EDEF", fontWeight: 600, fontSize: 20 }}>Chats</span>
          <button
            onClick={onNewChat}
            style={{
              background: "none", border: "none", color: "#8696A0",
              cursor: "pointer", fontSize: 22, padding: 4,
              borderRadius: "50%", transition: "color 0.2s",
            }}
            aria-label="New chat"
            title="New chat"
          >
            ✏
          </button>
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search or start new chat"
          style={{
            width: "100%", background: "#2A3942", border: "none",
            borderRadius: 8, padding: "8px 14px", color: "#E9EDEF",
            fontSize: 14, outline: "none", fontFamily: "inherit",
            boxSizing: "border-box",
          }}
        />
      </div>

      {/* List */}
      <div style={{ flex: 1, overflowY: "auto", background: "#111B21" }}>
        {loading && (
          <div style={{ padding: 24, color: "#8696A0", fontSize: 13, textAlign: "center" }}>
            Loading chats…
          </div>
        )}
        {!loading && filtered.length === 0 && (
          <div style={{ padding: 24, color: "#8696A0", fontSize: 13, textAlign: "center" }}>
            No chats found
          </div>
        )}
        {filtered.map((chat) => {
          const other = chat.isGroupChat ? null : chat.users?.find((u) => u.mis !== currentUser?.mis);
          const name = chat.isGroupChat ? chat.chatName : (other?.name || chat.chatName);
          const latest = chat.latestMessage;
          const preview = latest?.content || (latest?.attachmentUrl ? "📎 Attachment" : "");
          return (
            <button
              key={chat._id}
              onClick={() => onSelect(chat)}
              style={{
                width: "100%", background: "none", border: "none",
                padding: "10px 16px", cursor: "pointer", display: "flex",
                alignItems: "center", gap: 12, textAlign: "left",
                borderBottom: "0.5px solid #1E2A31",
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = "#202C33"}
              onMouseLeave={(e) => e.currentTarget.style.background = "none"}
            >
              <Avatar name={name} size={48} profilePic={other?.profilePic} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <span style={{ color: "#E9EDEF", fontSize: 15, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 150 }}>
                    {name}
                  </span>
                  <span style={{ color: "#8696A0", fontSize: 12, flexShrink: 0, marginLeft: 8 }}>
                    {formatTime(chat.updatedAt)}
                  </span>
                </div>
                <div style={{ color: "#8696A0", fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginTop: 2 }}>
                  {preview || "\u00A0"}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function NewChatModal({ onClose, onChatCreated }) {
  const [mis, setMis] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAccess = async () => {
    if (!mis.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(API_BASE, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipientMis: mis.trim() }),
      });
      if (res.ok) {
        const chat = await res.json();
        onChatCreated(chat);
      } else {
        const data = await res.json();
        setError(data.message || "User not found");
      }
    } catch (_) {
      setError("Network error");
    }
    setLoading(false);
  };

  return (
    <div style={{
      position: "absolute", inset: 0, background: "rgba(0,0,0,0.6)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 10,
    }}>
      <div style={{
        background: "#202C33", borderRadius: 12, padding: 24,
        width: 280, boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
      }}>
        <div style={{ color: "#E9EDEF", fontWeight: 600, fontSize: 16, marginBottom: 16 }}>New Chat</div>
        <input
          value={mis}
          onChange={(e) => setMis(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAccess()}
          placeholder="Enter MIS number"
          autoFocus
          style={{
            width: "100%", background: "#2A3942", border: error ? "1px solid #F15C6D" : "none",
            borderRadius: 8, padding: "9px 14px", color: "#E9EDEF",
            fontSize: 14, outline: "none", fontFamily: "inherit",
            boxSizing: "border-box", marginBottom: 8,
          }}
        />
        {error && <div style={{ color: "#F15C6D", fontSize: 12, marginBottom: 8 }}>{error}</div>}
        <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
          <button
            onClick={onClose}
            style={{
              flex: 1, background: "#2A3942", border: "none", borderRadius: 8,
              padding: "9px", color: "#8696A0", cursor: "pointer", fontSize: 14,
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleAccess}
            disabled={loading || !mis.trim()}
            style={{
              flex: 1, background: "#00A884", border: "none", borderRadius: 8,
              padding: "9px", color: "#fff", cursor: "pointer", fontSize: 14,
              fontWeight: 500, opacity: !mis.trim() ? 0.6 : 1,
            }}
          >
            {loading ? "…" : "Start Chat"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ChatWidget({ currentUser }) {
  const [open, setOpen] = useState(false);
  const [chats, setChats] = useState([]);
  const [loadingChats, setLoadingChats] = useState(false);
  const [activeChat, setActiveChat] = useState(null);
  const [showNewChat, setShowNewChat] = useState(false);
  const [unread, setUnread] = useState(0);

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

  useEffect(() => {
    if (open) fetchChats();
  }, [open, fetchChats]);

  useEffect(() => {
    if (!open) setUnread(chats.length > 0 ? 0 : 0);
  }, [open, chats]);

  const handleChatCreated = (chat) => {
    setShowNewChat(false);
    setChats((prev) => {
      const exists = prev.find((c) => c._id === chat._id);
      return exists ? prev : [chat, ...prev];
    });
    setActiveChat(chat);
  };

  return (
    <>
      <style>{`
        @keyframes blink { 0%,80%,100%{opacity:.2} 40%{opacity:1} }
        @keyframes slideIn {
          from { transform: translateX(380px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
          from { transform: translateX(0); opacity: 1; }
          to { transform: translateX(380px); opacity: 0; }
        }
        @keyframes pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.12)} }
        .chat-fab:hover { background: #017561 !important; transform: scale(1.05); }
        .chat-fab:active { transform: scale(0.96); }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #2A3942; border-radius: 4px; }
      `}</style>

      {/* Floating Action Button */}
      <button
        className="chat-fab"
        onClick={() => setOpen((v) => !v)}
        style={{
          position: "fixed", bottom: 28, right: 28, zIndex: 1000,
          width: 58, height: 58, borderRadius: "50%",
          background: "#00A884", border: "none", cursor: "pointer",
          boxShadow: "0 4px 20px rgba(0,168,132,0.45)",
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "background 0.2s, transform 0.15s",
          fontSize: 26, color: "#fff",
        }}
        aria-label="Open chat"
      >
        {open ? "✕" : "💬"}
        {unread > 0 && !open && (
          <span style={{
            position: "absolute", top: 4, right: 4,
            width: 18, height: 18, borderRadius: "50%",
            background: "#EB2D31", color: "#fff",
            fontSize: 11, fontWeight: 700,
            display: "flex", alignItems: "center", justifyContent: "center",
            animation: "pulse 2s infinite",
          }}>
            {unread}
          </span>
        )}
      </button>

      {/* Sliding Panel */}
      {open && (
        <div
          style={{
            position: "fixed", bottom: 96, right: 28, zIndex: 999,
            width: 360, height: 580,
            background: "#111B21",
            borderRadius: 16,
            boxShadow: "0 12px 48px rgba(0,0,0,0.6)",
            overflow: "hidden",
            animation: "slideIn 0.28s cubic-bezier(0.34,1.2,0.64,1)",
            display: "flex", flexDirection: "column",
            fontFamily: "'Segoe UI', system-ui, sans-serif",
          }}
        >
          {/* Relative wrapper for modal overlay */}
          <div style={{ position: "relative", height: "100%", display: "flex", flexDirection: "column" }}>
            {activeChat ? (
              <ChatWindow
                chat={activeChat}
                currentUser={currentUser}
                onClose={() => setActiveChat(null)}
              />
            ) : (
              <ChatList
                chats={chats}
                loading={loadingChats}
                currentUser={currentUser}
                onSelect={setActiveChat}
                onNewChat={() => setShowNewChat(true)}
              />
            )}

            {showNewChat && (
              <NewChatModal
                onClose={() => setShowNewChat(false)}
                onChatCreated={handleChatCreated}
              />
            )}
          </div>
        </div>
      )}
    </>
  );
}
