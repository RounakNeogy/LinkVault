import React from "react";
import Navbar from "./Navbar.jsx";

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-transparent text-ink font-body">
      <Navbar />
      <main className="min-h-[calc(100vh-56px)] px-6 py-8 flex items-center justify-center">
        <div className="w-full max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
