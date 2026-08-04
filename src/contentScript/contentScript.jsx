// Load the compiled CSS as a string (bypassing style-loader) so it can be
// injected into the shadow root instead of the host page's <head>.
import cssText from "!!css-loader?exportType=string!postcss-loader!./contentScript.css";
import { createRoot } from "react-dom/client";
import React, { useEffect, useState } from "react";
import SiteToast from "../components/SiteToast";
import InterstitialAd from "../components/InterstitialAd";
import TransparentOverlay from "../components/TransparentOverlay";
import { getSetting, onSettingChanged } from "../common/settings";

// Subscribes a feature flag to storage so popup toggles apply live
const useFeature = (key) => {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    getSetting(key).then(setEnabled);
    onSettingChanged(key, setEnabled);
  }, [key]);
  return enabled;
};

const App = () => {
  const toastEnabled = useFeature("toastEnabled");
  const interstitialEnabled = useFeature("interstitialEnabled");
  const overlayEnabled = useFeature("overlayEnabled");

  return (
    <>
      {toastEnabled && <SiteToast />}
      {interstitialEnabled && <InterstitialAd />}
      {overlayEnabled && <TransparentOverlay />}
    </>
  );
};

// Shadow DOM isolates the UI from the host page's CSS, so site styles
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
