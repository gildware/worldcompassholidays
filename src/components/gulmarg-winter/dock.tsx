"use client";

import { useEffect, useState, type ReactNode } from "react";

/** Mobile action bar. Hidden while a form field has focus so it never sits over the input or keyboard. */
export function GwDock({ children }: { children: ReactNode }) {
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const isField = (target: EventTarget | null) =>
      target instanceof HTMLElement && target.matches(".gw form input, .gw form select, .gw form textarea");
    const onIn = (event: FocusEvent) => {
      if (isField(event.target)) setTyping(true);
    };
    const onOut = (event: FocusEvent) => {
      if (isField(event.target) && !isField(event.relatedTarget)) setTyping(false);
    };
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => {
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
    };
  }, []);

  return (
    <div className={`gw-dock${typing ? " is-hidden" : ""}`} data-placement="dock">
      {children}
    </div>
  );
}
