import React, { useState } from "react";

export function RejectModal({ open, onClose, onConfirm, defaultReasons = ["Invalid KYC", "Address mismatch", "High risk score"] }) {
  const [reason, setReason] = useState(defaultReasons[0] || "");
  const [note, setNote] = useState("");

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-lg p-6">
        <h3 className="text-lg font-semibold">Reject Application</h3>
        <p className="text-sm text-gray-600 mt-2">Select a reason for rejection and optionally add a note.</p>

        <div className="mt-4">
          <label className="text-xs text-gray-600">Reason</label>
          <select className="mt-1 w-full border rounded px-3 py-2" value={reason} onChange={(e) => setReason(e.target.value)}>
            {defaultReasons.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>

        <div className="mt-3">
          <label className="text-xs text-gray-600">Notes (optional)</label>
          <textarea rows={4} className="mt-1 w-full border rounded px-3 py-2" value={note} onChange={(e) => setNote(e.target.value)} />
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button className="px-4 py-2 rounded border" onClick={onClose}>Cancel</button>
          <button className="px-4 py-2 rounded bg-red-500 text-white" onClick={() => onConfirm({ reason, note })}>Reject</button>
        </div>
      </div>
    </div>
  );
}
