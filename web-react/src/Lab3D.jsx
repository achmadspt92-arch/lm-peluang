import React, { useRef, useState } from "react";

const PIP_MAP = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

const CUBE_FACE_ROT = {
  1: { x: -16, y: 22 },
  2: { x: -16, y: -68 },
  3: { x: -106, y: 22 },
  4: { x: 74, y: 22 },
  5: { x: -16, y: 112 },
  6: { x: -16, y: 202 },
};

export function DiePips({ value, small = false }) {
  const active = PIP_MAP[value] || [];
  return (
    <div className={`die-pips${small ? " sm" : ""}`}>
      {Array.from({ length: 9 }, (_, i) => (
        <span key={i} className={`pip${active.includes(i) ? " on" : ""}`} />
      ))}
    </div>
  );
}

export function DieCube3D({ value = 1, spinCount = 0, accentClass = "", small = false }) {
  const rot = CUBE_FACE_ROT[value] || CUBE_FACE_ROT[1];
  const extra = spinCount * 360;
  const transform = `rotateX(${rot.x + extra}deg) rotateY(${rot.y + extra}deg)`;

  return (
    <div className="cube-wrap-3d">
      <div className={`cube-3d ${accentClass}${small ? " sm" : ""}`} style={{ transform }}>
        <div className="cube-face f1"><DiePips value={1} small={small} /></div>
        <div className="cube-face f2"><DiePips value={2} small={small} /></div>
        <div className="cube-face f3"><DiePips value={3} small={small} /></div>
        <div className="cube-face f4"><DiePips value={4} small={small} /></div>
        <div className="cube-face f5"><DiePips value={5} small={small} /></div>
        <div className="cube-face f6"><DiePips value={6} small={small} /></div>
      </div>
      <div className="cube-shadow" />
    </div>
  );
}

export function Coin3D({ side = "Angka", spinCount = 0 }) {
  const deg = spinCount * 360 + (side === "Gambar" ? 180 : 0);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, transformStyle: "preserve-3d" }}>
      <div className="coin-3d" style={{ transform: `rotateY(${deg}deg) rotateX(14deg)` }}>
        <div className="coin-face">ANGKA</div>
        <div className="coin-face back">GAMBAR</div>
      </div>
      <div className="cube-shadow" />
      <span style={{ color: "#a7f3d0", fontSize: "0.78rem", fontWeight: 800 }}>
        Tahap 1: {side}
      </span>
    </div>
  );
}

export function Stage3D16x9({ hudLabel, defaultRx = -4, defaultRy = 0, children }) {
  const [rot, setRot] = useState({ rx: defaultRx, ry: defaultRy });
  const dragRef = useRef({ dragging: false, x: 0, y: 0 });

  const handlePointerDown = (e) => {
    if (e.target.closest("button")) return;
    dragRef.current = { dragging: true, x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.dragging) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
    setRot((prev) => ({
      rx: Math.max(-35, Math.min(35, prev.rx - dy * 0.35)),
      ry: Math.max(-45, Math.min(45, prev.ry + dx * 0.35)),
    }));
  };

  const handlePointerUp = () => {
    dragRef.current.dragging = false;
  };

  return (
    <div
      className="stage-16x9"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <div className="stage-hud-top">
        <span className="hud-pill">{hudLabel}</span>
        <button
          type="button"
          className="hud-btn"
          onClick={() => setRot({ rx: defaultRx, ry: defaultRy })}
        >
          Reset Kamera 3D
        </button>
      </div>
      <div className="stage-floor-3d" />
      <div
        className="scene-3d-world"
        style={{ transform: `rotateX(${rot.rx}deg) rotateY(${rot.ry}deg)` }}
      >
        {children}
      </div>
    </div>
  );
}

export function Venn3D16x9({ uid, onlyA, both, onlyB, outside, isDisjoint }) {
  const total = onlyA + both + onlyB + outside;
  const cxA = isDisjoint ? 200 : 244;
  const cxB = isDisjoint ? 440 : 396;

  return (
    <div className="svg-frame-16x9">
      <svg viewBox="0 0 640 360" role="img" aria-label="Diagram Venn 3D 16:9">
        <defs>
          <linearGradient id={`bg3d-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <radialGradient id={`discA-${uid}`} cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#047857" stopOpacity="0.48" />
          </radialGradient>
          <radialGradient id={`discB-${uid}`} cx="62%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#b45309" stopOpacity="0.48" />
          </radialGradient>
          <filter id={`drop3d-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="10" stdDeviation="6" floodColor="#000000" floodOpacity="0.48" />
          </filter>
        </defs>
        <rect width="640" height="360" fill={`url(#bg3d-${uid})`} />
        <polygon points="75,54 565,54 610,322 30,322" fill="rgba(255,255,255,0.05)" stroke="rgba(148,163,184,0.42)" strokeWidth="2" />
        <polygon points="30,322 610,322 610,334 30,334" fill="rgba(15,23,42,0.85)" stroke="rgba(148,163,184,0.3)" strokeWidth="1" />
        <text x="56" y="42" fontSize="14" fontWeight="800" fill="#93c5fd">
          DIAGRAM VENN 3D (16:9) • RUANG SAMPEL S, n(S) = {total}
        </text>
        <text x="584" y="42" textAnchor="end" fontSize="13" fontWeight="700" fill="#cbd5e1">
          Luar (A ∪ B)': {outside}
        </text>
        <ellipse cx={cxA} cy="204" rx="124" ry="86" fill="#064e3b" opacity="0.85" />
        <ellipse cx={cxB} cy="204" rx="124" ry="86" fill="#78350f" opacity="0.85" />
        <ellipse cx={cxA} cy="186" rx="124" ry="86" fill={`url(#discA-${uid})`} stroke="#34d399" strokeWidth="3" filter={`url(#drop3d-${uid})`} />
        <ellipse cx={cxB} cy="186" rx="124" ry="86" fill={`url(#discB-${uid})`} stroke="#fbbf24" strokeWidth="3" filter={`url(#drop3d-${uid})`} />
        <text x={cxA - 48} y="122" fontSize="16" fontWeight="900" fill="#a7f3d0">Kejadian A</text>
        <text x={cxB + 48} y="122" textAnchor="end" fontSize="16" fontWeight="900" fill="#fde68a">Kejadian B</text>
        <text x={isDisjoint ? cxA : cxA - 40} y="190" textAnchor="middle" fontSize="30" fontWeight="900" fill="#ffffff">{onlyA}</text>
        <text x={isDisjoint ? cxA : cxA - 40} y="212" textAnchor="middle" fontSize="12" fontWeight="700" fill="#d1fae5">
          {isDisjoint ? "Hanya A" : "A \\ B"}
        </text>
        <text x={isDisjoint ? cxB : cxB + 40} y="190" textAnchor="middle" fontSize="30" fontWeight="900" fill="#ffffff">{onlyB}</text>
        <text x={isDisjoint ? cxB : cxB + 40} y="212" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fef3c7">
          {isDisjoint ? "Hanya B" : "B \\ A"}
        </text>
        {!isDisjoint ? (
          <>
            <ellipse cx="320" cy="186" rx="44" ry="64" fill="rgba(139, 92, 246, 0.42)" stroke="#c4b5fd" strokeWidth="2" />
            <text x="320" y="188" textAnchor="middle" fontSize="30" fontWeight="900" fill="#ffffff">{both}</text>
            <text x="320" y="212" textAnchor="middle" fontSize="12" fontWeight="800" fill="#ede9fe">A ∩ B</text>
          </>
        ) : (
          <>
            <text x="320" y="190" textAnchor="middle" fontSize="15" fontWeight="800" fill="#c4b5fd">A ∩ B = ∅</text>
            <text x="320" y="210" textAnchor="middle" fontSize="11" fontWeight="700" fill="#94a3b8">(Terpisah / Saling Lepas)</text>
          </>
        )}
      </svg>
    </div>
  );
}
