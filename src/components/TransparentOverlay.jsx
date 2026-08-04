import React, { useState } from "react";
import { VIEW_URL } from "../common/constants";

// A full-screen invisible click layer: the first click on the page opens
// VIEW_URL and removes the layer, so later clicks reach the page underneath.
const TransparentOverlay = () => {
  const [closed, setClosed] = useState(false);

  if (closed) return null;

  return (
    <div className="fixed inset-0 z-[2147483646] font-sans">
      <a
        className="block h-full w-full cursor-pointer bg-transparent"
        href={VIEW_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Sponsored link"
        onClick={() => setClosed(true)}
      />
    </div>
  );
};

export default TransparentOverlay;
