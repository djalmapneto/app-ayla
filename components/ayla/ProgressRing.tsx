"use client";

interface Props {
  done: number;
  total: number;
  size?: number;
}

export default function ProgressRing({ done, total, size = 96 }: Props) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <div
      className="ring-progress"
      style={
        {
          "--size": `${size}px`,
          "--thickness": "10px",
          "--pct": pct,
        } as React.CSSProperties
      }
    >
      <div className="text-center">
        <div className="text-xl font-bold text-brand-purple leading-none">
          {done}/{total}
        </div>
        <div className="text-[10px] text-slate-500 uppercase tracking-wider">
          hoje
        </div>
      </div>
    </div>
  );
}
