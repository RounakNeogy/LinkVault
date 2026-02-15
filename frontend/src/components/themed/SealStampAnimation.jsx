import React from "react";

export default function SealStampAnimation({ label = "Sacred Seal", className = "" }) {
  return (
    <div
      className={`animate-seal-pop w-36 h-36 rounded-full border-4 border-[#bc2f32] text-[#bc2f32] grid place-items-center relative ${className}`}
    >
      <div className="absolute inset-2 rounded-full border border-[#bc2f32]/50" />
      <div className="text-center leading-tight">
        <p className="font-dojo text-xs uppercase tracking-[0.2em]">LinkVault</p>
        <p className="font-dojo text-lg">{label}</p>
      </div>
    </div>
  );
}
