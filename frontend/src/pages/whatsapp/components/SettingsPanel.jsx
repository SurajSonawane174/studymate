import { useState } from "react";
import { useSettings } from "../context/SettingsContext";
import Avatar from "./Avatar";

export default function SettingsPanel({ currentUser, onClose }) {
  const { settings, updateSetting, resetSettings } = useSettings();
  const [section, setSection] = useState("main"); // main | privacy | notifications | chats | account

  const sections = {
    main: <MainSettings currentUser={currentUser} onSection={setSection} onClose={onClose} />,
    privacy: <PrivacySettings settings={settings} update={updateSetting} onBack={() => setSection("main")} />,
    notifications: <NotifSettings settings={settings} update={updateSetting} onBack={() => setSection("main")} />,
    chats: <ChatSettings settings={settings} update={updateSetting} onBack={() => setSection("main")} />,
    account: <AccountSettings currentUser={currentUser} onBack={() => setSection("main")} />,
  };

  return (
    <div style={{ height: "100%", background: "#111B21", display: "flex", flexDirection: "column" }}>
      {sections[section]}
    </div>
  );
}

function MainSettings({ currentUser, onSection, onClose }) {
  const menuItems = [
    { key: "account", icon: "👤", label: "Account", sub: "Privacy, security, change number" },
    { key: "privacy", icon: "🔒", label: "Privacy", sub: "Block contacts, disappearing messages" },
    { key: "chats", icon: "💬", label: "Chats", sub: "Theme, wallpapers, chat history" },
    { key: "notifications", icon: "🔔", label: "Notifications", sub: "Message, group & call tones" },
    { key: "storage", icon: "📦", label: "Storage and data", sub: "Network usage, auto-download" },
    { key: "help", icon: "❓", label: "Help", sub: "Help centre, contact us, privacy policy" },
  ];

  return (
    <>
      <div style={{ background: "#202C33", padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, flexShrink: 0, borderBottom: "1px solid #2A3942" }}>
        <button onClick={onClose} style={{ background: "none", border: "none", color: "#8696A0", cursor: "pointer", fontSize: 20, padding: "2px 8px 2px 0" }}>←</button>
        <span style={{ color: "#E9EDEF", fontWeight: 600, fontSize: 18 }}>Settings</span>
      </div>

      <div style={{ flex: 1, overflowY: "auto" }}>
        {/* Profile section */}
        <div style={{
          background: "#202C33", margin: "12px 12px 4px", borderRadius: 12,
          padding: "14px 16px", display: "flex", alignItems: "center", gap: 14,
          cursor: "pointer",
        }}
          onClick={() => onSection("account")}
        >
          <Avatar name={currentUser?.name} size={62} profilePic={currentUser?.profilePic} />
          <div>
            <div style={{ color: "#E9EDEF", fontWeight: 600, fontSize: 17 }}>{currentUser?.name}</div>
            <div style={{ color: "#8696A0", fontSize: 14, marginTop: 2 }}>MIS: {currentUser?.mis}</div>
            <div style={{ color: "#8696A0", fontSize: 13, marginTop: 2 }}>Hey there! I am using this app.</div>
          </div>
        </div>

        {/* Menu items */}
        <div style={{ margin: "8px 12px", background: "#202C33", borderRadius: 12, overflow: "hidden" }}>
          {menuItems.map(({ key, icon, label, sub }, i) => (
            <button key={key} onClick={() => onSection(key)} style={{
              width: "100%", background: "none", border: "none",
              borderBottom: i < menuItems.length - 1 ? "0.5px solid #2A3942" : "none",
              padding: "14px 16px", display: "flex", alignItems: "center",
              gap: 16, cursor: "pointer", textAlign: "left", fontFamily: "inherit",
            }}
              onMouseEnter={(e) => e.currentTarget.style.background = "#2A3942"}
              onMouseLeave={(e) => e.currentTarget.style.background = "none"}
            >
              <span style={{ fontSize: 22, width: 32, textAlign: "center" }}>{icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ color: "#E9EDEF", fontSize: 15, fontWeight: 500 }}>{label}</div>
                <div style={{ color: "#8696A0", fontSize: 13, marginTop: 2 }}>{sub}</div>
              </div>
              <span style={{ color: "#8696A0", fontSize: 16 }}>›</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

function PrivacySettings({ settings, update, onBack }) {
  return (
    <SettingsSection title="Privacy" onBack={onBack}>
      <SettingsGroup label="Who can see my personal info">
        <SelectRow label="Last seen & online" value={settings.lastSeen ? "everyone" : "nobody"}
          options={["everyone", "contacts", "nobody"]}
          onChange={(v) => update("lastSeen", v !== "nobody")} />
        <SelectRow label="Profile photo" value={settings.profilePhotoVisibility}
          options={["everyone", "contacts", "nobody"]}
          onChange={(v) => update("profilePhotoVisibility", v)} />
        <SelectRow label="Status" value={settings.statusVisibility}
          options={["everyone", "contacts", "nobody"]}
          onChange={(v) => update("statusVisibility", v)} />
      </SettingsGroup>

      <SettingsGroup label="Messages">
        <ToggleRow
          label="Read receipts"
          sub="If turned off, you won't be able to see read receipts for others."
          value={settings.readReceipts}
          onChange={(v) => update("readReceipts", v)}
        />
      </SettingsGroup>
    </SettingsSection>
  );
}

function NotifSettings({ settings, update, onBack }) {
  return (
    <SettingsSection title="Notifications" onBack={onBack}>
      <SettingsGroup label="Messages">
        <ToggleRow label="Notifications" sub="Show notifications for new messages" value={settings.notifications} onChange={(v) => update("notifications", v)} />
        <ToggleRow label="Sound" value={settings.notificationSound} onChange={(v) => update("notificationSound", v)} />
      </SettingsGroup>
    </SettingsSection>
  );
}

function ChatSettings({ settings, update, onBack }) {
  return (
    <SettingsSection title="Chats" onBack={onBack}>
      <SettingsGroup label="Display">
        <SelectRow
          label="Theme"
          value={settings.theme}
          options={["dark", "light"]}
          onChange={(v) => update("theme", v)}
        />
        <SelectRow
          label="Font size"
          value={settings.fontSize}
          options={["small", "medium", "large"]}
          onChange={(v) => update("fontSize", v)}
        />
        <SelectRow
          label="Wallpaper"
          value={settings.wallpaper}
          options={["default", "#0a1628", "#1a0a0a", "#0a1a0a"]}
          onChange={(v) => update("wallpaper", v)}
        />
      </SettingsGroup>
      <SettingsGroup label="Input">
        <ToggleRow
          label="Enter to send"
          sub="Press Enter to send a message, Shift+Enter for new line"
          value={settings.enterToSend}
          onChange={(v) => update("enterToSend", v)}
        />
        <ToggleRow label="Media auto-download" value={settings.mediaAutoDownload} onChange={(v) => update("mediaAutoDownload", v)} />
      </SettingsGroup>
    </SettingsSection>
  );
}

function AccountSettings({ currentUser, onBack }) {
  return (
    <SettingsSection title="Account" onBack={onBack}>
      <SettingsGroup>
        <InfoRow label="Name" value={currentUser?.name} />
        <InfoRow label="MIS" value={currentUser?.mis} />
        <InfoRow label="Branch" value={currentUser?.branch || "—"} />
      </SettingsGroup>
    </SettingsSection>
  );
}

// ─── Sub-components ────────────────────────────────────────────

function SettingsSection({ title, onBack, children }) {
  return (
    <>
      <div style={{ background: "#202C33", padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, flexShrink: 0, borderBottom: "1px solid #2A3942" }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: "#8696A0", cursor: "pointer", fontSize: 20, padding: "2px 8px 2px 0" }}>←</button>
        <span style={{ color: "#E9EDEF", fontWeight: 600, fontSize: 18 }}>{title}</span>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "12px" }}>
        {children}
      </div>
    </>
  );
}

function SettingsGroup({ label, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && <div style={{ color: "#00A884", fontSize: 13, fontWeight: 600, padding: "0 4px 8px", letterSpacing: "0.02em" }}>{label}</div>}
      <div style={{ background: "#202C33", borderRadius: 12, overflow: "hidden" }}>
        {children}
      </div>
    </div>
  );
}

function ToggleRow({ label, sub, value, onChange }) {
  return (
    <div style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, borderBottom: "0.5px solid #2A3942" }}>
      <div style={{ flex: 1 }}>
        <div style={{ color: "#E9EDEF", fontSize: 15 }}>{label}</div>
        {sub && <div style={{ color: "#8696A0", fontSize: 13, marginTop: 2 }}>{sub}</div>}
      </div>
      <button
        onClick={() => onChange(!value)}
        style={{
          width: 44, height: 24, borderRadius: 12, border: "none",
          background: value ? "#00A884" : "#3D4A52",
          position: "relative", cursor: "pointer", transition: "background 0.2s",
          flexShrink: 0,
        }}
      >
        <span style={{
          position: "absolute", top: 2, left: value ? 22 : 2,
          width: 20, height: 20, borderRadius: "50%",
          background: "#fff", transition: "left 0.2s",
          display: "block",
        }} />
      </button>
    </div>
  );
}

function SelectRow({ label, value, options, onChange }) {
  return (
    <div style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, borderBottom: "0.5px solid #2A3942" }}>
      <span style={{ color: "#E9EDEF", fontSize: 15, flex: 1 }}>{label}</span>
      <select
        value={value} onChange={(e) => onChange(e.target.value)}
        style={{
          background: "#2A3942", border: "none", borderRadius: 6,
          color: "#E9EDEF", padding: "5px 10px", fontSize: 13,
          cursor: "pointer", outline: "none", fontFamily: "inherit",
        }}
      >
        {options.map((o) => (
          <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>
        ))}
      </select>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div style={{ padding: "14px 16px", borderBottom: "0.5px solid #2A3942" }}>
      <div style={{ color: "#8696A0", fontSize: 12, marginBottom: 4 }}>{label}</div>
      <div style={{ color: "#E9EDEF", fontSize: 15 }}>{value}</div>
    </div>
  );
}
