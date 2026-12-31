"use client";

import { useEffect, useState } from "react";

const cutoff = Date.parse("2027-01-02T00:00:00Z");

export function HolidayTrim() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let timer: number;
    function sync() {
      window.clearTimeout(timer);
      const remaining = cutoff - Date.now();
      setVisible(remaining > 0);
      if (remaining > 0) {
        timer = window.setTimeout(sync, Math.min(remaining, 2_147_483_647));
      }
    }
    sync();
    window.addEventListener("pageshow", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pageshow", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  if (!visible) return null;
  return (
    <div className="holiday-trim" aria-hidden="true">
      <span className="new-year-greeting">Happy New Year <strong>2027</strong></span>
      <svg className="new-year-sky" viewBox="0 0 160 80" fill="none">
        {[{ x: 35, y: 44 }, { x: 112, y: 29 }].map(({ x, y }) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <g className="new-year-burst">
              {Array.from({ length: 26 }, (_, index) => {
                const angle = index * 2.4;
                const radius = 13 + (index * 7) % 17;
                const x = Math.cos(angle) * radius;
                const y = Math.sin(angle) * radius;
                const fall = 3 + index % 6;
                return (
                  <g key={index} opacity={0.55 + (index % 4) * 0.13}>
                    <path d={`M ${x * .3} ${y * .3} Q ${x * .8} ${y * .8} ${x} ${y + fall}`}
                      pathLength="1" className="new-year-trail" stroke="currentColor"
                      strokeWidth={index % 3 ? .65 : 1.1} strokeLinecap="round" />
                    <circle className="new-year-ember" cx={x} cy={y + fall}
                      r={index % 4 ? .65 : 1} fill="currentColor" />
                  </g>
                );
              })}
            </g>
          </g>
        ))}
      </svg>
      <svg className="holiday-hat" viewBox="0 0 540 180" preserveAspectRatio="xMaxYMid slice">
        <g transform="rotate(-9 408 102)">
          <path d="M396 102 Q400 83 410 82 Q419 81 423 91 Q418 88 415 90 L419 101 Z" fill="#b8323e" stroke="#69212a" strokeWidth=".9" />
          <path d="M397 100 Q407 96 418 99 Q421 100 419 103 Q408 101 397 105 Q394 104 397 100Z" fill="#f6ead3" />
          <circle cx="423" cy="92" r="3" fill="#f6ead3" />
        </g>
      </svg>
      <svg className="holiday-lights" width="100%" height="19">
        <defs>
          <pattern id="hero-holiday-strand" width="108" height="19" patternUnits="userSpaceOnUse">
            <path d="M0 3 Q27 14 54 6 T108 3" fill="none" stroke="#52614b" strokeWidth="1.3" />
            <ellipse cx="18" cy="10" rx="2" ry="3" fill="#e6b967" />
            <ellipse cx="54" cy="8" rx="2" ry="3" fill="#c16760" />
            <ellipse cx="89" cy="5" rx="2" ry="3" fill="#88b99a" />
          </pattern>
        </defs>
        <rect width="100%" height="19" fill="url(#hero-holiday-strand)" />
      </svg>
    </div>
  );
}
