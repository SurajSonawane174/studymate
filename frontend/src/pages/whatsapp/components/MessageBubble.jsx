import { useState, useRef } from "react";
import Ticks from "./Ticks";
import { formatFullTime } from "../utils/helpers";
import { useSettings } from "../context/SettingsContext";

export default function MessageBubble({ msg, isMine, showAvatar, senderName, onReply, onDelete }) {
  const { settings } = useSettings();
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ x: 0, y: 0 });
  const bubbleRef = useRef(null);

  const handleContextMenu = (e) => {
    e.preventDefault();
    setMenuPos({ x: e.clientX, y: e.clientY });
    setMenuOpen(true);
  };

  const isDeleted = msg.deleted;
  const hasAttachment = !!msg.attachmentUrl;
  const isImage = hasAttachment && /\.(png|jpg|jpeg|gif|webp)$/i.test(msg.attachmentUrl);

  return (
    <>
      <div
        ref={bubbleRef}
        onContextMenu={handleContextMenu}
        style={{
          display: "flex",
          justifyContent: isMine ? "flex-end" : "flex-start",
          alignItems: "flex-end",
          gap: 6,
          marginBottom: 2,
          padding: "0 8px",
        }}
      >
        {/* Avatar for group left messages */}
        {!isMine && showAvatar && (
          <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#2A3942", flexShrink: 0, marginBottom: 2, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#8696A0", fontWeight: 600 }}>
            {senderName?.[0]?.toUpperCase() || "?"}
          </div>
        )}
        {!isMine && !showAvatar && <div style={{ width: 28, flexShrink: 0 }} />}

        <div style={{
          maxWidth: "72%",
          background: isDeleted ? "#1E2A31" : isMine ? "#005C4B" : "#202C33",
          borderRadius: isMine ? "12px 2px 12px 12px" : "2px 12px 12px 12px",
          padding: isDeleted ? "8px 14px" : hasAttachment ? "4px 4px 6px" : "7px 12px 5px",
          boxShadow: "0 1px 2px rgba(0,0,0,0.25)",
          position: "relative",
          cursor: "context-menu",
          animation: "bubbleIn 0.18s ease-out",
        }}>
          {/* Reply quote */}
          {msg.replyTo && (
            <div style={{
              background: isMine ? "#004C3F" : "#182229",
              borderLeft: "3px solid #00A884",
              borderRadius: 6, padding: "5px 9px", marginBottom: 6,
              fontSize: 13,
            }}>
              <div style={{ color: "#00A884", fontWeight: 600, fontSize: 12, marginBottom: 2 }}>
                {msg.replyTo.sender?.name || "Unknown"}
              </div>
              <div style={{ color: "#8696A0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {msg.replyTo.content || "📎 Media"}
              </div>
            </div>
          )}

          {/* Group sender name */}
          {!isMine && showAvatar && senderName && !isDeleted && (
            <div style={{ color: "#00A884", fontSize: 13, fontWeight: 600, marginBottom: 3 }}>
              {senderName}
            </div>
          )}

          {/* Deleted */}
          {isDeleted && (
            <span style={{ color: "#8696A0", fontSize: 14, fontStyle: "italic" }}>
              🚫 This message was deleted
            </span>
          )}

          {/* Attachment */}
          {!isDeleted && hasAttachment && (
            <div style={{ marginBottom: msg.content ? 4 : 0 }}>
              {isImage ? (
                <img
                  src={msg.attachmentUrl} alt="attachment"
                  style={{ maxWidth: 280, maxHeight: 300, borderRadius: 8, display: "block", cursor: "pointer" }}
                  onError={(e) => e.target.style.display = "none"}
                />
              ) : (
                <a href={msg.attachmentUrl} target="_blank" rel="noreferrer" style={{
                  display: "flex", alignItems: "center", gap: 8, padding: "8px 10px",
                  background: "rgba(0,0,0,0.2)", borderRadius: 8, textDecoration: "none", color: "#E9EDEF",
                }}>
                  <span style={{ fontSize: 22 }}>📎</span>
                  <span style={{ fontSize: 13 }}>Attachment</span>
                </a>
              )}
            </div>
          )}

          {/* Text */}
          {!isDeleted && msg.content && (
            <span style={{
              color: "#E9EDEF", fontSize: 15, lineHeight: 1.5,
              wordBreak: "break-word", display: "block",
              padding: hasAttachment ? "0 8px" : 0,
            }}>
              {msg.content}
            </span>
          )}

          {/* Time + ticks */}
          {!isDeleted && (
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "flex-end",
              gap: 3, marginTop: 3,
              padding: hasAttachment ? "0 8px" : 0,
            }}>
              <span style={{ fontSize: 11, color: "#8696A0" }}>
                {formatFullTime(msg.createdAt)}
              </span>
              {isMine && (
                <Ticks
                  status={msg.status || "delivered"}
                  readReceiptsEnabled={settings.readReceipts}
                />
              )}
            </div>
          )}

          {/* Chevron hover button */}
          <button
            onClick={(e) => { e.stopPropagation(); setMenuPos({ x: e.clientX, y: e.clientY }); setMenuOpen(true); }}
            style={{
              position: "absolute", top: 4, right: 4,
              background: "rgba(0,0,0,0.35)", border: "none",
              borderRadius: "50%", width: 22, height: 22,
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", color: "#fff", fontSize: 12,
              opacity: 0, transition: "opacity 0.15s",
            }}
            className="msg-menu-btn"
          >▾</button>
        </div>
      </div>

      {/* Context Menu */}
      {menuOpen && (
        <ContextMenu
          x={menuPos.x} y={menuPos.y}
          isMine={isMine}
          onClose={() => setMenuOpen(false)}
          onReply={() => { onReply?.(msg); setMenuOpen(false); }}
          onDelete={() => { onDelete?.(msg._id); setMenuOpen(false); }}
          onCopy={() => { navigator.clipboard.writeText(msg.content || ""); setMenuOpen(false); }}
        />
      )}
    </>
  );
}

function ContextMenu({ x, y, onClose, onReply, onDelete, onCopy, isMine }) {
  const items = [
    { label: "Reply", icon: "↩", action: onReply },
    { label: "Copy", icon: "⎘", action: onCopy },
    ...(isMine ? [{ label: "Delete", icon: "🗑", action: onDelete, danger: true }] : []),
  ];

  // Position smartly
  const menuW = 160, menuH = items.length * 44;
  const vw = window.innerWidth, vh = window.innerHeight;
  const left = x + menuW > vw ? x - menuW : x;
  const top = y + menuH > vh ? y - menuH : y;

  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 200 }} />
      <div style={{
        position: "fixed", left, top, zIndex: 201,
        background: "#233138", borderRadius: 10,
        boxShadow: "0 4px 24px rgba(0,0,0,0.5)",
        overflow: "hidden", minWidth: 160,
        animation: "bubbleIn 0.12s ease-out",
      }}>
        {items.map(({ label, icon, action, danger }) => (
          <button key={label} onClick={action} style={{
            width: "100%", background: "none", border: "none",
            padding: "12px 16px", color: danger ? "#F15C6D" : "#E9EDEF",
            fontSize: 14, cursor: "pointer", display: "flex",
            alignItems: "center", gap: 10, fontFamily: "inherit",
            transition: "background 0.1s",
          }}
            onMouseEnter={(e) => e.currentTarget.style.background = "#2A3942"}
            onMouseLeave={(e) => e.currentTarget.style.background = "none"}
          >
            <span style={{ fontSize: 16 }}>{icon}</span> {label}
          </button>
        ))}
      </div>
    </>
  );
}
