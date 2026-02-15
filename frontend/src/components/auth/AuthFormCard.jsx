import React, { useState } from "react";

export default function AuthFormCard({ mode = "login", loading, error, onSubmit }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const isLogin = mode === "login";

  async function handleSubmit(e) {
    e.preventDefault();
    await onSubmit(email, password);
  }

  return (
    <section className="max-w-2xl mx-auto rounded-2xl border border-[#ccb893] bg-[rgba(247,239,227,0.85)] p-7 shadow-[0_14px_36px_rgba(31,31,31,0.12)]">
      <p className="font-dojo text-xs uppercase tracking-[0.2em] text-gold">LinkVault Account</p>
      <h1 className="mt-1 text-3xl font-dojo font-extrabold text-ink">{isLogin ? "Login" : "Register"}</h1>
      <p className="mt-1 text-sm text-ink/65">
        {isLogin ? "Access your sealed scroll archive." : "Create an account to manage your scrolls."}
      </p>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full bg-[#f8f2e9] border border-[#ccb893] rounded-xl px-4 py-3 text-base"
        />
        <input
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password (min 8 chars)"
          className="w-full bg-[#f8f2e9] border border-[#ccb893] rounded-xl px-4 py-3 text-base"
        />
        {error && <p className="text-sm text-vermillion">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 rounded-md bg-vermillion text-white text-lg font-dojo font-bold shadow-stamp disabled:opacity-60"
        >
          {loading ? "Please wait..." : isLogin ? "Login" : "Create account"}
        </button>
      </form>
    </section>
  );
}
