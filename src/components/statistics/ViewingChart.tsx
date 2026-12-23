
"use client";

import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import type { ViewingStat } from "@/lib/statistics/calculateViewingStats";

interface ViewingChartProps {
  data: ViewingStat[];
}

export default function ViewingChart({ data }: ViewingChartProps) {
  if (data.length === 0) {
    return (
      <p className="text-sm text-gray-400">
        Aucune date de visionnage disponible.
      </p>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#444444" />
          <XAxis
            dataKey="year"
            stroke="#AAAAAA"
          />
          <YAxis
            stroke="#AAAAAA"
            allowDecimals={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#222222",
              border: "1px solid #444444",
              borderRadius: "8px",
              color: "#FFFFFF",
            }}
            formatter={(value) => [`${value} visionnages`, "Total"]}
          />
          <Bar
            dataKey="count"
            fill="#3B82F6"
            radius={[5, 5, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
