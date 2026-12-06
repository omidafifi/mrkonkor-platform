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
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E3DC" />
          <XAxis dataKey="subjectName" tick={{ fontSize: 11, fill: "#525B6B" }} />
          <YAxis domain={[-33, 100]} tick={{ fontSize: 11, fill: "#525B6B" }} />
          <Tooltip
            contentStyle={{
              borderRadius: "10px",
              border: "1px solid #E5E3DC",
              fontSize: "12px",
              direction: "rtl",
            }}
          />
          <Bar dataKey="percent" name="درصد" radius={[6, 6, 0, 0]} maxBarSize={44}>
            {data.map((entry, i) => (
              <Cell
                key={i}
                fill={
                  entry.percent >= 70
                    ? "#0F5C52"
                    : entry.percent >= 40
                    ? "#429385"
                    : "#C85A2B"
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
