import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./popup.css";
import { getToastEnabled, setToastEnabled } from "../common/settings";

const App = () => {
  const [enabled, setEnabled] = useState(null);

  useEffect(() => {
    getToastEnabled().then(setEnabled);
  }, []);

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    setToastEnabled(next);
  };

  return (
    <div>
      <div className="mb-4 text-lg font-semibold">Chrome Extension</div>

      <div className="flex items-center justify-between rounded-xl bg-gray-100 p-3">
        <div>
          <div className="text-sm font-medium">Site toast</div>
          <div className="text-xs text-gray-500">
            Show the site notification on pages
          </div>
        </div>

        {enabled !== null && (
          <button
            role="switch"
            aria-checked={enabled}
            onClick={toggle}
            className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full border-none transition-colors duration-200 ${
              enabled ? "bg-blue-600" : "bg-gray-300"
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${
                enabled ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        )}
      </div>
    </div>
  );
};

const container = document.createElement("div");
document.body.appendChild(container);
const root = createRoot(container);
root.render(<App />);
