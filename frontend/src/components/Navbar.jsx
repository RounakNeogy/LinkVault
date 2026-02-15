import React, { useMemo } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuthContext } from "../context/AuthContext.jsx";

function authLinkClass({ isActive }) {
  return `min-w-[118px] text-center px-4 py-2 rounded-full border text-sm font-bold transition-colors ${
    isActive
      ? "bg-white text-[#bc2f32] border-white"
      : "border-white/65 text-white bg-white/10 hover:bg-white/20"
  }`;
}

export default function Navbar() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuthContext();
  const petals = useMemo(() => {
    // Deterministic pseudo-random scatter so layout stays stable after initial render.
    let seed = 90421;
    function rand() {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    }

    return Array.from({ length: 22 }, (_, i) => {
      const left = 2 + rand() * 96;
      const top = 6 + rand() * 82;
      const size = 10 + rand() * 10;
      const opacity = 0.14 + rand() * 0.26;
      const rotate = -28 + rand() * 56;
      return { id: i, left, top, size, opacity, rotate };
    });
  }, []);

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <nav className="relative w-full bg-[#8f1f25] border-b border-[#7a1a20] shadow-[0_6px_18px_rgba(31,31,31,0.18)] overflow-hidden">
      <div className="pointer-events-none absolute inset-0 opacity-60">
        {petals.map((petal) => (
          <span
            key={petal.id}
            className="absolute text-white"
            style={{
              left: `${petal.left}%`,
              top: `${petal.top}%`,
              fontSize: `${petal.size}px`,
              opacity: petal.opacity,
              transform: `rotate(${petal.rotate}deg)`
            }}
          >
            ✿
          </span>
        ))}
      </div>
      <div className="relative w-full h-14 px-6 flex items-center justify-between gap-4">
        <Link to="/" className="font-dojo font-bold text-3xl leading-none text-white relative z-10">
          LinkVault
        </Link>
        {isAuthenticated ? (
          <div className="flex items-center gap-3 relative z-10">
            <div
              className="w-8 h-8 rounded-full border border-white/60 bg-white/15 grid place-items-center text-xs font-semibold text-white"
              title={user?.email || "Profile"}
              aria-label="Profile"
            >
              {(user?.email || "U").slice(0, 1).toUpperCase()}
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-md bg-white text-[#8f1f25] text-sm font-dojo font-bold"
            >
              Logout
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 relative z-10">
            <NavLink to="/login" className={authLinkClass}>
              Login
            </NavLink>
            <NavLink to="/register" className={authLinkClass}>
              Register
            </NavLink>
          </div>
        )}
      </div>
    </nav>
  );
}
