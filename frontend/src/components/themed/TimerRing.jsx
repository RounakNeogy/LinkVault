import React, { useEffect, useMemo, useState } from "react";

export default function TimerRing({ expiresAt, className = "" }) {
  const endTs = useMemo(() => new Date(expiresAt).getTime(), [expiresAt]);
  // Capture mount time so the ring reflects the relative countdown window.
  const startTs = useMemo(() => Date.now(), []);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const total = Math.max(endTs - startTs, 1);
  const remaining = Math.max(endTs - now, 0);
  const pct = remaining / total;
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - pct);

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <svg width="110" height="110" viewBox="0 0 110 110" className="-rotate-90">
        <circle cx="55" cy="55" r={radius} stroke="#e6dac6" strokeWidth="10" fill="none" />
        <circle
          cx="55"
          cy="55"
          r={radius}
          stroke="#bc2f32"
          strokeWidth="10"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 800ms linear" }}
        />
      </svg>
      <div>
        <p className="font-dojo text-sm text-ink/80">Scroll fades in</p>
        <p className="font-semibold text-ink">{Math.ceil(remaining / 60000)} min</p>
      </div>
    </div>
  );
}
