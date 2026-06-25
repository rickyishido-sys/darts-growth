"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface TrendPoint {
  date: string;
  value: number | null;
}

interface TrendChartProps {
  data: TrendPoint[];
  color: string;
  unit?: string;
  digits?: number;
}

function shortDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

export function TrendChart({ data, color, unit = "", digits = 1 }: TrendChartProps) {
  const points = data
    .filter((d) => d.value !== null)
    .map((d) => ({ date: shortDate(d.date), value: d.value as number }));

  if (points.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center text-sm text-muted">
        この期間のデータがありません
      </div>
    );
  }

  const gradientId = `grad-${color.replace("#", "")}`;

  return (
    <ResponsiveContainer width="100%" height={224}>
      <AreaChart data={points} margin={{ top: 10, right: 6, left: -22, bottom: 0 }}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.5} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="rgba(255,255,255,0.06)"
          vertical={false}
        />
        <XAxis
          dataKey="date"
          tick={{ fill: "#8a94a6", fontSize: 10 }}
          tickLine={false}
          axisLine={false}
          minTickGap={20}
        />
        <YAxis
          tick={{ fill: "#8a94a6", fontSize: 10 }}
          tickLine={false}
          axisLine={false}
          width={42}
          domain={["auto", "auto"]}
        />
        <Tooltip
          cursor={{ stroke: color, strokeOpacity: 0.3 }}
          contentStyle={{
            background: "rgba(17,22,31,0.95)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 14,
            fontSize: 12,
            color: "#e8edf4",
          }}
          labelStyle={{ color: "#8a94a6" }}
          formatter={(v) => [`${Number(v).toFixed(digits)}${unit}`, ""]}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2.5}
          fill={`url(#${gradientId})`}
          dot={{ r: 2.5, fill: color, strokeWidth: 0 }}
          activeDot={{ r: 5, fill: color }}
          isAnimationActive
          animationDuration={900}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
