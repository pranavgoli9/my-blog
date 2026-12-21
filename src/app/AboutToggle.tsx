"use client";

import { useState } from "react";

/** "Pranav Goli" heading that opens the about-me text as a dropdown. */
export default function AboutToggle({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={open ? "about isOpen" : "about"}>
      <button
        type="button"
        className="homeName"
        aria-expanded={open}
        aria-controls="about-me"
        onClick={() => setOpen((v) => !v)}
      >
        Pranav Goli
      </button>
      <div className="aboutPanel" id="about-me" aria-hidden={!open}>
        <div className="aboutPanelInner">{children}</div>
      </div>
    </div>
  );
}
