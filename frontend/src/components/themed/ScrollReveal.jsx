import React from "react";

export default function ScrollReveal({ className = "", children }) {
  return <div className={`animate-scroll-unroll ${className}`}>{children}</div>;
}
