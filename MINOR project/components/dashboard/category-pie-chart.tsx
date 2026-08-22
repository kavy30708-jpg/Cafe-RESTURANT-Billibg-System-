"use client";

import React from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Legend, Tooltip } from "recharts";

interface CategoryPieChartProps {
  data: { name: string; value: number }[];
  colors: string[];
}

export default function CategoryPieChart({ data, colors }: CategoryPieChartProps) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value">
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{ background: "#09090b", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "8px" }}
          itemStyle={{ fontSize: "12px" }}
        />
        <Legend verticalAlign="bottom" height={30} iconSize={8} wrapperStyle={{ fontSize: "10px", color: "#a1a1aa" }} />
      </PieChart>
    </ResponsiveContainer>
  );
}
