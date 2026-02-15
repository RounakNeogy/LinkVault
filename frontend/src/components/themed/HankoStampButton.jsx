import React, { useState } from "react";

export default function HankoStampButton({ disabled, onSeal, children = "Seal" }) {
  const [isStamping, setIsStamping] = useState(false);

  function handleClick() {
    if (disabled || isStamping) return;
    setIsStamping(true);

    // Trigger the form submit after the stamp impact frame lands.
    window.setTimeout(() => {
      onSeal?.();
    }, 170);

    window.setTimeout(() => {
      setIsStamping(false);
    }, 260);
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={handleClick}
      className={[
        "w-20 h-20 rounded-md bg-[#bc2f32] text-white font-dojo text-lg tracking-wide",
        "shadow-stamp transition-transform duration-200 ease-out",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        isStamping ? "animate-hanko-stamp" : ""
      ].join(" ")}
      aria-label="Seal scroll"
    >
      {children}
    </button>
  );
}
