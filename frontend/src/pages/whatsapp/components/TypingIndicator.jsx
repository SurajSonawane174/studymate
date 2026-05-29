export default function TypingIndicator({ name, isGroup }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 6,
      color: "#00A884", fontSize: 13, fontStyle: "italic",
    }}>
      {isGroup && name && <span style={{ fontStyle: "normal", color: "#8696A0" }}>{name}:</span>}
      <span>typing</span>
      <span style={{ display: "inline-flex", gap: 2, alignItems: "center" }}>
        {[0,1,2].map(i => (
          <span key={i} style={{
            width: 4, height: 4, borderRadius: "50%",
            background: "#00A884",
            display: "inline-block",
            animation: `wa-blink 1.4s ${i*0.2}s infinite ease-in-out`,
          }}/>
        ))}
      </span>
    </div>
  );
}
