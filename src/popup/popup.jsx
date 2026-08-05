import React from "react";
import { createRoot } from "react-dom/client";
import "./popup.css";

const App = () => (
  <div>
    <div className="mb-2 text-lg font-semibold">Chrome Extension</div>
    <div className="text-sm text-gray-500">Active on all pages.</div>
  </div>
);

const container = document.createElement("div");
document.body.appendChild(container);
const root = createRoot(container);
root.render(<App />);
