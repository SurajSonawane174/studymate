import { useState } from "react";
import { API_BASE } from "../utils/helpers";
import Avatar from "./Avatar";

// ─── New 1-on-1 Chat ────────────────────────────────────────────
export function NewChatModal({ onClose, onChatCreated }) {
  const [mis, setMis] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleStart = async () => {
    if (!mis.trim()) return;
    setLoading(true); setError("");
    try {
      const res = await fetch(API_BASE, {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipientMis: mis.trim() }),
      });
      const data = await res.json();
      if (res.ok) onChatCreated(data);
      else setError(data.message || "User not found");
    } catch (_) { setError("Network error"); }
    setLoading(false);
  };

  return (
    <Modal title="New Chat" onClose={onClose}>
      <div style={{ padding: "0 0 12px" }}>
        <label style={{ color: "#8696A0", fontSize: 12, display: "block", marginBottom: 6 }}>MIS Number</label>
        <input
          value={mis} onChange={(e) => setMis(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleStart()}
          placeholder="e.g. 2024123456"
          autoFocus
          style={inputStyle(!!error)}
        />
        {error && <div style={{ color: "#F15C6D", fontSize: 12, marginTop: 6 }}>{error}</div>}
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
        <CancelBtn onClick={onClose} />
        <ConfirmBtn onClick={handleStart} disabled={!mis.trim() || loading} label={loading ? "Finding…" : "Start Chat"} />
      </div>
    </Modal>
  );
}

// ─── New Group Chat ─────────────────────────────────────────────
export function NewGroupModal({ onClose, onGroupCreated }) {
  const [step, setStep] = useState(1); // 1 = add members, 2 = name group
  const [misInput, setMisInput] = useState("");
  const [members, setMembers] = useState([]); // [{mis, name}]
  const [groupName, setGroupName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const addMember = () => {
    const trimmed = misInput.trim();
    if (!trimmed) return;
    if (members.find((m) => m.mis === trimmed)) { setError("Already added"); return; }
    setMembers((prev) => [...prev, { mis: trimmed, name: trimmed }]);
    setMisInput(""); setError("");
  };

  const removeMember = (mis) => setMembers((prev) => prev.filter((m) => m.mis !== mis));

  const createGroup = async () => {
    if (!groupName.trim() || members.length === 0) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/group`, {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatName: groupName.trim(), userMisList: members.map((m) => m.mis) }),
      });
      const data = await res.json();
      if (res.ok) onGroupCreated(data);
      else setError(data.message || "Failed to create group");
    } catch (_) { setError("Network error"); }
    setLoading(false);
  };

  return (
    <Modal title={step === 1 ? "Add Group Members" : "New Group"} onClose={onClose}>
      {step === 1 ? (
        <>
          <div style={{ marginBottom: 12 }}>
            <label style={{ color: "#8696A0", fontSize: 12, display: "block", marginBottom: 6 }}>Add by MIS</label>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                value={misInput} onChange={(e) => setMisInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addMember()}
                placeholder="Enter MIS number"
                autoFocus style={{ ...inputStyle(false), flex: 1 }}
              />
              <button onClick={addMember} style={{
                background: "#00A884", border: "none", borderRadius: 8,
                padding: "0 14px", color: "#fff", cursor: "pointer", fontSize: 18,
              }}>+</button>
            </div>
            {error && <div style={{ color: "#F15C6D", fontSize: 12, marginTop: 4 }}>{error}</div>}
          </div>

          {/* Members chips */}
          {members.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
              {members.map((m) => (
                <div key={m.mis} style={{
                  background: "#2A3942", borderRadius: 20, padding: "4px 10px 4px 8px",
                  display: "flex", alignItems: "center", gap: 6,
                }}>
                  <Avatar name={m.mis} size={22} />
                  <span style={{ color: "#E9EDEF", fontSize: 13 }}>{m.name}</span>
                  <button onClick={() => removeMember(m.mis)} style={{ background: "none", border: "none", color: "#8696A0", cursor: "pointer", fontSize: 14, padding: 0, lineHeight: 1 }}>✕</button>
                </div>
              ))}
            </div>
          )}

          <div style={{ color: "#8696A0", fontSize: 12, marginBottom: 14 }}>
            {members.length} participant{members.length !== 1 ? "s" : ""} added
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <CancelBtn onClick={onClose} />
            <ConfirmBtn onClick={() => setStep(2)} disabled={members.length === 0} label="Next →" />
          </div>
        </>
      ) : (
        <>
          <div style={{ marginBottom: 12 }}>
            <label style={{ color: "#8696A0", fontSize: 12, display: "block", marginBottom: 6 }}>Group name</label>
            <input
              value={groupName} onChange={(e) => setGroupName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && createGroup()}
              placeholder="Enter group name"
              autoFocus style={inputStyle(false)}
            />
            {error && <div style={{ color: "#F15C6D", fontSize: 12, marginTop: 4 }}>{error}</div>}
          </div>
          <div style={{ color: "#8696A0", fontSize: 12, marginBottom: 14 }}>
            {members.length} participant{members.length !== 1 ? "s" : ""}
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <CancelBtn onClick={() => setStep(1)} label="← Back" />
            <ConfirmBtn onClick={createGroup} disabled={!groupName.trim() || loading} label={loading ? "Creating…" : "Create Group"} />
          </div>
        </>
      )}
    </Modal>
  );
}

// ─── Shared ─────────────────────────────────────────────────────

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.65)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}>
      <div style={{
        background: "#202C33", borderRadius: 14, padding: "20px 22px",
        width: "min(320px, 90%)", boxShadow: "0 8px 40px rgba(0,0,0,0.6)",
        animation: "bubbleIn 0.18s ease-out",
      }}>
        <div style={{ color: "#E9EDEF", fontWeight: 600, fontSize: 17, marginBottom: 16 }}>{title}</div>
        {children}
      </div>
    </div>
  );
}

const inputStyle = (hasError) => ({
  width: "100%", background: "#2A3942",
  border: hasError ? "1.5px solid #F15C6D" : "1.5px solid transparent",
  borderRadius: 8, padding: "9px 14px", color: "#E9EDEF",
  fontSize: 14, outline: "none", fontFamily: "inherit",
  boxSizing: "border-box", caretColor: "#00A884",
  transition: "border-color 0.15s",
});

function CancelBtn({ onClick, label = "Cancel" }) {
  return (
    <button onClick={onClick} style={{ flex: 1, background: "#2A3942", border: "none", borderRadius: 8, padding: "10px", color: "#8696A0", cursor: "pointer", fontSize: 14, fontFamily: "inherit" }}>
      {label}
    </button>
  );
}

function ConfirmBtn({ onClick, disabled, label }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      flex: 1, background: disabled ? "#2A3942" : "#00A884",
      border: "none", borderRadius: 8, padding: "10px",
      color: disabled ? "#8696A0" : "#fff", cursor: disabled ? "default" : "pointer",
      fontSize: 14, fontWeight: 600, fontFamily: "inherit",
      transition: "background 0.15s",
    }}>
      {label}
    </button>
  );
}
