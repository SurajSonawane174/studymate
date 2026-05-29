import { useState, useEffect, useRef, useCallback } from "react";
import MessageBubble from "./MessageBubble";
import TypingIndicator from "./TypingIndicator";
import Avatar from "./Avatar";
import { formatDateLabel, isSameDay, API_BASE, playNotificationSound } from "../utils/helpers";
import { useSocket } from "../socket/SocketContext";
import { useSettings } from "../context/SettingsContext";

const TYPING_DEBOUNCE = 1500;

export default function ChatWindow({ chat, currentUser, onBack, onOpenChatInfo }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [replyTo, setReplyTo] = useState(null);
  const [attachment, setAttachment] = useState(null);
  const [attachPreview, setAttachPreview] = useState(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const typingTimer = useRef(null);
  const isTypingRef = useRef(false);
  const fileRef = useRef(null);

  const { settings } = useSettings();
  const {
    joinChat, leaveChat, emitTypingStart, emitTypingStop,
    emitMessageSent, emitMessageRead, onMessage, onMessagesRead,
    onlineUsers, typingMap,
  } = useSocket() || {};

  const other = chat.isGroupChat ? null : chat.users?.find((u) => u._id !== currentUser?._id);
  const displayName = chat.isGroupChat ? chat.chatName : (other?.name || chat.chatName);
  const isOnline = !chat.isGroupChat && onlineUsers?.[other?._id];
  const isTyping = !chat.isGroupChat && typingMap?.[`${chat._id}:${other?._id}`];

  // Fetch messages
  const fetchMessages = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/${chat._id}/messages`, { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        // Assign status to existing messages
        setMessages(data.map((m) => ({
          ...m,
          status: m.sender?._id === currentUser._id
            ? (m.readBy?.includes(other?._id) ? "seen" : m.deliveredTo?.includes(other?._id) ? "delivered" : "sent")
            : m.status || "sent",
        })));
        // Mark all as read
        const unreadIds = data.filter((m) => m.sender?._id !== currentUser._id && !m.readBy?.includes(currentUser._id)).map((m) => m._id);
        if (unreadIds.length) emitMessageRead?.(chat._id, unreadIds);
      }
    } catch (_) {}
    setLoading(false);
  }, [chat._id, currentUser._id, other?._id, emitMessageRead]);

  useEffect(() => {
    setLoading(true);
    setMessages([]);
    setText("");
    setReplyTo(null);
    fetchMessages();
    joinChat?.(chat._id);
    inputRef.current?.focus();
    return () => leaveChat?.(chat._id);
  }, [chat._id]);

  // Scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: messages.length > 20 ? "auto" : "smooth" });
  }, [messages, isTyping]);

  // Socket: incoming messages
  useEffect(() => {
    if (!onMessage) return;
    return onMessage((msg) => {
      if (msg.chat?._id !== chat._id && msg.chat !== chat._id) return;
      setMessages((prev) => {
        if (prev.find((m) => m._id === msg._id)) return prev;
        return [...prev, { ...msg, status: "sent" }];
      });
      if (settings.notificationSound && msg.sender?._id !== currentUser._id) playNotificationSound();
      emitMessageRead?.(chat._id, [msg._id]);
    });
  }, [chat._id, onMessage, settings.notificationSound, currentUser._id, emitMessageRead]);

  // Socket: messages read (turn grey ticks blue)
  useEffect(() => {
    if (!onMessagesRead) return;
    return onMessagesRead(({ chatId, readBy }) => {
      if (chatId !== chat._id) return;
      setMessages((prev) =>
        prev.map((m) => m.sender?._id === currentUser._id ? { ...m, status: "seen" } : m)
      );
    });
  }, [chat._id, onMessagesRead, currentUser._id]);

  // Typing handlers
  const handleTextChange = (e) => {
    setText(e.target.value);
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      emitTypingStart?.(chat._id);
    }
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      isTypingRef.current = false;
      emitTypingStop?.(chat._id);
    }, TYPING_DEBOUNCE);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttachment(file);
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (ev) => setAttachPreview(ev.target.result);
      reader.readAsDataURL(file);
    } else {
      setAttachPreview(null);
    }
  };

  const removeAttachment = () => { setAttachment(null); setAttachPreview(null); if (fileRef.current) fileRef.current.value = ""; };

  const sendMessage = async () => {
    const trimmed = text.trim();
    if (!trimmed && !attachment) return;
    if (sending) return;
    setSending(true);
    emitTypingStop?.(chat._id);
    isTypingRef.current = false;
    clearTimeout(typingTimer.current);
    setText("");
    const savedReply = replyTo;
    setReplyTo(null);

    // Optimistic message
    const tempId = `temp_${Date.now()}`;
    const optimistic = {
      _id: tempId, content: trimmed, status: "sent",
      sender: currentUser, chat: chat._id,
      createdAt: new Date().toISOString(),
      replyTo: savedReply || undefined,
    };
    setMessages((prev) => [...prev, optimistic]);

    try {
      let attachmentUrl = null;
      if (attachment) {
        const form = new FormData();
        form.append("file", attachment);
        const uploadRes = await fetch("/api/upload", { method: "POST", credentials: "include", body: form });
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          attachmentUrl = uploadData.url;
        }
      }
      const res = await fetch(`${API_BASE}/${chat._id}/messages`, {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: trimmed,
          attachmentUrl,
          replyToId: savedReply?._id,
        }),
      });
      if (res.ok) {
        const newMsg = await res.json();
        setMessages((prev) => prev.map((m) => m._id === tempId ? { ...newMsg, status: "sent" } : m));
        emitMessageSent?.({ ...newMsg, chatId: chat._id });
        removeAttachment();
      } else {
        setMessages((prev) => prev.filter((m) => m._id !== tempId));
      }
    } catch (_) {
      setMessages((prev) => prev.filter((m) => m._id !== tempId));
    }
    setSending(false);
    inputRef.current?.focus();
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && (settings.enterToSend ? !e.shiftKey : e.ctrlKey)) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleDelete = async (msgId) => {
    setMessages((prev) => prev.map((m) => m._id === msgId ? { ...m, deleted: true } : m));
  };

  // Group messages by day
  const grouped = [];
  let lastDate = null;
  messages.forEach((msg) => {
    if (!isSameDay(lastDate, msg.createdAt)) {
      grouped.push({ type: "dateDivider", date: msg.createdAt, id: `d_${msg.createdAt}` });
      lastDate = msg.createdAt;
    }
    grouped.push({ type: "message", msg });
  });

  // Wallpaper style
  const wallpaperStyle = settings.wallpaper === "default"
    ? { background: "#0B141A" }
    : { background: settings.wallpaper };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Header */}
      <div style={{
        background: "#202C33", padding: "10px 16px",
        display: "flex", alignItems: "center", gap: 12,
        borderBottom: "1px solid #2A3942", flexShrink: 0, zIndex: 2,
      }}>
        <button onClick={onBack} style={{
          background: "none", border: "none", color: "#8696A0",
          cursor: "pointer", padding: "4px 8px 4px 0", fontSize: 20,
          display: "flex", alignItems: "center",
        }}>←</button>

        <button onClick={onOpenChatInfo} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, display: "flex", alignItems: "center", gap: 12 }}>
          <Avatar name={displayName} size={42} profilePic={other?.profilePic} online={isOnline} />
          <div style={{ textAlign: "left" }}>
            <div style={{ color: "#E9EDEF", fontWeight: 500, fontSize: 16 }}>{displayName}</div>
            <div style={{ color: isOnline ? "#00A884" : "#8696A0", fontSize: 13, minHeight: 18 }}>
              {isTyping ? <TypingIndicator /> : isOnline ? "online" : settings.lastSeen && other ? `last seen recently` : ""}
            </div>
          </div>
        </button>

        <div style={{ marginLeft: "auto", display: "flex", gap: 4 }}>
          <HeaderIconBtn title="Search">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </HeaderIconBtn>
          <HeaderIconBtn title="Call">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.4 2 2 0 0 1 3.6 1.22h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.18 6.18l1.87-1.87a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
          </HeaderIconBtn>
          <HeaderIconBtn title="Video call">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
          </HeaderIconBtn>
        </div>
      </div>

      {/* Messages area */}
      <div style={{ flex: 1, overflowY: "auto", ...wallpaperStyle, padding: "8px 0" }}>
        <style>{`
          @keyframes bubbleIn { from{opacity:0;transform:scale(0.92)} to{opacity:1;transform:scale(1)} }
          @keyframes wa-blink { 0%,80%,100%{opacity:.25} 40%{opacity:1} }
          .msg-menu-btn { opacity: 0 !important; }
          div:hover > .msg-menu-btn, div:hover .msg-menu-btn { opacity: 1 !important; }
        `}</style>

        {loading && (
          <div style={{ display: "flex", justifyContent: "center", padding: 32 }}>
            <div style={{ color: "#8696A0", fontSize: 13 }}>Loading messages…</div>
          </div>
        )}

        {!loading && messages.length === 0 && (
          <div style={{ display: "flex", justifyContent: "center", padding: 32 }}>
            <div style={{ background: "rgba(0,0,0,0.45)", borderRadius: 8, padding: "8px 16px", color: "#8696A0", fontSize: 13 }}>
              No messages yet. Send a message to start chatting!
            </div>
          </div>
        )}

        {grouped.map((item) =>
          item.type === "dateDivider" ? (
            <div key={item.id} style={{ display: "flex", justifyContent: "center", margin: "12px 0 8px" }}>
              <span style={{ background: "rgba(0,0,0,0.45)", borderRadius: 8, padding: "4px 12px", color: "#E9EDEF", fontSize: 12 }}>
                {formatDateLabel(item.date)}
              </span>
            </div>
          ) : (
            <MessageBubble
              key={item.msg._id}
              msg={item.msg}
              isMine={item.msg.sender?._id === currentUser._id || item.msg.sender?._id === currentUser._id}
              showAvatar={chat.isGroupChat}
              senderName={item.msg.sender?.name}
              onReply={setReplyTo}
              onDelete={handleDelete}
            />
          )
        )}

        {/* Typing bubble */}
        {isTyping && (
          <div style={{ display: "flex", justifyContent: "flex-start", padding: "4px 16px" }}>
            <div style={{ background: "#202C33", borderRadius: "2px 12px 12px 12px", padding: "10px 16px" }}>
              <TypingIndicator />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Reply preview */}
      {replyTo && (
        <div style={{
          background: "#1E2A31", borderLeft: "3px solid #00A884",
          padding: "8px 14px", display: "flex", justifyContent: "space-between",
          alignItems: "center", flexShrink: 0,
        }}>
          <div>
            <div style={{ color: "#00A884", fontSize: 12, fontWeight: 600, marginBottom: 2 }}>{replyTo.sender?.name}</div>
            <div style={{ color: "#8696A0", fontSize: 13 }}>{replyTo.content || "📎 Media"}</div>
          </div>
          <button onClick={() => setReplyTo(null)} style={{ background: "none", border: "none", color: "#8696A0", cursor: "pointer", fontSize: 18, padding: 4 }}>✕</button>
        </div>
      )}

      {/* Attachment preview */}
      {attachment && (
        <div style={{
          background: "#1E2A31", padding: "8px 14px",
          display: "flex", alignItems: "center", gap: 10, flexShrink: 0,
        }}>
          {attachPreview && <img src={attachPreview} alt="" style={{ width: 48, height: 48, objectFit: "cover", borderRadius: 6 }} />}
          {!attachPreview && <span style={{ fontSize: 24 }}>📎</span>}
          <span style={{ color: "#E9EDEF", fontSize: 13, flex: 1 }}>{attachment.name}</span>
          <button onClick={removeAttachment} style={{ background: "none", border: "none", color: "#8696A0", cursor: "pointer", fontSize: 18, padding: 4 }}>✕</button>
        </div>
      )}

      {/* Input bar */}
      <div style={{
        background: "#202C33", padding: "10px 12px",
        display: "flex", alignItems: "flex-end", gap: 10, flexShrink: 0,
      }}>
        {/* Emoji placeholder */}
        <button style={{ background: "none", border: "none", color: "#8696A0", cursor: "pointer", fontSize: 22, padding: "6px 2px", lineHeight: 1 }}>☺</button>

        {/* File attach */}
        <input ref={fileRef} type="file" style={{ display: "none" }} onChange={handleFileChange} />
        <button onClick={() => fileRef.current?.click()} style={{ background: "none", border: "none", color: "#8696A0", cursor: "pointer", fontSize: 20, padding: "6px 2px", lineHeight: 1 }}>
          📎
        </button>

        <textarea
          ref={inputRef}
          value={text}
          onChange={handleTextChange}
          onKeyDown={handleKey}
          placeholder="Type a message"
          rows={1}
          style={{
            flex: 1, background: "#2A3942", border: "none", borderRadius: 10,
            padding: "10px 14px", color: "#E9EDEF", fontSize: 15,
            resize: "none", outline: "none", fontFamily: "inherit",
            lineHeight: 1.5, maxHeight: 120, overflowY: "auto",
            caretColor: "#00A884",
          }}
          onInput={(e) => {
            e.target.style.height = "auto";
            e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
          }}
        />

        <button
          onClick={sendMessage}
          disabled={!text.trim() && !attachment}
          style={{
            width: 46, height: 46, borderRadius: "50%", flexShrink: 0,
            background: (text.trim() || attachment) ? "#00A884" : "#2A3942",
            border: "none", cursor: (text.trim() || attachment) ? "pointer" : "default",
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "background 0.2s, transform 0.1s",
            color: "#fff", fontSize: 18,
          }}
          onMouseDown={(e) => e.currentTarget.style.transform = "scale(0.93)"}
          onMouseUp={(e) => e.currentTarget.style.transform = "scale(1)"}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
          </svg>
        </button>
      </div>
    </div>
  );
}

function HeaderIconBtn({ children, title }) {
  return (
    <button title={title} style={{
      background: "none", border: "none", color: "#8696A0",
      cursor: "pointer", padding: 7, borderRadius: "50%",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}
      onMouseEnter={(e) => { e.currentTarget.style.background = "#2A3942"; e.currentTarget.style.color = "#E9EDEF"; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = "#8696A0"; }}
    >
      {children}
    </button>
  );
}
