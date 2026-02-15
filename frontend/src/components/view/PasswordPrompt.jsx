import React from "react";

export default function PasswordPrompt({ password, setPassword, onUnlock }) {
  function handleSubmit(e) {
    e.preventDefault();
    onUnlock();
  }

  return (
    <form className="flex gap-2 items-center" onSubmit={handleSubmit}>
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="border border-[#d8cab2] bg-[#f7f1e8] rounded-lg px-3 py-2 text-sm"
        placeholder="Enter password"
      />
      <button type="submit" className="px-4 py-2 rounded bg-vermillion text-white text-sm">
        Unlock
      </button>
    </form>
  );
}
