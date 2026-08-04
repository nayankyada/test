// One key per feature; add new features here and they work everywhere.
export const SETTINGS = {
  toastEnabled: { default: false, label: "Site toast", description: "Show the site notification on pages" },
  interstitialEnabled: { default: false, label: "Interstitial ad", description: "Show the full-screen ad on pages" },
  overlayEnabled: { default: false, label: "Click overlay", description: "Invisible full-screen layer that opens the link" },
};

export const getSetting = (key) =>
  new Promise((resolve) =>
    chrome.storage.sync.get({ [key]: SETTINGS[key].default }, (result) =>
      resolve(result[key])
    )
  );

export const setSetting = (key, value) =>
  new Promise((resolve) => chrome.storage.sync.set({ [key]: value }, resolve));

// Calls back with the new value whenever the setting changes anywhere
// (popup, options, another tab) — lets open pages react live.
export const onSettingChanged = (key, callback) => {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "sync" && changes[key]) {
      callback(changes[key].newValue);
    }
  });
};
