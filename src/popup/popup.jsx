import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./popup.css";
import ToggleSwitch from "../components/ToggleSwitch";
import { SETTINGS, getSetting, setSetting } from "../common/settings";

const App = () => {
  const [values, setValues] = useState(null);

  useEffect(() => {
    const keys = Object.keys(SETTINGS);
    Promise.all(keys.map(getSetting)).then((results) =>
      setValues(Object.fromEntries(keys.map((k, i) => [k, results[i]])))
    );
  }, []);

  const toggle = (key) => {
    const next = !values[key];
    setValues({ ...values, [key]: next });
    setSetting(key, next);
  };

  return (
    <div>
      <div className="mb-4 text-lg font-semibold">Chrome Extension</div>

      {values && (
        <div className="flex flex-col gap-2">
          {Object.entries(SETTINGS).map(([key, meta]) => (
            <div
              key={key}
              className="flex items-center justify-between rounded-xl bg-gray-100 p-3"
            >
              <div className="mr-3 min-w-0">
                <div className="text-sm font-medium">{meta.label}</div>
                <div className="text-xs text-gray-500">{meta.description}</div>
              </div>
              <ToggleSwitch checked={values[key]} onChange={() => toggle(key)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const container = document.createElement("div");
document.body.appendChild(container);
const root = createRoot(container);
root.render(<App />);
