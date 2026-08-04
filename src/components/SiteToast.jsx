import React, { useEffect, useState } from "react";
import { VIEW_URL, FALLBACK_COLOR } from "../common/constants";
import { getFavicon, getThemeColor, isDarkColor } from "../common/pageInfo";

const AUTO_DISMISS_MS = 8000;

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
      <a
        className="shrink-0 cursor-pointer rounded-lg border-none px-3.5 py-1.5 text-[13px] font-semibold no-underline transition-opacity hover:opacity-85"
        style={{
          background: textColor,
          color: themeColor === "transparent" ? FALLBACK_COLOR : themeColor,
        }}
        href={VIEW_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        View
      </a>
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
