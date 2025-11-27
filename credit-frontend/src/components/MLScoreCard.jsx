import React, { useMemo } from "react";

/**
 * Props:
 *  - score: number (0-100)
 *  - confidence: number (0-100)
 *  - signals: [{ label: string, weight: number }]  // weight ~ 0-1 (contribution)
 *  - variantText: optional string (e.g. "ML Risk Score")
 */

function getColorForScore(score) {
  if (score <= 40) return "bg-red-500";
  if (score <= 70) return "bg-amber-400";
  return "bg-emerald-500";
}

export default function MLScoreCard({ score = 75, confidence = 92, signals = [], variantText = "ML Risk Score" }) {
  const strokeWidth = 10;
  const size = 120;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(100, score));
  const dashoffset = circumference - (progress / 100) * circumference;

  // Normalize top signals (take top 3)
  const topSignals = useMemo(() => {
    return signals
      .slice()
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 3)
      .map((s) => ({ ...s, pct: Math.round((s.weight || 0) * 100) }));
  }, [signals]);

  const colorClass = getColorForScore(score);

  return (
    <div className="bg-white rounded-lg p-4 shadow-sm">
      <div className="flex gap-4 items-center">
        <div className="relative w-36 h-36 flex-shrink-0">
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="transform -rotate-90">
            <defs>
              <linearGradient id="mlgrad" x1="0" x2="1">
                <stop offset="0%" stopColor="#0EA5A4" />
                <stop offset="100%" stopColor="#0B3C5D" />
              </linearGradient>
            </defs>
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="#E6EEF1"
              strokeWidth={strokeWidth}
              fill="none"
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="url(#mlgrad)"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={dashoffset}
              fill="none"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className={`text-2xl font-semibold ${score >= 71 ? "text-emerald-600" : score >= 41 ? "text-amber-500" : "text-red-600"}`}>
              {progress}
            </div>
            <div className="text-xs text-gray-500">/100</div>
            <div className="mt-1 text-xs text-gray-400">{confidence}% confidence</div>
          </div>
        </div>

        <div className="flex-1">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-gray-700">{variantText}</div>
              <div className="text-xs text-gray-400">Higher = lower risk</div>
            </div>

            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${colorClass}`} aria-hidden />
              <div className="text-sm text-gray-600">{score >= 71 ? "Low risk" : score >= 41 ? "Medium" : "High risk"}</div>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            {topSignals.length === 0 && (
              <div className="text-sm text-gray-400">No model signals available.</div>
            )}

            {topSignals.map((sig, idx) => (
              <div key={sig.label} className="flex items-center gap-3">
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-700">{sig.label}</div>
                    <div className="text-xs text-gray-500">{sig.pct}%</div>
                  </div>
                  <div className="h-2 bg-gray-100 rounded mt-1 overflow-hidden">
                    <div
                      className={`h-full ${idx === 0 ? "bg-emerald-400" : idx === 1 ? "bg-amber-400" : "bg-red-400"}`}
                      style={{ width: `${sig.pct}%` }}
                    />
                  </div>
                </div>
                <div className="text-xs text-gray-400">#{idx + 1}</div>
              </div>
            ))}
          </div>

          <div className="mt-3">
            <button className="text-xs text-blue-600 hover:underline" type="button" onClick={() => {
              // toggle raw details - no-op; parent can implement
            }}>
              Show model details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
