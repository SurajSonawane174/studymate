import { avatarBg, getInitials } from "../utils/helpers";

export default function Avatar({ name = "", size = 40, profilePic, online = false, style = {} }) {
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0, ...style }}>
      {profilePic ? (
        <img
          src={profilePic} alt={name}
          style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", display: "block" }}
        />
      ) : (
        <div style={{
          width: size, height: size, borderRadius: "50%",
          background: avatarBg(name),
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: size * 0.36, fontWeight: 700, color: "#fff",
          letterSpacing: "0.02em", userSelect: "none",
        }}>
          {getInitials(name)}
        </div>
      )}
      {online && (
        <span style={{
          position: "absolute", bottom: 1, right: 1,
          width: size * 0.28, height: size * 0.28,
          borderRadius: "50%", background: "#00A884",
          border: "2px solid #111B21",
        }} />
      )}
    </div>
  );
}
