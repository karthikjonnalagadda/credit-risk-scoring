// ScoreGauge (Recharts) component
import React from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";
import { Paper, Typography, Box } from "@mui/material";

export default function ScoreGauge({ score }: { score: number | null }) {
  const value = score === null || score === undefined ? 0 : Math.round(score * 100);
  const data = [{ name: "Risk", value }];
  const color = value > 70 ? "#d32f2f" : value > 40 ? "#f57c00" : "#2e7d32";

  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="subtitle2">Risk Score</Typography>
      <Box sx={{ height: 100 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical">
            <XAxis type="number" domain={[0, 100]} hide />
            <YAxis type="category" dataKey="name" hide />
            <Tooltip formatter={(v: number) => `${v}%`} />
            <Bar dataKey="value" radius={[8,8,8,8]}>
              <Cell fill={color} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Box>
      <Typography variant="h6" sx={{ mt: 1 }}>{value}%</Typography>
    </Paper>
  );
}

