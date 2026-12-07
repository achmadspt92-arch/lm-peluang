import React, { useMemo, useState } from "react";
import {
  Frac,
  NestedFrac,
  ProbSummary,
  SimplifiedFrac,
  buildTwoDiceSpace,
  formatPercent,
  isPrime,
} from "./mathUtils.jsx";
import { Coin3D, DieCube3D, DiePips, Stage3D16x9, Venn3D16x9 } from "./Lab3D.jsx";

const TWO_DICE = buildTwoDiceSpace();

const T1_EXPERIMENTS = {
  die1: {
    items: [1, 2, 3, 4, 5, 6].map((n) => ({ id: String(n), val: n, label: String(n) })),
    conditions: [
      { id: "even", label: "Mata dadu genap {2, 4, 6}", fn: (x) => x.val % 2 === 0 },
      { id: "odd", label: "Mata dadu ganjil {1, 3, 5}", fn: (x) => x.val % 2 === 1 },
      { id: "prime", label: "Mata dadu prima {2, 3, 5}", fn: (x) => isPrime(x.val) },
      { id: "ge4", label: "Mata dadu ≥ 4 {4, 5, 6}", fn: (x) => x.val >= 4 },
      { id: "lt3", label: "Mata dadu < 3 {1, 2}", fn: (x) => x.val < 3 },
      { id: "custom", label: "Kustom (Klik titik sampel!)", fn: null },
    ],
  },
  die2: {
    items: TWO_DICE,
    conditions: [
      { id: "sum_ge8", label: "Jumlah kedua mata dadu ≥ 8", fn: (x) => x.sum >= 8 },
      { id: "sum_eq7", label: "Jumlah kedua mata dadu = 7", fn: (x) => x.sum === 7 },
      { id: "sum_le5", label: "Jumlah kedua mata dadu ≤ 5", fn: (x) => x.sum <= 5 },
      { id: "double", label: "Mata dadu kembar (d₁ = d₂)", fn: (x) => x.d1 === x.d2 },
      { id: "both_even", label: "Kedua mata dadu genap", fn: (x) => x.d1 % 2 === 0 && x.d2 % 2 === 0 },
      { id: "diff2", label: "Selisih mata dadu = 2", fn: (x) => Math.abs(x.d1 - x.d2) === 2 },
      { id: "custom", label: "Kustom (Klik sel pada matriks!)", fn: null },
    ],
  },
  balls8: {
    items: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ id: String(n), val: n, label: `Bola ${n}` })),
    conditions: [
      { id: "mult3", label: "Nomor bola kelipatan 3 {3, 6}", fn: (x) => x.val % 3 === 0 },
      { id: "even", label: "Nomor bola genap {2, 4, 6, 8}", fn: (x) => x.val % 2 === 0 },
      { id: "prime", label: "Nomor bola prima {2, 3, 5, 7}", fn: (x) => isPrime(x.val) },
      { id: "gt5", label: "Nomor bola > 5 {6, 7, 8}", fn: (x) => x.val > 5 },
      { id: "factor8", label: "Faktor dari 8 {1, 2, 4, 8}", fn: (x) => 8 % x.val === 0 },
      { id: "custom", label: "Kustom (Klik bola!)", fn: null },
    ],
  },
};

const T2_EXPERIMENTS = {
  die2: {
    items: TWO_DICE,
    condsA: [
      { id: "double", label: "Mata dadu kembar (d₁ = d₂)", fn: (x) => x.d1 === x.d2 },
      { id: "sum_ge9", label: "Jumlah mata dadu ≥ 9", fn: (x) => x.sum >= 9 },
      { id: "d1_even", label: "Dadu pertama genap", fn: (x) => x.d1 % 2 === 0 },
      { id: "sum_eq7", label: "Jumlah mata dadu = 7", fn: (x) => x.sum === 7 },
      { id: "sum_le4", label: "Jumlah mata dadu ≤ 4", fn: (x) => x.sum <= 4 },
    ],
    condsB: [
      { id: "sum_eq8", label: "Jumlah mata dadu = 8", fn: (x) => x.sum === 8 },
      { id: "d2_odd", label: "Dadu kedua ganjil", fn: (x) => x.d2 % 2 === 1 },
      { id: "sum_ge10", label: "Jumlah mata dadu ≥ 10", fn: (x) => x.sum >= 10 },
      { id: "sum_eq7", label: "Jumlah mata dadu = 7", fn: (x) => x.sum === 7 },
      { id: "double", label: "Mata dadu kembar (d₁ = d₂)", fn: (x) => x.d1 === x.d2 },
    ],
  },
  balls12: {
    items: Array.from({ length: 12 }, (_, i) => ({ id: String(i + 1), val: i + 1, label: String(i + 1) })),
    condsA: [
      { id: "even", label: "Nomor kelipatan 2 {2,4,6,8,10,12}", fn: (x) => x.val % 2 === 0 },
      { id: "prime", label: "Nomor prima {2,3,5,7,11}", fn: (x) => isPrime(x.val) },
      { id: "le4", label: "Nomor ≤ 4 {1,2,3,4}", fn: (x) => x.val <= 4 },
      { id: "fac12", label: "Faktor dari 12 {1,2,3,4,6,12}", fn: (x) => 12 % x.val === 0 },
    ],
    condsB: [
      { id: "mult3", label: "Nomor kelipatan 3 {3,6,9,12}", fn: (x) => x.val % 3 === 0 },
      { id: "ge8", label: "Nomor ≥ 8 {8,9,10,11,12}", fn: (x) => x.val >= 8 },
      { id: "mult5", label: "Nomor kelipatan 5 {5,10}", fn: (x) => x.val % 5 === 0 },
      { id: "odd", label: "Nomor ganjil {1,3,5,7,9,11}", fn: (x) => x.val % 2 === 1 },
    ],
  },
};

const T3_DIE_RULES = {
  lt3: (n) => n < 3,
  eq6: (n) => n === 6,
  gt4: (n) => n > 4,
  even: (n) => n % 2 === 0,
  odd: (n) => n % 2 === 1,
  prime: (n) => isPrime(n),
  div3: (n) => n % 3 === 0,
};

const T3_INDEP_SCENARIOS = {
  coin_die: {
    stage1Name: "Percobaan 1 (Koin 3D)",
    stage2Name: "Percobaan 2 (Dadu 3D)",
    items1: [
      { id: "Angka", label: "Angka (A)" },
      { id: "Gambar", label: "Gambar (G)" },
    ],
    items2: [1, 2, 3, 4, 5, 6].map((n) => ({ id: String(n), val: n, label: `Dadu ${n}` })),
    conds1: [
      { id: "ang", label: "Muncul Angka {Angka}", fn: (x) => x.id === "Angka" },
      { id: "gam", label: "Muncul Gambar {Gambar}", fn: (x) => x.id === "Gambar" },
    ],
    conds2: [
      { id: "even", label: "Mata dadu genap {2, 4, 6}", fn: (x) => x.val % 2 === 0 },
      { id: "prime", label: "Mata dadu prima {2, 3, 5}", fn: (x) => isPrime(x.val) },
      { id: "ge5", label: "Mata dadu ≥ 5 {5, 6}", fn: (x) => x.val >= 5 },
      { id: "eq6", label: "Mata dadu = 6 {6}", fn: (x) => x.val === 6 },
    ],
  },
  bag_replace: {
    stage1Name: "Pengambilan ke-1 (Kantong 6 Bola 3D)",
    stage2Name: "Pengambilan ke-2 (Dikembalikan!)",
    items1: [
      { id: "M1", color: "Merah", label: "M1" },
      { id: "M2", color: "Merah", label: "M2" },
      { id: "M3", color: "Merah", label: "M3" },
      { id: "M4", color: "Merah", label: "M4" },
      { id: "B1", color: "Biru", label: "B1" },
      { id: "B2", color: "Biru", label: "B2" },
    ],
    items2: [
      { id: "M1", color: "Merah", label: "M1" },
      { id: "M2", color: "Merah", label: "M2" },
      { id: "M3", color: "Merah", label: "M3" },
      { id: "M4", color: "Merah", label: "M4" },
      { id: "B1", color: "Biru", label: "B1" },
      { id: "B2", color: "Biru", label: "B2" },
    ],
    conds1: [
      { id: "red", label: "Bola Merah (4 dari 6)", fn: (x) => x.color === "Merah" },
      { id: "blue", label: "Bola Biru (2 dari 6)", fn: (x) => x.color === "Biru" },
    ],
    conds2: [
      { id: "blue", label: "Bola Biru (2 dari 6)", fn: (x) => x.color === "Biru" },
      { id: "red", label: "Bola Merah (4 dari 6)", fn: (x) => x.color === "Merah" },
    ],
  },
};

const T4_SCENARIOS = {
  balls_cb: {
    items: Array.from({ length: 8 }, (_, i) => {
      const n = i + 1;
      return { id: String(n), val: n, color: n <= 4 ? "Merah" : "Biru", label: `${n}` };
    }),
    condsB: [
      { id: "blue", label: "Bola berwarna Biru {5, 6, 7, 8}", fn: (x) => x.color === "Biru" },
      { id: "red", label: "Bola berwarna Merah {1, 2, 3, 4}", fn: (x) => x.color === "Merah" },
      { id: "even", label: "Bola bernomor genap {2, 4, 6, 8}", fn: (x) => x.val % 2 === 0 },
      { id: "ge5", label: "Bola bernomor ≥ 5 {5, 6, 7, 8}", fn: (x) => x.val >= 5 },
      { id: "empty_test", label: "Bola bernomor > 8 (Uji Kasus n(B)=0)", fn: (x) => x.val > 8 },
    ],
    condsA: [
      { id: "prime", label: "Bola bernomor prima {2, 3, 5, 7}", fn: (x) => isPrime(x.val) },
      { id: "even", label: "Bola bernomor genap {2, 4, 6, 8}", fn: (x) => x.val % 2 === 0 },
      { id: "gt6", label: "Bola bernomor > 6 {7, 8}", fn: (x) => x.val > 6 },
      { id: "mult3", label: "Bola kelipatan 3 {3, 6}", fn: (x) => x.val % 3 === 0 },
    ],
  },
  die2_cond: {
    items: TWO_DICE,
    condsB: [
      { id: "sum_ge8", label: "Jumlah kedua dadu ≥ 8", fn: (x) => x.sum >= 8 },
      { id: "d1_even", label: "Dadu pertama genap", fn: (x) => x.d1 % 2 === 0 },
      { id: "sum_eq7", label: "Jumlah kedua dadu = 7", fn: (x) => x.sum === 7 },
      { id: "double", label: "Mata dadu kembar (d₁ = d₂)", fn: (x) => x.d1 === x.d2 },
    ],
    condsA: [
      { id: "both_even", label: "Kedua mata dadu genap", fn: (x) => x.d1 % 2 === 0 && x.d2 % 2 === 0 },
      { id: "double", label: "Mata dadu kembar (d₁ = d₂)", fn: (x) => x.d1 === x.d2 },
      { id: "sum_eq10", label: "Jumlah kedua dadu = 10", fn: (x) => x.sum === 10 },
      { id: "d2_gt4", label: "Dadu kedua > 4", fn: (x) => x.d2 > 4 },
    ],
  },
};

const SCREEN_MODES = [
  { cls: "", label: "Layar: 16:9 Adaptif" },
  { cls: "force-16x9", label: "Layar: Kunci 16:9" },
  { cls: "responsive-full", label: "Layar: Gulir Penuh" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("tab1");
  const [screenModeIdx, setScreenModeIdx] = useState(0);

  // Tab 1 State
  const [t1Exp, setT1Exp] = useState("die1");
  const [t1Cond, setT1Cond] = useState("even");
  const [t1CustomIds, setT1CustomIds] = useState(() => new Set(["2", "4", "6"]));
  const [t1LastHit, setT1LastHit] = useState(null);
  const [t1Spin, setT1Spin] = useState(0);
  const [t1SimStats, setT1SimStats] = useState({ trials: 0, hits: 0 });

  // Tab 2 State
  const [t2Exp, setT2Exp] = useState("die2");
  const [t2CondA, setT2CondA] = useState("double");
  const [t2CondB, setT2CondB] = useState("sum_eq8");
  const [t2Focus, setT2Focus] = useState("all");

  // Tab 3 State
  const [t3SubMode, setT3SubMode] = useState("disjoint");
  const [t3DA, setT3DA] = useState("lt3");
  const [t3DB, setT3DB] = useState("eq6");
  const [t3DRoll, setT3DRoll] = useState(null);
  const [t3DSpin, setT3DSpin] = useState(0);

  const [t3IScenario, setT3IScenario] = useState("coin_die");
  const [t3IA, setT3IA] = useState("ang");
  const [t3IB, setT3IB] = useState("even");
  const [t3ILast, setT3ILast] = useState({ r1: null, r2: null });
  const [t3ISpin, setT3ISpin] = useState(0);

  // Tab 4 State
  const [t4Scenario, setT4Scenario] = useState("balls_cb");
  const [t4CondB, setT4CondB] = useState("blue");
  const [t4CondA, setT4CondA] = useState("prime");

  // Challenges State
  const [c1SelectedB, setC1SelectedB] = useState(() => new Set());
  const [c1Feedback, setC1Feedback] = useState(null);
  const [c2Input, setC2Input] = useState({ num: "", den: "" });
  const [c2Feedback, setC2Feedback] = useState(null);
  const [c3Input, setC3Input] = useState({ num: "", den: "" });
  const [c3Feedback, setC3Feedback] = useState(null);
  const [solved, setSolved] = useState([false, false, false]);

  const solvedCount = solved.filter(Boolean).length;

  const cycleScreenMode = () => {
    const next = (screenModeIdx + 1) % SCREEN_MODES.length;
    setScreenModeIdx(next);
    document.body.classList.remove("force-16x9", "responsive-full");
    if (SCREEN_MODES[next].cls) document.body.classList.add(SCREEN_MODES[next].cls);
  };

  /* ---- TAB 1 DERIVED ---- */
  const t1Config = T1_EXPERIMENTS[t1Exp];
  const t1SelectedSet = useMemo(() => {
    if (t1Cond === "custom") return t1CustomIds;
    const condObj = t1Config.conditions.find((c) => c.id === t1Cond);
    const s = new Set();
    t1Config.items.forEach((it) => {
      if (condObj?.fn?.(it)) s.add(it.id);
    });
    return s;
  }, [t1Config, t1Cond, t1CustomIds]);

  const toggleT1Custom = (id) => {
    const next = new Set(t1Cond === "custom" ? t1CustomIds : t1SelectedSet);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setT1CustomIds(next);
    setT1Cond("custom");
  };

  const runT1Sim = (count) => {
    const items = t1Config.items;
    let last = null;
    let addHits = 0;
    for (let i = 0; i < count; i++) {
      const pick = items[Math.floor(Math.random() * items.length)];
      last = pick.id;
      if (t1SelectedSet.has(pick.id)) addHits++;
    }
    setT1LastHit(last);
    setT1Spin((s) => s + 1);
    setT1SimStats((prev) => ({ trials: prev.trials + count, hits: prev.hits + addHits }));
  };

  /* ---- TAB 2 DERIVED ---- */
  const t2Config = T2_EXPERIMENTS[t2Exp];
  const t2Sets = useMemo(() => {
    const fnA = t2Config.condsA.find((c) => c.id === t2CondA)?.fn || (() => false);
    const fnB = t2Config.condsB.find((c) => c.id === t2CondB)?.fn || (() => false);
    const a = new Set();
    const b = new Set();
    const both = new Set();
    const union = new Set();
    t2Config.items.forEach((it) => {
      const inA = fnA(it);
      const inB = fnB(it);
      if (inA) a.add(it.id);
      if (inB) b.add(it.id);
      if (inA && inB) both.add(it.id);
      if (inA || inB) union.add(it.id);
    });
    return { a, b, both, union };
  }, [t2Config, t2CondA, t2CondB]);

  const t2CellClass = (id) => {
    const a = t2Sets.a.has(id);
    const b = t2Sets.b.has(id);
    const base = a && b ? "in-both" : a ? "in-a" : b ? "in-b" : "";
    let dim = false;
    if (t2Focus === "a") dim = !(a && !b);
    else if (t2Focus === "b") dim = !(!a && b);
    else if (t2Focus === "both") dim = !(a && b);
    return `${base}${dim ? " dimmed" : ""}`.trim();
  };

  /* ---- TAB 3 DERIVED ---- */
  const t3DisjointCounts = useMemo(() => {
    const fnA = T3_DIE_RULES[t3DA];
    const fnB = T3_DIE_RULES[t3DB];
    let nA = 0, nB = 0, nBoth = 0;
    const rows = [1, 2, 3, 4, 5, 6].map((n) => {
      const a = fnA(n);
      const b = fnB(n);
      if (a) nA++;
      if (b) nB++;
      if (a && b) nBoth++;
      return { n, a, b };
    });
    return { rows, nA, nB, nBoth, nUnion: nA + nB - nBoth };
  }, [t3DA, t3DB]);

  const t3IConfig = T3_INDEP_SCENARIOS[t3IScenario];
  const t3ICounts = useMemo(() => {
    const fn1 = t3IConfig.conds1.find((c) => c.id === t3IA)?.fn || (() => false);
    const fn2 = t3IConfig.conds2.find((c) => c.id === t3IB)?.fn || (() => false);
    const countA = t3IConfig.items1.filter(fn1).length;
    const countB = t3IConfig.items2.filter(fn2).length;
    return {
      fn1,
      fn2,
      countA,
      countB,
      n1: t3IConfig.items1.length,
      n2: t3IConfig.items2.length,
      both: countA * countB,
      total: t3IConfig.items1.length * t3IConfig.items2.length,
    };
  }, [t3IConfig, t3IA, t3IB]);

  /* ---- TAB 4 DERIVED ---- */
  const t4Config = T4_SCENARIOS[t4Scenario];
  const t4Stats = useMemo(() => {
    const fnB = t4Config.condsB.find((c) => c.id === t4CondB)?.fn || (() => false);
    const fnA = t4Config.condsA.find((c) => c.id === t4CondA)?.fn || (() => false);
    let nB = 0, nBoth = 0;
    t4Config.items.forEach((it) => {
      const a = fnA(it);
      const b = fnB(it);
      if (b) nB++;
      if (a && b) nBoth++;
    });
    return { fnA, fnB, nS: t4Config.items.length, nB, nBoth };
  }, [t4Config, t4CondA, t4CondB]);

  return (
    <div className="app-shell">
      <div className="lab-screen-16x9">
        <header className="lab-header">
          <div className="brand-wrap">
            <div className="brand-badge" aria-hidden="true">
              <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
                <path d="M15 3L26 9V21L15 27L4 21V9L15 3Z" stroke="#38BDF8" strokeWidth="2" fill="rgba(56,189,248,0.16)" />
                <path d="M15 3V15M15 15L26 9M15 15L4 9" stroke="white" strokeWidth="1.8" />
                <circle cx="15" cy="21" r="2" fill="#FDE68A" />
              </svg>
            </div>
            <div>
              <h1>Lab Maya 3D Matematika: Peluang Kejadian</h1>
              <p>Versi Web React • Layar 16:9 Semua Perangkat • Pembagian Garis Mendatar • Kelas XII SMA</p>
            </div>
          </div>
          <div className="header-meta">
            <button type="button" className="pill-tag" onClick={cycleScreenMode}>
              {SCREEN_MODES[screenModeIdx].label}
            </button>
            <button
              type="button"
              className="pill-tag"
              onClick={() => document.getElementById("challenges-section")?.scrollIntoView({ behavior: "smooth" })}
            >
              Tantangan ↓
            </button>
            <span className="pill-tag">Skor: {solvedCount} dari 3</span>
          </div>
        </header>

        <nav className="tabs-nav" role="tablist" aria-label="Mode Pembelajaran Peluang">
          {[
            { id: "tab1", num: 1, title: "Ruang Sampel & Kejadian Dasar", sub: "Simulasi 3D dadu & bola, P(A), P(A')" },
            { id: "tab2", num: 2, title: "Kejadian Majemuk (Gabungan & Irisan)", sub: "Diagram Venn 3D 16:9, A ∩ B, P(A ∪ B)" },
            { id: "tab3", num: 3, title: "Saling Lepas vs. Saling Bebas", sub: "Panggung 3D 1 percobaan vs 2 percobaan" },
            { id: "tab4", num: 4, title: "Peluang Kejadian Bersyarat", sub: "Penyempitan 3D S → B dan P(A | B)" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              className={`tab-btn${activeTab === t.id ? " active" : ""}`}
              onClick={() => setActiveTab(t.id)}
            >
              <span className="tab-num">{t.num}</span>
              <span>
                <span className="tab-title">{t.title}</span>
                <span className="tab-sub">{t.sub}</span>
              </span>
            </button>
          ))}
        </nav>

        {/* TAB 1 */}
        {activeTab === "tab1" && (
          <section className="tab-panel">
            <div className="workspace-grid">
              <div className="card">
                <div className="card-header">
                  <h2 className="card-title">Panggung Simulasi 3D (16:9) &amp; Ruang Sampel S</h2>
                  <div className="btn-row">
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => runT1Sim(1)}>
                      Lempar / Ambil 3D (1×)
                    </button>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => runT1Sim(50)}>
                      Simulasi 50×
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setT1LastHit(null);
                        setT1SimStats({ trials: 0, hits: 0 });
                      }}
                    >
                      Reset
                    </button>
                  </div>
                </div>
                <div className="card-body">
                  <Stage3D16x9 hudLabel="Ruang 3D (16:9) • Seret untuk memutar sudut pandang">
                    {t1Exp === "die1" && (() => {
                      const val = t1LastHit ? parseInt(t1LastHit, 10) : 2;
                      const hitA = t1SelectedSet.has(String(val));
                      return (
                        <div style={{ display: "flex", alignItems: "center", gap: 26, flexWrap: "wrap", justifyContent: "center", transformStyle: "preserve-3d" }}>
                          <DieCube3D value={val} spinCount={t1Spin} accentClass={hitA ? "accent-a" : ""} />
                          <div style={{ background: "rgba(15,23,42,0.78)", border: "1px solid rgba(148,163,184,0.3)", borderRadius: 14, padding: "12px 16px", color: "#f8fafc" }}>
                            <div style={{ fontSize: "0.74rem", color: "#94a3b8", fontWeight: 700 }}>HASIL DADU 3D AKTIF</div>
                            <div style={{ fontSize: "1.4rem", fontWeight: 900 }}>Mata Dadu {val}</div>
                            <div style={{ fontSize: "0.84rem", fontWeight: 700, color: hitA ? "#34d399" : "#cbd5e1" }}>
                              {hitA ? "Memenuhi Kejadian A (∈ A)" : "Di luar Kejadian A (∈ A')"}
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                    {t1Exp === "die2" && (() => {
                      const [d1, d2] = t1LastHit ? t1LastHit.split(",").map(Number) : [3, 5];
                      return (
                        <div style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap", justifyContent: "center", transformStyle: "preserve-3d" }}>
                          <div style={{ display: "flex", gap: 12, transformStyle: "preserve-3d" }}>
                            <DieCube3D value={d1} spinCount={t1Spin} accentClass="accent-a" small />
                            <DieCube3D value={d2} spinCount={t1Spin} accentClass="accent-b" small />
                          </div>
                          <div className="iso-board-3d">
                            {TWO_DICE.map((cell) => (
                              <div
                                key={cell.id}
                                className={`iso-cell${t1SelectedSet.has(cell.id) ? " in-a" : ""}${t1LastHit === cell.id ? " rolled-hit" : ""}`}
                                onClick={() => toggleT1Custom(cell.id)}
                              >
                                {cell.id}
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })()}
                    {t1Exp === "balls8" && (
                      <div className="sphere-rack-3d">
                        {T1_EXPERIMENTS.balls8.items.map((it) => {
                          const inA = t1SelectedSet.has(it.id);
                          return (
                            <button
                              key={it.id}
                              type="button"
                              className={`sphere-3d${inA ? " in-a" : ""}${t1LastHit === it.id ? " rolled-hit" : ""}`}
                              onClick={() => toggleT1Custom(it.id)}
                            >
                              <span className="sphere-num">{it.val}</span>
                              <span className="sphere-sub">{inA ? "∈ A" : "∈ A'"}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </Stage3D16x9>

                  <div className="visual-stage">
                    <div className="legend-bar">
                      <span className="legend-item"><span className="swatch sw-a" /> Anggota Kejadian A</span>
                      <span className="legend-item"><span className="swatch sw-none" /> Komplemen A' (Bukan A)</span>
                      {t1Cond === "custom" && (
                        <span className="legend-item" style={{ color: "var(--primary)" }}>
                          Klik titik sampel di bawah untuk memilih anggota A!
                        </span>
                      )}
                    </div>
                    {t1Exp === "die1" && (
                      <div className="sample-row">
                        {t1Config.items.map((it) => (
                          <button
                            key={it.id}
                            type="button"
                            className={`die-card${t1SelectedSet.has(it.id) ? " in-a" : ""}${t1LastHit === it.id ? " rolled-hit" : ""}`}
                            onClick={() => toggleT1Custom(it.id)}
                          >
                            <DiePips value={it.val} small />
                            <span className="die-label">Dadu {it.val}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {t1Exp === "balls8" && (
                      <div className="sample-row">
                        {t1Config.items.map((it) => {
                          const inA = t1SelectedSet.has(it.id);
                          return (
                            <button
                              key={it.id}
                              type="button"
                              className={`sphere-3d${inA ? " in-a" : ""}${t1LastHit === it.id ? " rolled-hit" : ""}`}
                              style={{ width: 52, height: 52 }}
                              onClick={() => toggleT1Custom(it.id)}
                            >
                              <span className="sphere-num">{it.val}</span>
                              <span className="sphere-sub">{inA ? "∈ A" : "∈ A'"}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                    {t1Exp === "die2" && (
                      <div className="matrix-scroll">
                        <table className="dice-matrix">
                          <thead>
                            <tr>
                              <th>D1 × D2</th>
                              {[1, 2, 3, 4, 5, 6].map((c) => <th key={c}>D2={c}</th>)}
                            </tr>
                          </thead>
                          <tbody>
                            {[1, 2, 3, 4, 5, 6].map((d1) => (
                              <tr key={d1}>
                                <th>D1={d1}</th>
                                {[1, 2, 3, 4, 5, 6].map((d2) => {
                                  const id = `${d1},${d2}`;
                                  return (
                                    <td
                                      key={id}
                                      className={`${t1SelectedSet.has(id) ? "in-a" : ""}${t1LastHit === id ? " rolled-hit" : ""}`}
                                      onClick={() => toggleT1Custom(id)}
                                    >
                                      ({d1},{d2})<span className="matrix-sum">Σ={d1 + d2}</span>
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {t1SimStats.trials > 0 && (
                      <div className="sim-log">
                        <div className="math-line" style={{ margin: 0, fontSize: "0.85rem" }}>
                          <strong>Uji Frekuensi Empiris:</strong> Dari <strong>{t1SimStats.trials}</strong> percobaan, A muncul{" "}
                          <strong>{t1SimStats.hits}</strong> kali (frekuensi relatif ={" "}
                          <Frac num={t1SimStats.hits} den={t1SimStats.trials} /> ={" "}
                          <strong>{formatPercent(t1SimStats.hits, t1SimStats.trials)}</strong>), peluang teoretis{" "}
                          <strong>{formatPercent(t1SelectedSet.size, t1Config.items.length)}</strong>.
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="set-box">
                    <strong>S</strong> ({t1Config.items.length} titik) = {"{"}
                    {t1Config.items.map((x) => x.label).join(", ")}
                    {"}"}
                    <br />
                    <strong style={{ color: "var(--event-a)" }}>A</strong> ({t1SelectedSet.size} titik) = {"{"}
                    {t1SelectedSet.size
                      ? t1Config.items.filter((x) => t1SelectedSet.has(x.id)).map((x) => x.label).join(", ")
                      : "∅ (himpunan kosong)"}
                    {"}"}
                  </div>
                </div>
              </div>

              <div className="right-stack">
                <div className="card">
                  <div className="card-header"><h2 className="card-title">Panel Kontrol Percobaan</h2></div>
                  <div className="card-body">
                    <div className="control-group">
                      <label className="field-label" htmlFor="t1-exp-select">Pilih Percobaan</label>
                      <select
                        id="t1-exp-select"
                        value={t1Exp}
                        onChange={(e) => {
                          const nextExp = e.target.value;
                          setT1Exp(nextExp);
                          setT1Cond(T1_EXPERIMENTS[nextExp].conditions[0].id);
                          setT1LastHit(null);
                          setT1SimStats({ trials: 0, hits: 0 });
                        }}
                      >
                        <option value="die1">Lempar 1 Dadu 3D (n(S) = 6)</option>
                        <option value="die2">Lempar 2 Dadu 3D (n(S) = 36)</option>
                        <option value="balls8">Bola 3D Bernomor 1–8 (n(S) = 8)</option>
                      </select>
                    </div>
                    <div className="control-group">
                      <label className="field-label" htmlFor="t1-cond-select">Syarat Kejadian A</label>
                      <select
                        id="t1-cond-select"
                        value={t1Cond}
                        onChange={(e) => {
                          if (e.target.value === "custom" && t1Cond !== "custom") {
                            setT1CustomIds(new Set(t1SelectedSet));
                          }
                          setT1Cond(e.target.value);
                          setT1SimStats({ trials: 0, hits: 0 });
                        }}
                      >
                        {t1Config.conditions.map((c) => (
                          <option key={c.id} value={c.id}>{c.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="card">
                  <div className="card-header"><h2 className="card-title">Analisis Rumus Langkah demi Langkah</h2></div>
                  <div className="card-body">
                    {(() => {
                      const nS = t1Config.items.length;
                      const nA = t1SelectedSet.size;
                      const nAc = nS - nA;
                      return (
                        <>
                          <div className="stat-grid">
                            <div className="stat-box"><div className="stat-label">Titik Sampel n(S)</div><div className="stat-val">{nS}</div></div>
                            <div className="stat-box" style={{ borderColor: "var(--event-a-border)" }}><div className="stat-label" style={{ color: "var(--event-a)" }}>Kejadian n(A)</div><div className="stat-val">{nA}</div></div>
                            <div className="stat-box"><div className="stat-label">Komplemen n(A')</div><div className="stat-val">{nAc}</div></div>
                          </div>
                          <div className="formula-card">
                            <div className="formula-title"><span>1. Peluang Kejadian A</span><span style={{ color: "var(--event-a)" }}>0 ≤ P(A) ≤ 1</span></div>
                            <div className="math-line">
                              P(A) = <Frac num="n(A)" den="n(S)" /> = <Frac num={nA} den={nS} /> = <SimplifiedFrac num={nA} den={nS} />
                            </div>
                            <ProbSummary num={nA} den={nS} pillClass="green" />
                          </div>
                          <div className="formula-card">
                            <div className="formula-title"><span>2. Peluang Komplemen A'</span><span>Bukan A</span></div>
                            <div className="math-line">
                              P(A') = 1 − P(A) = 1 − <SimplifiedFrac num={nA} den={nS} /> = <Frac num={nAc} den={nS} /> = <SimplifiedFrac num={nAc} den={nS} />
                            </div>
                            <ProbSummary num={nAc} den={nS} />
                          </div>
                          <div className={`callout ${nA === 0 ? "warn" : nA === nS ? "success" : "info"}`}>
                            <div className="math-line" style={{ margin: 0 }}>
                              <strong>Sifat Komplemen:</strong> P(A) + P(A') = <SimplifiedFrac num={nA} den={nS} /> + <SimplifiedFrac num={nAc} den={nS} /> = <strong>1</strong>
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* TAB 2 */}
        {activeTab === "tab2" && (
          <section className="tab-panel">
            <div className="workspace-grid">
              <div className="card">
                <div className="card-header">
                  <h2 className="card-title">Diagram Venn 3D (16:9) &amp; Ruang Sampel</h2>
                  <div className="segmented">
                    {[
                      { id: "all", label: "Semua (A ∪ B)" },
                      { id: "a", label: "Hanya A" },
                      { id: "b", label: "Hanya B" },
                      { id: "both", label: "Irisan (A ∩ B)" },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        className={`seg-btn${t2Focus === f.id ? " active" : ""}`}
                        onClick={() => setT2Focus(f.id)}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="card-body">
                  <Venn3D16x9
                    uid="tab2"
                    onlyA={t2Sets.a.size - t2Sets.both.size}
                    both={t2Sets.both.size}
                    onlyB={t2Sets.b.size - t2Sets.both.size}
                    outside={t2Config.items.length - t2Sets.union.size}
                    isDisjoint={t2Sets.both.size === 0}
                  />
                  <div className="visual-stage">
                    <div className="legend-bar">
                      <span className="legend-item"><span className="swatch sw-a" /> Hanya A</span>
                      <span className="legend-item"><span className="swatch sw-b" /> Hanya B</span>
                      <span className="legend-item"><span className="swatch sw-both" /> Irisan (A ∩ B)</span>
                      <span className="legend-item"><span className="swatch sw-none" /> Luar A ∪ B</span>
                    </div>
                    {t2Exp === "die2" ? (
                      <div className="matrix-scroll">
                        <table className="dice-matrix">
                          <thead>
                            <tr><th>D1 × D2</th>{[1, 2, 3, 4, 5, 6].map((c) => <th key={c}>D2={c}</th>)}</tr>
                          </thead>
                          <tbody>
                            {[1, 2, 3, 4, 5, 6].map((d1) => (
                              <tr key={d1}>
                                <th>D1={d1}</th>
                                {[1, 2, 3, 4, 5, 6].map((d2) => {
                                  const id = `${d1},${d2}`;
                                  return (
                                    <td key={id} className={t2CellClass(id)}>
                                      ({d1},{d2})<span className="matrix-sum">Σ={d1 + d2}</span>
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="sample-row">
                        {t2Config.items.map((it) => {
                          const tag = t2Sets.both.has(it.id) ? "A∩B" : t2Sets.a.has(it.id) ? "A" : t2Sets.b.has(it.id) ? "B" : "—";
                          return (
                            <div key={it.id} className={`sphere-3d ${t2CellClass(it.id)}`} style={{ width: 52, height: 52 }}>
                              <span className="sphere-num">{it.val}</span>
                              <span className="sphere-sub">{tag}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="right-stack">
                <div className="card">
                  <div className="card-header"><h2 className="card-title">Pengaturan Kejadian A dan B</h2></div>
                  <div className="card-body">
                    <div className="control-group">
                      <label className="field-label" htmlFor="t2-exp">Skenario Percobaan</label>
                      <select
                        id="t2-exp"
                        value={t2Exp}
                        onChange={(e) => {
                          const next = e.target.value;
                          setT2Exp(next);
                          setT2CondA(T2_EXPERIMENTS[next].condsA[0].id);
                          setT2CondB(T2_EXPERIMENTS[next].condsB[0].id);
                        }}
                      >
                        <option value="die2">Lempar 2 Dadu 3D (n(S) = 36)</option>
                        <option value="balls12">Kantong 12 Bola 3D Bernomor 1–12 (n(S) = 12)</option>
                      </select>
                    </div>
                    <div className="control-group">
                      <label className="field-label" htmlFor="t2-a">Kejadian A (Hijau)</label>
                      <select id="t2-a" value={t2CondA} onChange={(e) => setT2CondA(e.target.value)}>
                        {t2Config.condsA.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                      </select>
                    </div>
                    <div className="control-group">
                      <label className="field-label" htmlFor="t2-b">Kejadian B (Oranye)</label>
                      <select id="t2-b" value={t2CondB} onChange={(e) => setT2CondB(e.target.value)}>
                        {t2Config.condsB.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="card">
                  <div className="card-header"><h2 className="card-title">Perhitungan Gabungan &amp; Irisan</h2></div>
                  <div className="card-body">
                    {(() => {
                      const nS = t2Config.items.length;
                      const nA = t2Sets.a.size;
                      const nB = t2Sets.b.size;
                      const nBoth = t2Sets.both.size;
                      const nUnion = t2Sets.union.size;
                      return (
                        <>
                          <div className="stat-grid">
                            <div className="stat-box" style={{ borderColor: "var(--event-a-border)" }}><div className="stat-label" style={{ color: "var(--event-a)" }}>n(A) &amp; P(A)</div><div className="stat-val">{nA} <SimplifiedFrac num={nA} den={nS} /></div></div>
                            <div className="stat-box" style={{ borderColor: "var(--event-b-border)" }}><div className="stat-label" style={{ color: "var(--event-b)" }}>n(B) &amp; P(B)</div><div className="stat-val">{nB} <SimplifiedFrac num={nB} den={nS} /></div></div>
                            <div className="stat-box" style={{ borderColor: "var(--event-both-border)" }}><div className="stat-label" style={{ color: "var(--event-both)" }}>n(A ∩ B)</div><div className="stat-val">{nBoth} <SimplifiedFrac num={nBoth} den={nS} /></div></div>
                          </div>
                          <div className="formula-card">
                            <div className="formula-title"><span>Rumus Peluang Gabungan A ∪ B</span><span>n(S) = {nS}</span></div>
                            <div className="math-line">n(A ∪ B) = {nA} + {nB} − {nBoth} = <strong>{nUnion}</strong></div>
                            <div className="math-line">
                              P(A ∪ B) = <Frac num={nA} den={nS} /> + <Frac num={nB} den={nS} /> − <Frac num={nBoth} den={nS} /> ={" "}
                              <Frac num={nUnion} den={nS} /> = <SimplifiedFrac num={nUnion} den={nS} />
                            </div>
                            <ProbSummary num={nUnion} den={nS} pillClass="purple" />
                          </div>
                          {nBoth === 0 ? (
                            <div className="callout success"><strong>Saling Lepas:</strong> A ∩ B = ∅, sehingga P(A ∩ B) = 0 dan P(A ∪ B) = P(A) + P(B).</div>
                          ) : (
                            <div className="callout info">
                              <div className="math-line" style={{ margin: 0 }}>
                                <strong>Tidak Saling Lepas:</strong> Irisan A ∩ B berjumlah <strong>{nBoth}</strong>, sehingga dikurangi P(A ∩ B) = <SimplifiedFrac num={nBoth} den={nS} />.
                              </div>
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* TAB 3 */}
        {activeTab === "tab3" && (
          <section className="tab-panel tab3-scroll">
            <div className="card" style={{ marginBottom: 14 }}>
              <div className="card-body" style={{ padding: "10px 16px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                <strong style={{ fontSize: "0.94rem" }}>Pilih Sub-Simulasi Konsep 3D:</strong>
                <div className="segmented">
                  <button type="button" className={`seg-btn${t3SubMode === "disjoint" ? " active" : ""}`} onClick={() => setT3SubMode("disjoint")}>
                    A. Kejadian Saling Lepas (1 Percobaan)
                  </button>
                  <button type="button" className={`seg-btn${t3SubMode === "indep" ? " active" : ""}`} onClick={() => setT3SubMode("indep")}>
                    B. Kejadian Saling Bebas (2 Percobaan)
                  </button>
                </div>
              </div>
            </div>

            {t3SubMode === "disjoint" ? (
              <div className="workspace-grid">
                <div className="card">
                  <div className="card-header">
                    <h2 className="card-title">Panggung 3D (16:9): Saling Lepas (1 Lemparan Dadu)</h2>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        setT3DRoll(Math.floor(Math.random() * 6) + 1);
                        setT3DSpin((s) => s + 1);
                      }}
                    >
                      Lempar Dadu 3D
                    </button>
                  </div>
                  <div className="card-body">
                    <Stage3D16x9 hudLabel="1 Ruang Sampel 3D (16:9) • Seret untuk memutar">
                      {(() => {
                        const val = t3DRoll || 1;
                        const a = T3_DIE_RULES[t3DA](val);
                        const b = T3_DIE_RULES[t3DB](val);
                        const accent = a && b ? "" : a ? "accent-a" : b ? "accent-b" : "";
                        return (
                          <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap", justifyContent: "center", transformStyle: "preserve-3d" }}>
                            <DieCube3D value={val} spinCount={t3DSpin} accentClass={accent} />
                            <div style={{ background: "rgba(15,23,42,0.78)", border: "1px solid rgba(148,163,184,0.3)", borderRadius: 14, padding: "12px 16px", color: "#f8fafc" }}>
                              <div style={{ fontSize: "0.74rem", color: "#94a3b8", fontWeight: 700 }}>DADU 3D TUNGGAL</div>
                              <div style={{ fontSize: "1.35rem", fontWeight: 900 }}>Mata Dadu {val}</div>
                              <div style={{ fontSize: "0.83rem", color: "#cbd5e1" }}>
                                {a && b ? "Masuk A dan B sekaligus" : a ? "Masuk Kejadian A saja" : b ? "Masuk Kejadian B saja" : "Di luar A dan B"}
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </Stage3D16x9>

                    <Venn3D16x9
                      uid="tab3d"
                      onlyA={t3DisjointCounts.nA - t3DisjointCounts.nBoth}
                      both={t3DisjointCounts.nBoth}
                      onlyB={t3DisjointCounts.nB - t3DisjointCounts.nBoth}
                      outside={6 - t3DisjointCounts.nUnion}
                      isDisjoint={t3DisjointCounts.nBoth === 0}
                    />

                    <div className="visual-stage">
                      <div className="sample-row">
                        {t3DisjointCounts.rows.map(({ n, a, b }) => (
                          <div
                            key={n}
                            className={`die-card${a && b ? " in-both" : a ? " in-a" : b ? " in-b" : ""}${t3DRoll === n ? " rolled-hit" : ""}`}
                          >
                            <DiePips value={n} small />
                            <span className="die-label">Dadu {n}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="right-stack">
                  <div className="card">
                    <div className="card-header"><h2 className="card-title">Kontrol Kejadian (1 Percobaan)</h2></div>
                    <div className="card-body">
                      <div className="control-group">
                        <label className="field-label" htmlFor="t3-da">Kejadian A</label>
                        <select id="t3-da" value={t3DA} onChange={(e) => setT3DA(e.target.value)}>
                          <option value="lt3">Mata dadu &lt; 3 {"{1, 2}"}</option>
                          <option value="even">Mata dadu genap {"{2, 4, 6}"}</option>
                          <option value="odd">Mata dadu ganjil {"{1, 3, 5}"}</option>
                          <option value="prime">Mata dadu prima {"{2, 3, 5}"}</option>
                        </select>
                      </div>
                      <div className="control-group">
                        <label className="field-label" htmlFor="t3-db">Kejadian B</label>
                        <select id="t3-db" value={t3DB} onChange={(e) => setT3DB(e.target.value)}>
                          <option value="eq6">Mata dadu = 6 {"{6}"}</option>
                          <option value="gt4">Mata dadu &gt; 4 {"{5, 6}"}</option>
                          <option value="even">Mata dadu genap {"{2, 4, 6}"}</option>
                          <option value="div3">Kelipatan 3 {"{3, 6}"}</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-header"><h2 className="card-title">Analisis Saling Lepas</h2></div>
                    <div className="card-body">
                      <div className="formula-card">
                        <div className="formula-title"><span>Perhitungan Peluang Gabungan</span><span>n(S) = 6</span></div>
                        <div className="math-line">
                          P(A) = <Frac num={t3DisjointCounts.nA} den={6} />, P(B) = <Frac num={t3DisjointCounts.nB} den={6} />, P(A ∩ B) = <Frac num={t3DisjointCounts.nBoth} den={6} />
                        </div>
                        <div className="math-line">
                          P(A ∪ B) = <Frac num={t3DisjointCounts.nUnion} den={6} /> = <SimplifiedFrac num={t3DisjointCounts.nUnion} den={6} />
                        </div>
                        <ProbSummary num={t3DisjointCounts.nUnion} den={6} pillClass={t3DisjointCounts.nBoth === 0 ? "green" : "purple"} />
                      </div>
                      {t3DisjointCounts.nBoth === 0 ? (
                        <div className="callout success"><strong>Saling Lepas (A ∩ B = ∅):</strong> P(A ∩ B) = 0 sehingga P(A ∪ B) = P(A) + P(B).</div>
                      ) : (
                        <div className="callout warn"><strong>Belum Saling Lepas!</strong> Ada {t3DisjointCounts.nBoth} mata dadu yang berada di A dan B sekaligus.</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="workspace-grid">
                <div className="card">
                  <div className="card-header">
                    <h2 className="card-title">Panggung 3D (16:9): Saling Bebas (2 Percobaan)</h2>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        const r1 = t3IConfig.items1[Math.floor(Math.random() * t3IConfig.items1.length)].id;
                        const r2 = t3IConfig.items2[Math.floor(Math.random() * t3IConfig.items2.length)].id;
                        setT3ILast({ r1, r2 });
                        setT3ISpin((s) => s + 1);
                      }}
                    >
                      Simulasi 2 Tahap 3D
                    </button>
                  </div>
                  <div className="card-body">
                    <Stage3D16x9 hudLabel="2 Percobaan 3D Independen (16:9) • Seret untuk memutar">
                      {t3IScenario === "coin_die" ? (
                        <div style={{ display: "flex", alignItems: "center", gap: 32, flexWrap: "wrap", justifyContent: "center", transformStyle: "preserve-3d" }}>
                          <Coin3D side={t3ILast.r1 || "Angka"} spinCount={t3ISpin} />
                          <div style={{ color: "#94a3b8", fontSize: "1.4rem", fontWeight: 900 }}>×</div>
                          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, transformStyle: "preserve-3d" }}>
                            <DieCube3D value={t3ILast.r2 ? parseInt(t3ILast.r2, 10) : 4} spinCount={t3ISpin} accentClass="accent-b" />
                            <span style={{ color: "#fde68a", fontSize: "0.78rem", fontWeight: 800 }}>
                              Tahap 2: Dadu {t3ILast.r2 || 4}
                            </span>
                          </div>
                        </div>
                      ) : (() => {
                        const ob1 = t3IConfig.items1.find((x) => x.id === (t3ILast.r1 || "M1"));
                        const ob2 = t3IConfig.items2.find((x) => x.id === (t3ILast.r2 || "B1"));
                        return (
                          <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap", justifyContent: "center" }}>
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                              <div className={`sphere-3d ${ob1.color === "Merah" ? "red" : "blue"} rolled-hit`} style={{ width: 66, height: 66 }}>
                                <span className="sphere-num">{ob1.label}</span>
                                <span className="sphere-sub">{ob1.color}</span>
                              </div>
                              <span style={{ color: "#a7f3d0", fontSize: "0.78rem", fontWeight: 800 }}>Ambil 1 (Dikembalikan)</span>
                            </div>
                            <div style={{ color: "#38bdf8", fontSize: "1.3rem", fontWeight: 900 }}>⇄</div>
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                              <div className={`sphere-3d ${ob2.color === "Merah" ? "red" : "blue"} rolled-hit`} style={{ width: 66, height: 66 }}>
                                <span className="sphere-num">{ob2.label}</span>
                                <span className="sphere-sub">{ob2.color}</span>
                              </div>
                              <span style={{ color: "#fde68a", fontSize: "0.78rem", fontWeight: 800 }}>Ambil 2 (Kantong Utuh)</span>
                            </div>
                          </div>
                        );
                      })()}
                    </Stage3D16x9>

                    <div className="visual-stage">
                      <div className="matrix-scroll">
                        <table className="indep-grid">
                          <thead>
                            <tr>
                              <th>Tahap 1 × Tahap 2</th>
                              {t3IConfig.items2.map((it2) => (
                                <th key={it2.id} className={t3ICounts.fn2(it2) ? "hl-b" : ""}>{it2.label}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {t3IConfig.items1.map((it1) => {
                              const hitA = t3ICounts.fn1(it1);
                              return (
                                <tr key={it1.id}>
                                  <th className={hitA ? "hl-a" : ""}>{it1.label}</th>
                                  {t3IConfig.items2.map((it2) => {
                                    const hitB = t3ICounts.fn2(it2);
                                    const cls = hitA && hitB ? "in-both" : hitA ? "in-a" : hitB ? "in-b" : "";
                                    return <td key={it2.id} className={cls}>{hitA && hitB ? "A∩B" : "•"}</td>;
                                  })}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="right-stack">
                  <div className="card">
                    <div className="card-header"><h2 className="card-title">Kontrol 2 Percobaan Independen</h2></div>
                    <div className="card-body">
                      <div className="control-group">
                        <label className="field-label" htmlFor="t3-iscen">Pilih Skenario</label>
                        <select
                          id="t3-iscen"
                          value={t3IScenario}
                          onChange={(e) => {
                            const next = e.target.value;
                            setT3IScenario(next);
                            setT3IA(T3_INDEP_SCENARIOS[next].conds1[0].id);
                            setT3IB(T3_INDEP_SCENARIOS[next].conds2[0].id);
                            setT3ILast({ r1: null, r2: null });
                          }}
                        >
                          <option value="coin_die">Lempar Koin 3D &amp; Lempar Dadu 3D (2 × 6 = 12)</option>
                          <option value="bag_replace">Ambil Bola 3D 2× dengan Pengembalian (4 Merah, 2 Biru)</option>
                        </select>
                      </div>
                      <div className="control-group">
                        <label className="field-label" htmlFor="t3-ia">Kejadian A (Tahap 1)</label>
                        <select id="t3-ia" value={t3IA} onChange={(e) => setT3IA(e.target.value)}>
                          {t3IConfig.conds1.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                        </select>
                      </div>
                      <div className="control-group">
                        <label className="field-label" htmlFor="t3-ib">Kejadian B (Tahap 2)</label>
                        <select id="t3-ib" value={t3IB} onChange={(e) => setT3IB(e.target.value)}>
                          {t3IConfig.conds2.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-header"><h2 className="card-title">Analisis Saling Bebas</h2></div>
                    <div className="card-body">
                      <div className="formula-card">
                        <div className="formula-title"><span>Perkalian Peluang Saling Bebas</span><span>n(S) = {t3ICounts.total}</span></div>
                        <div className="math-line">
                          P(A) = <Frac num={t3ICounts.countA} den={t3ICounts.n1} />, P(B) = <Frac num={t3ICounts.countB} den={t3ICounts.n2} />
                        </div>
                        <div className="math-line">
                          P(A ∩ B) = P(A) × P(B) = <SimplifiedFrac num={t3ICounts.countA} den={t3ICounts.n1} /> × <SimplifiedFrac num={t3ICounts.countB} den={t3ICounts.n2} /> ={" "}
                          <Frac num={t3ICounts.both} den={t3ICounts.total} /> = <SimplifiedFrac num={t3ICounts.both} den={t3ICounts.total} />
                        </div>
                        <ProbSummary num={t3ICounts.both} den={t3ICounts.total} pillClass="purple" />
                      </div>
                      <div className="callout info">
                        <strong>Mengapa Saling Bebas?</strong> Hasil percobaan 1 tidak mengubah peluang percobaan 2, sehingga P(A ∩ B) = P(A) × P(B).
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* TAB 4 */}
        {activeTab === "tab4" && (
          <section className="tab-panel">
            <div className="workspace-grid">
              <div className="card">
                <div className="card-header"><h2 className="card-title">Visualisasi 3D (16:9): Penyempitan S → B</h2></div>
                <div className="card-body">
                  <Stage3D16x9 hudLabel="Perbandingan 3D S → B (16:9) • Seret untuk memutar" defaultRx={-3}>
                    {t4Scenario === "balls_cb" ? (
                      <div style={{ display: "flex", alignItems: "center", gap: 14, width: "96%", justifyContent: "center", flexWrap: "wrap" }}>
                        <div style={{ flex: "1 1 200px", background: "rgba(15,23,42,0.78)", border: "1px solid rgba(148,163,184,0.35)", borderRadius: 14, padding: 10, textAlign: "center" }}>
                          <div style={{ fontSize: "0.74rem", fontWeight: 800, color: "#93c5fd", marginBottom: 8 }}>AWAL S • n(S) = {t4Stats.nS}</div>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center" }}>
                            {t4Config.items.map((it) => {
                              const a = t4Stats.fnA(it);
                              const b = t4Stats.fnB(it);
                              const col = it.color === "Merah" ? "red" : "blue";
                              const cls = a && b ? "in-both" : b ? "in-b" : a ? "in-a" : "";
                              return (
                                <div key={it.id} className={`sphere-3d ${col} ${cls}`} style={{ width: 40, height: 40 }}>
                                  <span className="sphere-num" style={{ fontSize: "0.85rem" }}>{it.val}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                        <div style={{ color: "#fbbf24", fontSize: "1.35rem", fontWeight: 900 }}>➔</div>
                        <div style={{ flex: "1 1 200px", background: "rgba(15,23,42,0.78)", border: "1.5px solid rgba(251,191,36,0.6)", borderRadius: 14, padding: 10, textAlign: "center" }}>
                          <div style={{ fontSize: "0.74rem", fontWeight: 800, color: "#fde68a", marginBottom: 8 }}>BERSYARAT B • n(B) = {t4Stats.nB}</div>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center" }}>
                            {t4Config.items.map((it) => {
                              const a = t4Stats.fnA(it);
                              const b = t4Stats.fnB(it);
                              const col = it.color === "Merah" ? "red" : "blue";
                              const cls = !b ? "dimmed" : a ? "in-both" : "in-b";
                              return (
                                <div key={it.id} className={`sphere-3d ${col} ${cls}`} style={{ width: 40, height: 40 }}>
                                  <span className="sphere-num" style={{ fontSize: "0.85rem" }}>{it.val}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: "flex", alignItems: "center", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
                        {[false, true].map((isAfter, idx) => (
                          <React.Fragment key={String(isAfter)}>
                            {idx === 1 && <div style={{ color: "#fbbf24", fontSize: "1.3rem", fontWeight: 900 }}>➔</div>}
                            <div style={{ textAlign: "center" }}>
                              <div style={{ fontSize: "0.72rem", fontWeight: 800, color: isAfter ? "#fde68a" : "#93c5fd", marginBottom: 4 }}>
                                {isAfter ? `BERSYARAT B (${t4Stats.nB})` : `AWAL S (${t4Stats.nS})`}
                              </div>
                              <div className="iso-board-3d" style={{ width: "min(220px, 38vw)" }}>
                                {TWO_DICE.map((cell) => {
                                  const a = t4Stats.fnA(cell);
                                  const b = t4Stats.fnB(cell);
                                  const cls = isAfter
                                    ? !b ? "dimmed" : a ? "in-both" : "in-b"
                                    : a && b ? "in-both" : b ? "in-b" : a ? "in-a" : "";
                                  return <div key={cell.id} className={`iso-cell ${cls}`}>{cell.id}</div>;
                                })}
                              </div>
                            </div>
                          </React.Fragment>
                        ))}
                      </div>
                    )}
                  </Stage3D16x9>

                  <div className="visual-stage">
                    <div className="dual-visual">
                      {[false, true].map((isAfter) => (
                        <div key={String(isAfter)} className="subpanel">
                          <div className="subpanel-title">
                            <span>{isAfter ? "2. Setelah Syarat B Terjadi" : "1. Ruang Sampel Awal (S)"}</span>
                            <span className={`res-pill${isAfter ? " amber" : ""}`}>
                              {isAfter ? `n(B) = ${t4Stats.nB}` : `n(S) = ${t4Stats.nS}`}
                            </span>
                          </div>
                          {t4Scenario === "balls_cb" ? (
                            <div className="sample-row" style={{ gap: 8 }}>
                              {t4Config.items.map((it) => {
                                const a = t4Stats.fnA(it);
                                const b = t4Stats.fnB(it);
                                const col = it.color === "Merah" ? "red" : "blue";
                                const cls = isAfter
                                  ? !b ? "dimmed" : a ? "in-both" : "in-b"
                                  : a && b ? "in-both" : b ? "in-b" : a ? "in-a" : "";
                                return (
                                  <div key={it.id} className={`sphere-3d ${col} ${cls}`} style={{ width: 50, height: 50 }}>
                                    <span className="sphere-num">{it.val}</span>
                                    <span className="sphere-sub">{isAfter ? (!b ? "Gugur" : a ? "A∩B" : "∈ B") : it.color}</span>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="matrix-scroll">
                              <table className="dice-matrix" style={{ minWidth: 250 }}>
                                <tbody>
                                  {[1, 2, 3, 4, 5, 6].map((d1) => (
                                    <tr key={d1}>
                                      {[1, 2, 3, 4, 5, 6].map((d2) => {
                                        const item = { d1, d2, sum: d1 + d2 };
                                        const a = t4Stats.fnA(item);
                                        const b = t4Stats.fnB(item);
                                        const cls = isAfter
                                          ? !b ? "dimmed" : a ? "in-both" : "in-b"
                                          : a && b ? "in-both" : b ? "in-b" : a ? "in-a" : "";
                                        return <td key={d2} className={cls} style={{ padding: "4px 2px", fontSize: "0.7rem" }}>{d1},{d2}</td>;
                                      })}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="right-stack">
                <div className="card">
                  <div className="card-header"><h2 className="card-title">Pengaturan Syarat B &amp; Kejadian A</h2></div>
                  <div className="card-body">
                    <div className="control-group">
                      <label className="field-label" htmlFor="t4-scen">Pilih Skenario</label>
                      <select
                        id="t4-scen"
                        value={t4Scenario}
                        onChange={(e) => {
                          const next = e.target.value;
                          setT4Scenario(next);
                          setT4CondB(T4_SCENARIOS[next].condsB[0].id);
                          setT4CondA(T4_SCENARIOS[next].condsA[0].id);
                        }}
                      >
                        <option value="balls_cb">Kantong 8 Bola 3D (1–4 Merah, 5–8 Biru)</option>
                        <option value="die2_cond">Lempar 2 Dadu 3D (n(S) = 36)</option>
                      </select>
                    </div>
                    <div className="control-group">
                      <label className="field-label" htmlFor="t4-b">Syarat B (Diketahui Terjadi)</label>
                      <select id="t4-b" value={t4CondB} onChange={(e) => setT4CondB(e.target.value)}>
                        {t4Config.condsB.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                      </select>
                    </div>
                    <div className="control-group">
                      <label className="field-label" htmlFor="t4-a">Kejadian A (Ditanyakan)</label>
                      <select id="t4-a" value={t4CondA} onChange={(e) => setT4CondA(e.target.value)}>
                        {t4Config.condsA.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="card">
                  <div className="card-header"><h2 className="card-title">Perhitungan Bertahap P(A | B)</h2></div>
                  <div className="card-body">
                    {t4Stats.nB === 0 ? (
                      <div className="callout danger">
                        <strong>Pembagian dengan Nol Dicegah:</strong> Karena syarat B tidak memiliki anggota (n(B) = 0), peluang bersyarat P(A | B) tidak terdefinisi.
                      </div>
                    ) : (
                      <>
                        <div className="stat-grid">
                          <div className="stat-box"><div className="stat-label">Awal n(S)</div><div className="stat-val">{t4Stats.nS}</div></div>
                          <div className="stat-box" style={{ borderColor: "var(--event-b-border)" }}><div className="stat-label" style={{ color: "var(--event-b)" }}>Syarat n(B)</div><div className="stat-val">{t4Stats.nB}</div></div>
                          <div className="stat-box" style={{ borderColor: "var(--event-both-border)" }}><div className="stat-label" style={{ color: "var(--event-both)" }}>Irisan n(A ∩ B)</div><div className="stat-val">{t4Stats.nBoth}</div></div>
                        </div>
                        <div className="formula-card">
                          <div className="formula-title"><span>Langkah 1: Ruang Sampel Awal S</span><span>Penyebut = {t4Stats.nS}</span></div>
                          <div className="math-line">
                            P(B) = <Frac num={t4Stats.nB} den={t4Stats.nS} /> = <SimplifiedFrac num={t4Stats.nB} den={t4Stats.nS} />,
                            &nbsp; P(A ∩ B) = <Frac num={t4Stats.nBoth} den={t4Stats.nS} /> = <SimplifiedFrac num={t4Stats.nBoth} den={t4Stats.nS} />
                          </div>
                        </div>
                        <div className="formula-card">
                          <div className="formula-title"><span>Langkah 2 &amp; 3: Penyempitan S → B</span><span>Penyebut = {t4Stats.nB}</span></div>
                          <div className="math-line">
                            P(A | B) = <Frac num="n(A ∩ B)" den="n(B)" /> = <Frac num={t4Stats.nBoth} den={t4Stats.nB} /> = <SimplifiedFrac num={t4Stats.nBoth} den={t4Stats.nB} />
                          </div>
                          <div className="math-line">
                            Atau: <Frac num="P(A ∩ B)" den="P(B)" /> = <NestedFrac topNum={t4Stats.nBoth} topDen={t4Stats.nS} botNum={t4Stats.nB} botDen={t4Stats.nS} /> = <SimplifiedFrac num={t4Stats.nBoth} den={t4Stats.nB} />
                          </div>
                          <ProbSummary num={t4Stats.nBoth} den={t4Stats.nB} pillClass="purple" />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* PANEL TANTANGAN EKSPLORASI */}
      <section className="challenges-section" id="challenges-section" aria-label="Tantangan Eksplorasi">
        <div className="challenges-header">
          <div>
            <h2 style={{ margin: 0, fontSize: "1.18rem", fontWeight: 800 }}>Tantangan Eksplorasi</h2>
            <p style={{ margin: "2px 0 0", fontSize: "0.87rem", color: "var(--ink-muted)" }}>
              Uji pemahamanmu menggunakan lab 3D di atas, lalu periksa jawabanmu!
            </p>
          </div>
          <span className="res-pill">Terselesaikan: {solvedCount} dari 3</span>
        </div>

        <div className="challenges-grid">
          <article className="challenge-card">
            <div>
              <span className="challenge-badge">Tantangan 1 • Saling Lepas</span>
              <p className="challenge-prompt">
                Pada 1 dadu (<code>S = {"{1,2,3,4,5,6}"}</code>), diketahui <strong style={{ color: "var(--event-a)" }}>A = {"{2, 3, 5}"}</strong>.
                Pilih anggota <strong style={{ color: "var(--event-b)" }}>B</strong> agar A dan B saling lepas dan{" "}
                <code>P(A ∪ B) =</code> <Frac num={5} den={6} />!
              </p>
              <div className="die-toggle-row">
                {[1, 2, 3, 4, 5, 6].map((n) => {
                  const isA = [2, 3, 5].includes(n);
                  const sel = c1SelectedB.has(n);
                  return (
                    <button
                      key={n}
                      type="button"
                      className={`die-toggle${isA ? " is-a" : ""}${sel ? " selected" : ""}`}
                      onClick={() => {
                        const next = new Set(c1SelectedB);
                        if (next.has(n)) next.delete(n);
                        else next.add(n);
                        setC1SelectedB(next);
                      }}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
              <div style={{ fontSize: "0.82rem", color: "var(--ink-muted)" }}>
                B = {"{"}{[...c1SelectedB].sort().join(", ") || " "}{"}"} • n(B) = {c1SelectedB.size}
              </div>
            </div>
            <div>
              <div className="btn-row">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    const primeA = new Set([2, 3, 5]);
                    const overlap = [...c1SelectedB].filter((x) => primeA.has(x));
                    const unionSize = new Set([...primeA, ...c1SelectedB]).size;
                    if (overlap.length > 0) {
                      setC1Feedback({ type: "danger", text: `Anggota {${overlap.join(", ")}} ada di A sekaligus B (tidak saling lepas).` });
                    } else if (unionSize !== 5) {
                      setC1Feedback({ type: "warn", unionSize });
                    } else {
                      setC1Feedback({ type: "success" });
                      setSolved((s) => [true, s[1], s[2]]);
                    }
                  }}
                >
                  Periksa Jawaban
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setActiveTab("tab3");
                    setT3SubMode("disjoint");
                    setT3DA("prime");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  Buka Tab 3
                </button>
              </div>
              {c1Feedback && (
                <div className={`callout ${c1Feedback.type}`}>
                  {c1Feedback.type === "danger" && <span><strong>Belum tepat:</strong> {c1Feedback.text}</span>}
                  {c1Feedback.type === "warn" && (
                    <div className="math-line" style={{ margin: 0, fontSize: "0.85rem" }}>
                      <strong>Hampir!</strong> n(A ∪ B) = {c1Feedback.unionSize}, sehingga P(A ∪ B) = <Frac num={c1Feedback.unionSize} den={6} />. Pilih tepat 2 angka di luar {"{2,3,5}"}.
                    </div>
                  )}
                  {c1Feedback.type === "success" && (
                    <div className="math-line" style={{ margin: 0, fontSize: "0.85rem" }}>
                      <strong>Tepat sekali!</strong> P(A ∪ B) = <Frac num={3} den={6} /> + <Frac num={2} den={6} /> = <Frac num={5} den={6} />.
                    </div>
                  )}
                </div>
              )}
            </div>
          </article>

          <article className="challenge-card">
            <div>
              <span className="challenge-badge">Tantangan 2 • Gabungan &amp; Irisan</span>
              <p className="challenge-prompt">
                Pada <strong>2 dadu</strong>, <strong>A = mata dadu kembar</strong> dan <strong>B = jumlah = 8</strong>. Tentukan nilai <code>P(A ∪ B)</code> dalam pecahan paling sederhana!
              </p>
              <div className="frac-input-wrap">
                <span style={{ fontWeight: 800, fontSize: "0.9rem" }}>P(A ∪ B) =</span>
                <div className="frac-input-stack">
                  <input type="number" min="0" max="36" placeholder="pembilang" value={c2Input.num} onChange={(e) => setC2Input((p) => ({ ...p, num: e.target.value }))} />
                  <div className="frac-bar-input" />
                  <input type="number" min="1" max="36" placeholder="penyebut" value={c2Input.den} onChange={(e) => setC2Input((p) => ({ ...p, den: e.target.value }))} />
                </div>
              </div>
            </div>
            <div>
              <div className="btn-row">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    const num = parseInt(c2Input.num, 10);
                    const den = parseInt(c2Input.den, 10);
                    if (isNaN(num) || isNaN(den) || den <= 0) setC2Feedback({ type: "warn", msg: "Masukkan pembilang dan penyebut valid." });
                    else if (num === 5 && den === 18) {
                      setC2Feedback({ type: "success" });
                      setSolved((s) => [s[0], true, s[2]]);
                    } else if (num * 18 === den * 5) setC2Feedback({ type: "simplify", num, den });
                    else setC2Feedback({ type: "danger" });
                  }}
                >
                  Periksa Jawaban
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setActiveTab("tab2");
                    setT2Exp("die2");
                    setT2CondA("double");
                    setT2CondB("sum_eq8");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  Lihat di Tab 2
                </button>
              </div>
              {c2Feedback && (
                <div className={`callout ${c2Feedback.type === "simplify" ? "warn" : c2Feedback.type}`}>
                  {c2Feedback.type === "warn" && c2Feedback.msg}
                  {c2Feedback.type === "success" && (
                    <div className="math-line" style={{ margin: 0, fontSize: "0.85rem" }}>
                      <strong>Benar!</strong> P(A ∪ B) = <Frac num="6 + 5 − 1" den={36} /> = <Frac num={10} den={36} /> = <Frac num={5} den={18} />.
                    </div>
                  )}
                  {c2Feedback.type === "simplify" && (
                    <div className="math-line" style={{ margin: 0, fontSize: "0.85rem" }}>
                      <strong>Nilainya benar!</strong> Sederhanakan <Frac num={c2Feedback.num} den={c2Feedback.den} /> menjadi <Frac num={5} den={18} />.
                    </div>
                  )}
                  {c2Feedback.type === "danger" && <span><strong>Belum tepat.</strong> Kurangi irisan (4,4) yang terhitung dua kali.</span>}
                </div>
              )}
            </div>
          </article>

          <article className="challenge-card">
            <div>
              <span className="challenge-badge">Tantangan 3 • Peluang Bersyarat</span>
              <p className="challenge-prompt">
                Kantong 8 bola: <code>1–4</code> Merah, <code>5–8</code> Biru. Diketahui terambil bola <strong>Biru</strong> (B), berapakah peluang bola bernomor <strong>prima</strong> <code>P(A | B)</code>?
              </p>
              <div className="frac-input-wrap">
                <span style={{ fontWeight: 800, fontSize: "0.9rem" }}>P(A | B) =</span>
                <div className="frac-input-stack">
                  <input type="number" min="0" max="8" placeholder="pembilang" value={c3Input.num} onChange={(e) => setC3Input((p) => ({ ...p, num: e.target.value }))} />
                  <div className="frac-bar-input" />
                  <input type="number" min="1" max="8" placeholder="penyebut" value={c3Input.den} onChange={(e) => setC3Input((p) => ({ ...p, den: e.target.value }))} />
                </div>
              </div>
            </div>
            <div>
              <div className="btn-row">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    const num = parseInt(c3Input.num, 10);
                    const den = parseInt(c3Input.den, 10);
                    if (isNaN(num) || isNaN(den) || den <= 0) setC3Feedback({ type: "warn", msg: "Masukkan pembilang dan penyebut valid." });
                    else if (num === 1 && den === 2) {
                      setC3Feedback({ type: "success" });
                      setSolved((s) => [s[0], s[1], true]);
                    } else if (num * 2 === den * 1) setC3Feedback({ type: "simplify", num, den });
                    else setC3Feedback({ type: "danger" });
                  }}
                >
                  Periksa Jawaban
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setActiveTab("tab4");
                    setT4Scenario("balls_cb");
                    setT4CondB("blue");
                    setT4CondA("prime");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  Cek di Tab 4
                </button>
              </div>
              {c3Feedback && (
                <div className={`callout ${c3Feedback.type === "simplify" ? "warn" : c3Feedback.type}`}>
                  {c3Feedback.type === "warn" && c3Feedback.msg}
                  {c3Feedback.type === "success" && (
                    <div className="math-line" style={{ margin: 0, fontSize: "0.85rem" }}>
                      <strong>Benar!</strong> Bola Biru {"{5,6,7,8}"} ada 4, prima {"{5,7}"} ada 2 → P(A | B) = <Frac num={2} den={4} /> = <Frac num={1} den={2} />.
                    </div>
                  )}
                  {c3Feedback.type === "simplify" && (
                    <div className="math-line" style={{ margin: 0, fontSize: "0.85rem" }}>
                      <strong>Nilainya tepat!</strong> Sederhanakan <Frac num={c3Feedback.num} den={c3Feedback.den} /> menjadi <Frac num={1} den={2} />.
                    </div>
                  )}
                  {c3Feedback.type === "danger" && <span><strong>Belum tepat.</strong> Persempit ruang sampel ke bola Biru {"{5,6,7,8}"} (n(B)=4).</span>}
                </div>
              )}
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
