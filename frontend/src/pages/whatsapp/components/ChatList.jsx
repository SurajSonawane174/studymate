import { useState } from "react";
import Avatar from "./Avatar";
import Ticks from "./Ticks";
import TypingIndicator from "./TypingIndicator";
import { formatTime } from "../utils/helpers";
import { useSettings } from "../context/SettingsContext";
import { useSocket } from "../socket/SocketContext";

export default function ChatList({
  chats, currentUser, activeChat, onSelect, onNewChat,
  onNewGroup, onOpenSettings, unreadMap = {},
}) {
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all"); // "all" | "unread" | "groups"
  const { settings } = useSettings();
  const { onlineUsers, typingMap } = useSocket() || {};

  const filtered = chats.filter((c) => {
    const other = c.isGroupChat ? null : c.users?.find((u) => u._id !== currentUser?._id);
    const name = c.isGroupChat ? c.chatName : (other?.name || c.chatName);
    const matchSearch = name.toLowerCase().includes(search.toLowerCase());
    if (tab === "unread") return matchSearch && unreadMap[c._id] > 0;
    if (tab === "groups") return matchSearch && c.isGroupChat;
    return matchSearch;
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "#111B21" }}>
      {/* Top bar */}
      <div style={{ background: "#202C33", padding: "12px 16px 0", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Avatar name={currentUser?.name} size={40} profilePic={currentUser?.profilePic} />
            <span style={{ color: "#E9EDEF", fontWeight: 600, fontSize: 18, letterSpacing: "-0.3px" }}>
              Chats
            </span>
          </div>
          <div style={{ display: "flex", gap: 4 }}>
            <IconBtn title="New Group" onClick={onNewGroup}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
            </IconBtn>
            <IconBtn title="New Chat" onClick={onNewChat}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                <line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
              </svg>
            </IconBtn>
            <IconBtn title="Settings" onClick={onOpenSettings}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="12" r="3"/>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
              </svg>
            </IconBtn>
          </div>
        </div>

        {/* Search */}
        <div style={{ position: "relative", marginBottom: 10 }}>
          <svg style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#8696A0" }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search or start new chat"
            style={{
              width: "100%", background: "#2A3942", border: "none", borderRadius: 8,
              padding: "8px 14px 8px 34px", color: "#E9EDEF", fontSize: 14,
              outline: "none", fontFamily: "inherit", boxSizing: "border-box",
              caretColor: "#00A884",
            }}
          />
          {search && (
            <button onClick={() => setSearch("")} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#8696A0", cursor: "pointer", fontSize: 16, lineHeight: 1, padding: 0 }}>✕</button>
          )}
        </div>

        {/* Filter tabs */}
        <div style={{ display: "flex", gap: 6, paddingBottom: 2 }}>
          {["all", "unread", "groups"].map((t) => (
            <button key={t} onClick={() => setTab(t)} style={{
              background: tab === t ? "#00A884" : "#2A3942",
              border: "none", borderRadius: 20, padding: "4px 14px",
              color: tab === t ? "#fff" : "#8696A0", fontSize: 13,
              cursor: "pointer", fontFamily: "inherit", fontWeight: tab === t ? 600 : 400,
              transition: "all 0.15s",
            }}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Chat items */}
      <div style={{ flex: 1, overflowY: "auto" }}>
        {filtered.length === 0 && (
          <div style={{ padding: 32, color: "#8696A0", fontSize: 14, textAlign: "center" }}>
            {search ? "No results" : "No chats yet"}
          </div>
        )}
        {filtered.map((chat) => {
          const other = chat.isGroupChat ? null : chat.users?.find((u) => u._id !== currentUser?._id);
          const name = chat.isGroupChat ? chat.chatName : (other?.name || chat.chatName);
          const isOnline = !chat.isGroupChat && onlineUsers?.[other?._id];
          const isActive = activeChat?._id === chat._id;
          const unread = unreadMap[chat._id] || 0;
          const latest = chat.latestMessage;
          const isMine = latest?.sender?._id === currentUser?._id;
          const isTyping = !chat.isGroupChat && typingMap?.[`${chat._id}:${other?._id}`];

          let preview = "";
          if (latest?.content) preview = latest.content;
          else if (latest?.attachmentUrl) preview = "📎 Media";

          return (
            <button key={chat._id} onClick={() => onSelect(chat)} style={{
              width: "100%", background: isActive ? "#2A3942" : "none",
              border: "none", padding: "10px 16px", cursor: "pointer",
              display: "flex", alignItems: "center", gap: 12, textAlign: "left",
              borderBottom: "0.5px solid #1E2A31", transition: "background 0.12s",
              fontFamily: "inherit",
            }}
              onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = "#182229"; }}
              onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = "none"; }}
            >
              <Avatar name={name} size={50} profilePic={other?.profilePic} online={isOnline} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
                  <span style={{ color: "#E9EDEF", fontSize: 16, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 170 }}>
                    {name}
                  </span>
                  <span style={{ color: unread > 0 ? "#00A884" : "#8696A0", fontSize: 12, flexShrink: 0, marginLeft: 6 }}>
                    {formatTime(chat.updatedAt)}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, minWidth: 0, flex: 1 }}>
                    {isMine && latest && (
                      <span style={{ flexShrink: 0 }}>
                        <Ticks status={latest.status || "delivered"} readReceiptsEnabled={settings.readReceipts} />
                      </span>
                    )}
                    {isTyping ? (
                      <TypingIndicator />
                    ) : (
                      <span style={{ color: "#8696A0", fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {preview || "\u00A0"}
                      </span>
                    )}
                  </div>
                  {unread > 0 && (
                    <span style={{
                      background: "#00A884", color: "#fff", borderRadius: "50%",
                      minWidth: 20, height: 20, display: "flex", alignItems: "center",
                      justifyContent: "center", fontSize: 12, fontWeight: 600,
                      padding: "0 4px", flexShrink: 0, marginLeft: 6,
                    }}>
                      {unread > 99 ? "99+" : unread}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function IconBtn({ children, onClick, title }) {
  return (
    <button onClick={onClick} title={title} style={{
      background: "none", border: "none", color: "#8696A0",
      cursor: "pointer", padding: 7, borderRadius: "50%",
      display: "flex", alignItems: "center", justifyContent: "center",
      transition: "background 0.15s, color 0.15s",
    }}
      onMouseEnter={(e) => { e.currentTarget.style.background = "#2A3942"; e.currentTarget.style.color = "#E9EDEF"; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = "#8696A0"; }}
    >
      {children}
    </button>
  );
}
