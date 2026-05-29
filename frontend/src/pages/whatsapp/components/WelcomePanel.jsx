export default function WelcomePanel() {
  return (
    <div style={{
      height: "100%", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      background: "#0B141A",
      borderLeft: "1px solid #2A3942",
    }}>
      <div style={{ textAlign: "center", maxWidth: 380, padding: 32 }}>
        {/* WhatsApp-like icon */}
        <div style={{
          width: 200, height: 200, margin: "0 auto 24px",
          borderRadius: "50%", background: "#202C33",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 80,
        }}>
          💬
        </div>

        <h2 style={{ color: "#E9EDEF", fontWeight: 300, fontSize: 28, margin: "0 0 12px", letterSpacing: "-0.5px" }}>
          Keep your phone connected
        </h2>
        <p style={{ color: "#8696A0", fontSize: 15, lineHeight: 1.6, margin: "0 0 24px" }}>
          Select a chat from the left to start messaging. Your messages are synced in real time.
        </p>

        <div style={{
          display: "flex", alignItems: "center", gap: 10, justifyContent: "center",
          padding: "16px 20px", background: "#202C33", borderRadius: 12,
          color: "#8696A0", fontSize: 13,
        }}>
          <span style={{ fontSize: 18 }}>🔒</span>
          <span>End-to-end encrypted messages</span>
        </div>
      </div>
    </div>
  );
}
