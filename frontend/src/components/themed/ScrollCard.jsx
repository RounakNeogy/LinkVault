import React from "react";

export default function ScrollCard({ className = "", children }) {
  return (
    <section
      className={`bg-parchment border border-[#d8cab2] rounded-2xl p-6 md:p-8 shadow-[0_20px_60px_rgba(31,31,31,0.08)] ${className}`}
    >
      {children}
    </section>
  );
}
