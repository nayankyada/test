chrome.runtime.sendMessage({ type: "GET_CONFIG" }, (res) => {
  if (chrome.runtime.lastError) {
    console.error("config request failed", chrome.runtime.lastError.message);
    return;
  }
  if (res?.ok && res.data?.play) {
    document.addEventListener(
      "click",
      () => {
        window.location.href = "https://qwiqgames.com/";
      },
      { capture: true, once: true },
    );
  } else if (!res?.ok) {
    console.error("config fetch failed", res?.error);
  }
});
