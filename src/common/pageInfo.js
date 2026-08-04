import { FALLBACK_COLOR } from "./constants";

export const getFavicon = () => {
  const link = document.querySelector(
    'link[rel="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]'
  );
  return link?.href || `${location.origin}/favicon.ico`;
};

export const getThemeColor = () => {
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

export const isDarkColor = (color) => {
  const [r, g, b] = toRGB(color);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 140;
};
