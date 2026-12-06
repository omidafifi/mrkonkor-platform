"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts";

export function SubjectPercentChart({
  data,
}: {
  data: Array<{ subjectName: string; percent: number }>;
}) {
  if (!data || data.length === 0) return null;

  return (
    <div className="h-64 w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="subjectName" tick={{ fontSize: 11, fill: "#475569" }} />
          <YAxis domain={[-33, 100]} tick={{ fontSize: 11, fill: "#64748b" }} />
          <Tooltip
            contentStyle={{
              borderRadius: "12px",
              border: "1px solid #e2e8f0",
              fontSize: "12px",
              direction: "rtl",
            }}
          />
          <Bar dataKey="percent" name="درصد" radius={[10, 10, 0, 0]} maxBarSize={48}>
            {data.map((entry, i) => (
              <Cell
                key={i}
                fill={
                  entry.percent >= 70
                    ? "#10b981"
                    : entry.percent >= 40
                    ? "#2b7fff"
                    : "#f43f5e"
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
