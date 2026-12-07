import React from "react";

export function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function isPrime(n) {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return false;
  }
  return true;
}

export function buildTwoDiceSpace() {
  const items = [];
  for (let d1 = 1; d1 <= 6; d1++) {
    for (let d2 = 1; d2 <= 6; d2++) {
      items.push({
        id: `${d1},${d2}`,
        d1,
        d2,
        sum: d1 + d2,
        label: `(${d1},${d2})`,
      });
    }
  }
  return items;
}

export function simplifyValues(num, den) {
  if (den === 0) return { valid: false, num, den: 0, isInt: false };
  if (num === 0) return { valid: true, num: 0, den: 1, isInt: true };
  const d = gcd(num, den);
  const sn = num / d;
  const sd = den / d;
  return { valid: true, num: sn, den: sd, isInt: sd === 1 };
}

export function formatDecimal(num, den) {
  if (den === 0) return "—";
  const v = num / den;
  if (Number.isInteger(v)) return v.toFixed(2).replace(".", ",");
  return v.toFixed(4).replace(/0+$/, "").replace(/\.$/, "").replace(".", ",");
}

export function formatPercent(num, den) {
  if (den === 0) return "—";
  const pct = (num / den) * 100;
  const str = Number.isInteger(pct)
    ? String(pct)
    : pct.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  return `${str.replace(".", ",")}%`;
}

export function Frac({ num, den, large = false }) {
  if (den === 0) return <strong>Tak terdefinisi</strong>;
  return (
    <span className={`frac${large ? " frac-lg" : ""}`}>
      <span className="num">{num}</span>
      <span className="den">{den}</span>
    </span>
  );
}

export function SimplifiedFrac({ num, den }) {
  const s = simplifyValues(num, den);
  if (!s.valid) return <strong>Tak terdefinisi (÷ 0)</strong>;
  if (s.isInt) return <strong>{s.num}</strong>;
  return <Frac num={s.num} den={s.den} />;
}

export function NestedFrac({ topNum, topDen, botNum, botDen }) {
  return (
    <span className="frac frac-lg">
      <span className="num">
        <Frac num={topNum} den={topDen} />
      </span>
      <span className="den">
        <Frac num={botNum} den={botDen} />
      </span>
    </span>
  );
}

export function ProbSummary({ num, den, pillClass = "" }) {
  if (den === 0) {
    return (
      <div className="callout danger">
        <strong>Pembagian dengan 0:</strong> Penyebut bernilai 0 sehingga peluang tidak terdefinisi.
      </div>
    );
  }
  return (
    <div className="result-badges">
      <span className={`res-pill ${pillClass}`}>
        Pecahan sederhana: <SimplifiedFrac num={num} den={den} />
      </span>
      <span className={`res-pill ${pillClass}`}>
        Desimal: {formatDecimal(num, den)}
      </span>
      <span className={`res-pill ${pillClass}`}>
        Persentase: {formatPercent(num, den)}
      </span>
    </div>
  );
}
