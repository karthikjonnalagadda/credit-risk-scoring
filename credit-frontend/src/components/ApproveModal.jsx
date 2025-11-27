import React from "react";

/**
 * Props:
 *  - open: boolean
 *  - onClose: fn
 *  - onConfirm: fn
 *  - payloadSummary: object/string (to display summary)
 */

export function ApproveModal({ open, onClose, onConfirm, payloadSummary, sendWelcome = true, setSendWelcome }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-lg p-6">
        <h3 className="text-lg font-semibold">Confirm Approve</h3>
        <p className="text-sm text-gray-600 mt-2">You're about to approve the application. Please confirm.</p>

        {payloadSummary && <div className="mt-4 text-sm text-gray-700">{payloadSummary}</div>}

        <div className="mt-4 flex items-center gap-3">
          <input type="checkbox" id="sendWelcome" checked={sendWelcome} onChange={(e) => setSendWelcome(e.target.checked)} className="w-4 h-4" />
          <label htmlFor="sendWelcome" className="text-sm text-gray-700">Send welcome email</label>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button className="px-4 py-2 rounded border" onClick={onClose}>Cancel</button>
          <button className="px-4 py-2 rounded bg-emerald-600 text-white" onClick={onConfirm}>Approve</button>
        </div>
      </div>
    </div>
  );
}
