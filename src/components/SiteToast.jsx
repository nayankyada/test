import React, { useEffect, useState } from "react";

const AUTO_DISMISS_MS = 8000;
const FALLBACK_COLOR = "#1a73e8";
const VIEW_URL = "https://6868.play.online.qwiqgames.com/";

const getFavicon = () => {
  const link = document.querySelector(
    'link[rel="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]'
  );
  return link?.href || `${location.origin}/favicon.ico`;
};

const getThemeColor = () => {
  const meta = document.querySelector('meta[name="theme-color"]');
  return meta?.content || FALLBACK_COLOR;
};

// Resolve any CSS color (hex, rgb, named) to [r, g, b] via computed style
const toRGB = (color) => {
  const el = document.createElement("div");
  el.style.color = color;
  el.style.display = "none";
  document.body.appendChild(el);
  const rgb = getComputedStyle(el).color;
  el.remove();
  const parts = rgb.match(/\d+/g);
  return parts ? parts.slice(0, 3).map(Number) : [26, 115, 232];
};

const isDarkColor = (color) => {
  const [r, g, b] = toRGB(color);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 140;
};

const SiteToast = () => {
  const [visible, setVisible] = useState(false);
  const [iconError, setIconError] = useState(false);

  const themeColor = getThemeColor();
  const dark = isDarkColor(themeColor);
  const textColor = dark ? "#ffffff" : "#1f1f1f";

  useEffect(() => {
    const showTimer = setTimeout(() => setVisible(true), 300);
    const hideTimer = setTimeout(() => setVisible(false), AUTO_DISMISS_MS);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  return (
    <div
      className={`fixed bottom-6 right-6 z-[2147483647] flex max-w-[360px] items-center gap-3 rounded-xl px-3.5 py-3 font-sans text-sm leading-snug shadow-[0_4px_24px_rgba(0,0,0,0.25)] transition-all duration-300 ease-out ${
        visible
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-4 opacity-0"
      }`}
      style={{ background: themeColor, color: textColor }}
    >
      {iconError ? (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/90 text-lg">
          🌐
        </div>
      ) : (
        <img
          className="h-8 w-8 shrink-0 rounded-lg bg-white/90 object-contain p-0.5"
          src={getFavicon()}
          alt=""
          onError={() => setIconError(true)}
        />
      )}
      <div className="min-w-0 flex-1">
        <div className="truncate font-semibold" title={document.title}>
          {document.title || location.hostname}
        </div>
        <div className="truncate text-xs opacity-75">{location.hostname}</div>
      </div>
      <button
        className="shrink-0 cursor-pointer rounded-lg border-none px-3.5 py-1.5 text-[13px] font-semibold transition-opacity hover:opacity-85"
        style={{
          background: textColor,
          color: themeColor === "transparent" ? FALLBACK_COLOR : themeColor,
        }}
        onClick={() => window.open(VIEW_URL, "_blank")}
      >
        View
      </button>
      <button
        className="shrink-0 cursor-pointer border-none bg-transparent p-1 text-[13px] leading-none opacity-70 hover:opacity-100"
        style={{ color: textColor }}
        onClick={() => setVisible(false)}
        aria-label="Close"
      >
        ✕
      </button>
    </div>
  );
};

export default SiteToast;
