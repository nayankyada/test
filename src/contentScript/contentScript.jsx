// Load the compiled CSS as a string (bypassing style-loader) so it can be
// injected into the shadow root instead of the host page's <head>.
import cssText from "!!css-loader?exportType=string!postcss-loader!./contentScript.css";
import { createRoot } from "react-dom/client";
import React, { useEffect, useState } from "react";
import SiteToast from "../components/SiteToast";
import { getToastEnabled, onToastEnabledChanged } from "../common/settings";

const App = () => {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    getToastEnabled().then(setEnabled);
    onToastEnabledChanged(setEnabled);
  }, []);

  // Keying on nothing: when re-enabled from the popup, SiteToast remounts
  // and replays its slide-in + auto-dismiss cycle.
  return enabled ? <SiteToast /> : null;
};

// Shadow DOM isolates the toast from the host page's CSS, so site styles
// can't override its padding, fonts, or layout.
const host = document.createElement("div");
host.id = "react-extension-toast-root";
document.body.appendChild(host);
const shadow = host.attachShadow({ mode: "open" });

const style = document.createElement("style");
style.textContent = cssText;
shadow.appendChild(style);

const container = document.createElement("div");
shadow.appendChild(container);
const root = createRoot(container);
root.render(<App />);
