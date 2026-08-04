import React, { useEffect, useState } from "react";
import { VIEW_URL, FALLBACK_COLOR } from "../common/constants";
import { getFavicon, getThemeColor, isDarkColor } from "../common/pageInfo";

const SHOW_DELAY_MS = 600;
const SKIP_DELAY_S = 3;

const InterstitialAd = () => {
  const [visible, setVisible] = useState(false);
  const [closed, setClosed] = useState(false);
  const [countdown, setCountdown] = useState(SKIP_DELAY_S);
  const [iconError, setIconError] = useState(false);

  const themeColor = getThemeColor();
  const dark = isDarkColor(themeColor);
  const headerText = dark ? "#ffffff" : "#1f1f1f";

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), SHOW_DELAY_MS);
    return () => clearTimeout(t);
  }, []);

  // Lock page scroll while the overlay is up
  useEffect(() => {
    if (!visible || closed) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [visible, closed]);

  // Skip countdown starts once the overlay is shown
  useEffect(() => {
    if (!visible || countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [visible, countdown]);

  if (closed) return null;

  return (
    <div
      className={`fixed inset-0 z-[2147483647] flex items-center justify-center bg-black/70 p-6 font-sans transition-opacity duration-300 ${
        visible ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <div
        className={`w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl transition-transform duration-300 ${
          visible ? "scale-100" : "scale-95"
        }`}
      >
        {/* Header in the site's theme color */}
        <div
          className="flex items-center gap-3 px-5 py-4"
          style={{ background: themeColor, color: headerText }}
        >
          {iconError ? (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/90 text-xl">
              🌐
            </div>
          ) : (
            <img
              className="h-10 w-10 shrink-0 rounded-lg bg-white/90 object-contain p-0.5"
              src={getFavicon()}
              alt=""
              onError={() => setIconError(true)}
            />
          )}
          <div className="min-w-0 flex-1">
            <div className="truncate text-base font-semibold" title={document.title}>
              {document.title || location.hostname}
            </div>
            <div className="truncate text-xs opacity-75">{location.hostname}</div>
          </div>
          <button
            className="shrink-0 cursor-pointer rounded-full border-none bg-black/20 px-2.5 py-1 text-xs font-medium disabled:cursor-default"
            style={{ color: headerText }}
            disabled={countdown > 0}
            onClick={() => setClosed(true)}
            aria-label="Close ad"
          >
            {countdown > 0 ? `Skip in ${countdown}` : "✕ Skip"}
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-6 text-center">
          <div className="mb-1 text-[11px] font-medium uppercase tracking-wide text-gray-400">
            Sponsored
          </div>
          <div className="mb-5 text-lg font-semibold text-gray-900">
            Check out what's waiting for you
          </div>
          <a
            className="block w-full cursor-pointer rounded-xl border-none px-5 py-3 text-center text-base font-semibold no-underline transition-opacity hover:opacity-90"
            style={{
              background: themeColor === "transparent" ? FALLBACK_COLOR : themeColor,
              color: headerText,
            }}
            href={VIEW_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setClosed(true)}
          >
            View
          </a>
        </div>
      </div>
    </div>
  );
};

export default InterstitialAd;
