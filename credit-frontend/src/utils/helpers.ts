// Helper utilities
// src/utils/helpers.ts

// Format a number into INR currency
export const formatCurrency = (value: number | string): string => {
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num)) return "₹0";
  return "₹" + num.toLocaleString("en-IN");
};

// Format date to human readable
export const formatDate = (value: string | Date): string => {
  try {
    return new Date(value).toLocaleString();
  } catch {
    return String(value);
  }
};

// Map score (0–1) into color
export const riskColor = (score: number | null) => {
  if (score === null) return "#9e9e9e";
  const p = score * 100;

  if (p >= 70) return "#d32f2f";      // high risk - red
  if (p >= 40) return "#f57c00";      // medium risk - orange
  return "#2e7d32";                   // low risk - green
};

// Safely parse numbers
export const toNumber = (v: any) => {
  const n = Number(v);
  return isNaN(n) ? 0 : n;
};

