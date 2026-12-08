import React from 'react';

interface BarItem {
  label: string;
  value: number;
  secondaryValue?: number;
  unit?: string;
}

export function HorizontalBarChart({
  title,
  subtitle,
  items,
  primaryLabel = 'Primary',
  secondaryLabel,
}: {
  title: string;
  subtitle?: string;
  items: BarItem[];
  primaryLabel?: string;
  secondaryLabel?: string;
}) {
  const maxVal = Math.max(1, ...items.map((i) => Math.max(i.value, i.secondaryValue ?? 0)));

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-4 mb-5">
        <div>
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-600">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-blue-700 inline-block" />
            {primaryLabel}
          </span>
          {secondaryLabel && (
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-slate-300 inline-block" />
              {secondaryLabel}
            </span>
          )}
        </div>
      </div>

      <div className="space-y-3.5">
        {items.map((item) => {
          const pct = Math.round((item.value / maxVal) * 100);
          const secPct = item.secondaryValue !== undefined ? Math.round((item.secondaryValue / maxVal) * 100) : 0;
          return (
            <div key={item.label}>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-medium text-slate-700 truncate max-w-[200px]">{item.label}</span>
                <span className="font-mono tabular-nums text-slate-900 font-medium">
                  {item.value.toLocaleString('en-IN')}
                  {item.unit ? ` ${item.unit}` : ''}
                  {item.secondaryValue !== undefined ? ` / ${item.secondaryValue.toLocaleString('en-IN')}` : ''}
                </span>
              </div>
              <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden relative">
                {item.secondaryValue !== undefined && (
                  <div
                    className="absolute inset-y-0 left-0 bg-slate-300 rounded-full"
                    style={{ width: `${secPct}%` }}
                  />
                )}
                <div
                  className="relative h-full bg-blue-700 rounded-full transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function TrendLineChart({
  title,
  subtitle,
  points,
  valuePrefix = '',
  valueSuffix = '',
}: {
  title: string;
  subtitle?: string;
  points: { label: string; value: number }[];
  valuePrefix?: string;
  valueSuffix?: string;
}) {
  const width = 540;
  const height = 180;
  const padX = 28;
  const padY = 20;
  const minVal = Math.min(...points.map((p) => p.value)) * 0.9;
  const maxVal = Math.max(...points.map((p) => p.value), minVal + 1);
  const coords = points.map((p, idx) => {
    const x = padX + (idx / Math.max(1, points.length - 1)) * (width - padX * 2);
    const y = height - padY - ((p.value - minVal) / (maxVal - minVal)) * (height - padY * 2);
    return { x, y, ...p };
  });

  const pathD = coords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  const areaD = `${pathD} L ${coords[coords.length - 1].x.toFixed(1)} ${height - padY} L ${coords[0].x.toFixed(1)} ${height - padY} Z`;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6">
      <div className="flex items-baseline justify-between gap-4 mb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        <span className="text-xs font-mono tabular-nums text-blue-700 font-semibold">
          Latest: {valuePrefix}
          {points[points.length - 1]?.value.toLocaleString('en-IN')}
          {valueSuffix}
        </span>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible" role="img" aria-label={title}>
        <defs>
          <linearGradient id="sstChartFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1d4ed8" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((ratio) => {
          const gy = padY + ratio * (height - padY * 2);
          return (
            <line
              key={ratio}
              x1={padX}
              x2={width - padX}
              y1={gy}
              y2={gy}
              stroke="#e2e8f0"
              strokeDasharray="3 3"
            />
          );
        })}
        <path d={areaD} fill="url(#sstChartFill)" />
        <path d={pathD} fill="none" stroke="#1d4ed8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {coords.map((c) => (
          <g key={c.label}>
            <circle cx={c.x} cy={c.y} r="4" fill="#ffffff" stroke="#1d4ed8" strokeWidth="2.2" />
            <text
              x={c.x}
              y={height - 2}
              textAnchor="middle"
              className="fill-slate-500 text-[11px] font-mono"
            >
              {c.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
