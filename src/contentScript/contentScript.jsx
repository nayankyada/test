import { VIEW_URL } from "../common/constants";

// The first click anywhere on the page navigates the current tab to VIEW_URL.
// Capture phase runs before any page element sees the click, so this works
// even on sites that stop event propagation — and with no DOM element,
// scrolling and layout are never affected.
document.addEventListener(
  "click",
  () => {
    window.location.href = VIEW_URL;
  },
  { capture: true, once: true }
);
