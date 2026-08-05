const CONFIG_URL = "https://qwiqgames.com/config.json";

// Content scripts ask the service worker for the remote config. Fetching here
// (rather than in the content script) lets us use host_permissions to avoid
// cross-origin/CORS restrictions.
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "GET_CONFIG") {
    fetch(CONFIG_URL)
      .then((r) => r.json())
      .then((data) => sendResponse({ ok: true, data }))
      .catch((err) => sendResponse({ ok: false, error: String(err) }));
    return true; // keep the message channel open for the async response
  }
});
