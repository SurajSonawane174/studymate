import { createContext, useContext, useState, useEffect } from "react";

const SettingsContext = createContext(null);

const DEFAULTS = {
  readReceipts: true,         // blue ticks
  notifications: true,
  notificationSound: true,
  theme: "dark",              // "dark" | "light"
  wallpaper: "default",
  fontSize: "medium",         // "small" | "medium" | "large"
  enterToSend: true,
  mediaAutoDownload: true,
  lastSeen: true,
  profilePhotoVisibility: "everyone", // "everyone" | "contacts" | "nobody"
  statusVisibility: "everyone",
  language: "en",
};

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem("wa_settings");
      return saved ? { ...DEFAULTS, ...JSON.parse(saved) } : DEFAULTS;
    } catch {
      return DEFAULTS;
    }
  });

  useEffect(() => {
    localStorage.setItem("wa_settings", JSON.stringify(settings));
  }, [settings]);

  const updateSetting = (key, value) =>
    setSettings((p) => ({ ...p, [key]: value }));

  const resetSettings = () => setSettings(DEFAULTS);

  return (
    <SettingsContext.Provider value={{ settings, updateSetting, resetSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);
