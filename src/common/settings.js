const TOAST_ENABLED_KEY = "toastEnabled";

// Resolves the current setting (defaults to true when never set)
export const getToastEnabled = () =>
  new Promise((resolve) =>
    chrome.storage.sync.get({ [TOAST_ENABLED_KEY]: true }, (result) =>
      resolve(result[TOAST_ENABLED_KEY])
    )
  );

export const setToastEnabled = (enabled) =>
  new Promise((resolve) =>
    chrome.storage.sync.set({ [TOAST_ENABLED_KEY]: enabled }, resolve)
  );

// Calls back with the new value whenever the setting changes anywhere
// (popup, options, another tab) — lets open pages react live.
export const onToastEnabledChanged = (callback) => {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "sync" && changes[TOAST_ENABLED_KEY]) {
      callback(changes[TOAST_ENABLED_KEY].newValue);
    }
  });
};
