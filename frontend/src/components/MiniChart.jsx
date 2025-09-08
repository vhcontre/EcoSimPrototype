import React, { useMemo } from "react";

export default function MiniChart({ data = [], height = 140, stroke = "#0f766e", fill = "rgba(13, 148, 136, 0.15)", yLabel }) {
  // data: array of numbers OR array of {x, y}
  const { path, minY, maxY, points, w, h, hasData } = useMemo(() => {
    // Normalize input -> [{x, y}] and sanitize non-finite values
    const asPairs = Array.isArray(data)
      ? data.map((v, i) => (typeof v === "object" && v !== null ? { x: v.x ?? i, y: Number(v.y) } : { x: i, y: Number(v) }))
      : [];

    const nums = asPairs.filter((p) => Number.isFinite(p.y));

    const h = height;
    const w = Math.max(250, 20 * Math.max(nums.length, 2));

    if (!nums.length) {
      return { path: "", minY: 0, maxY: 1, points: [], w, h, hasData: false };
    }

    const minY = Math.min(...nums.map((p) => p.y));
    const maxY = Math.max(...nums.map((p) => p.y));
    const spanY = Math.max(1e-6, maxY - minY);

    const denom = Math.max(1, nums.length - 1); // avoid divide-by-zero
    const toXY = (p, i) => [
      (i / denom) * (w - 24) + 12,
      h - 20 - ((p.y - minY) / spanY) * (h - 40),
    ];

    const pts = nums.map(toXY).filter((xy) => Number.isFinite(xy[0]) && Number.isFinite(xy[1]));
    const d = pts.length
      ? pts.map((xy, i) => (i === 0 ? `M ${xy[0]} ${xy[1]}` : `L ${xy[0]} ${xy[1]}`)).join(" ")
      : "";

    return { path: d, minY, maxY, points: pts, w, h, hasData: pts.length > 0 };
  }, [data, height]);

  return (
    <div className="w-full overflow-x-auto">
      <svg width={w} height={h} className="block">
        {/* axes */}
        <line x1="12" y1={h - 20} x2={w - 12} y2={h - 20} stroke="#e5e7eb" />
        <line x1="12" y1="20" x2="12" y2={h - 20} stroke="#e5e7eb" />
        {/* gradient fill */}
        <defs>
          <linearGradient id="fillGrad" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={fill} />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>
        </defs>
        {hasData && (
          <>
            <path d={`${path} L ${w - 12} ${h - 20} L 12 ${h - 20} Z`} fill="url(#fillGrad)" />
            <path d={path} fill="none" stroke={stroke} strokeWidth="2" />
            {points.map((p, i) => (
              <circle key={i} cx={p[0]} cy={p[1]} r="2" fill={stroke} />
            ))}
          </>
        )}
        {/* labels */}
        {yLabel && (
          <text x="16" y="16" fill="#6b7280" fontSize="12">
            {yLabel} {hasData ? `(min ${minY}, max ${maxY})` : "(no data)"}
          </text>
        )}
      </svg>
    </div>
  );
}