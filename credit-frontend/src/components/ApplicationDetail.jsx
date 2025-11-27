import React, { useEffect, useState } from "react";
import MLScoreCard from "./MLScoreCard";
import { ApproveModal } from "./ApproveModal";
import { RejectModal } from "./RejectModal";

/**
 * Props:
 *  - applicationId (optional) - if provided, component will fetch details using fetchApplication
 *  - application (optional) - pass full application object directly to skip fetching
 *  - onApprove, onReject handlers
 *
 * Minimal mock shape of `application` (fields used):
 * {
 *   id, name, type, region, submittedAt,
 *   ml: { score, confidence, signals: [{label, weight}] },
 *   contact: { email, phone },
 *   business: { gstStatus, category, employees },
 *   documents: [{ id, name, type, url }],
 *   timeline: [{ ts, text }],
 * }
 */

async function fetchApplication(id) {
  // Replace with real API call
  const resp = await fetch(`/api/applications/${id}`);
  if (!resp.ok) throw new Error("Failed to fetch");
  return resp.json();
}

export default function ApplicationDetail({ applicationId, application: appProp, onApprove, onReject }) {
  const [app, setApp] = useState(appProp || null);
  const [loading, setLoading] = useState(!appProp);
  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [sendWelcome, setSendWelcome] = useState(true);
  const [notes, setNotes] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);

  useEffect(() => {
    if (!appProp && applicationId) {
      setLoading(true);
      fetchApplication(applicationId)
        .then((data) => setApp(data))
        .catch((err) => {
          console.error(err);
          setApp(null);
        })
        .finally(() => setLoading(false));
    }
  }, [applicationId, appProp]);

  if (loading) {
    return <div className="p-4">Loading application…</div>;
  }
  if (!app) {
    return <div className="p-4 text-sm text-gray-500">No application selected.</div>;
  }

  const handleApprove = async () => {
    // invoke API or pass to parent
    if (onApprove) await onApprove({ id: app.id, sendWelcome });
    else {
      await fetch(`/api/applications/${app.id}/approve`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ sendWelcome }) });
    }
    setApproveOpen(false);
  };

  const handleReject = async ({ reason, note }) => {
    if (onReject) await onReject({ id: app.id, reason, note });
    else {
      await fetch(`/api/applications/${app.id}/reject`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ reason, note }) });
    }
    setRejectOpen(false);
  };

  const saveNotes = async () => {
    setSavingNotes(true);
    // POST /api/applications/:id/notes
    try {
      await fetch(`/api/applications/${app.id}/notes`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ notes }) });
    } catch (e) {
      console.error(e);
    } finally {
      setSavingNotes(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-white p-4 rounded shadow-sm flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded bg-teal-500 text-white flex items-center justify-center font-semibold">{(app.name || "U").slice(0, 2).toUpperCase()}</div>
            <div>
              <div className="text-lg font-semibold">{app.name}</div>
              <div className="text-sm text-gray-500">{app.type} • {app.region} • {new Date(app.submittedAt).toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={() => setApproveOpen(true)} className="px-3 py-1 rounded bg-emerald-600 text-white">Approve</button>
          <button onClick={() => setRejectOpen(true)} className="px-3 py-1 rounded border text-red-600">Reject</button>
          <button onClick={() => {/* flag flow */}} className="px-3 py-1 rounded bg-amber-50 text-amber-700 border">Flag</button>
        </div>
      </div>

      {/* ML + summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white p-4 rounded shadow-sm">
            <MLScoreCard
              score={app.ml?.score ?? 65}
              confidence={app.ml?.confidence ?? 85}
              signals={app.ml?.signals ?? []}
              variantText="ML Risk Score"
            />
          </div>

          <div className="bg-white p-4 rounded shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-semibold text-gray-700">Contact Information</h4>
                <div className="text-sm text-gray-600 mt-2">
                  <div><span className="text-gray-500">Email:</span> {app.contact?.email || "—"}</div>
                  <div><span className="text-gray-500">Phone:</span> {app.contact?.phone || "—"}</div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-gray-700">Business Details</h4>
                <div className="text-sm text-gray-600 mt-2">
                  <div><span className="text-gray-500">GST:</span> {app.business?.gstStatus || "Unknown"}</div>
                  <div><span className="text-gray-500">Category:</span> {app.business?.category || "—"}</div>
                  <div><span className="text-gray-500">Employees:</span> {app.business?.employees ?? "—"}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Documents */}
          <div className="bg-white p-4 rounded shadow-sm">
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Uploaded Documents</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(app.documents || []).map((doc) => (
                <div key={doc.id} className="border rounded p-3 flex flex-col">
                  <div className="flex-1 h-40 bg-gray-50 rounded flex items-center justify-center text-gray-300 text-xs">
                    {doc.name}
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <a href={doc.url} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline">Download</a>
                    <span className="text-xs text-gray-500">{doc.type}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-white p-4 rounded shadow-sm">
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Timeline</h4>
            <ol className="space-y-2 text-sm text-gray-600">
              {(app.timeline || []).map((ev, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-gray-400 mt-2" />
                  <div>
                    <div className="text-gray-700">{ev.text}</div>
                    <div className="text-xs text-gray-400">{new Date(ev.ts).toLocaleString()}</div>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Admin notes */}
          <div className="bg-white p-4 rounded shadow-sm">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">Admin Notes</h4>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full border rounded p-2 text-sm"
              placeholder="Add internal notes about this application..."
            />
            <div className="mt-3 flex justify-between items-center">
              <div className="text-xs text-gray-400">Notes are visible only to admins.</div>
              <div>
                <button className="px-3 py-1 mr-2 rounded border" onClick={() => { setNotes(""); }}>
                  Clear
                </button>
                <button className="px-3 py-1 rounded bg-blue-600 text-white" onClick={saveNotes}>
                  {savingNotes ? "Saving..." : "Save Notes"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: quick summary */}
        <aside className="space-y-4">
          <div className="bg-white p-4 rounded shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-700">Application</div>
                <div className="text-xs text-gray-500">#{app.id}</div>
              </div>
              <div>
                <div className={`px-2 py-1 text-xs rounded ${app.status === "approved" ? "bg-emerald-100 text-emerald-700" : app.status === "rejected" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}`}>
                  {app.status ?? "pending"}
                </div>
              </div>
            </div>

            <div className="mt-3 text-sm text-gray-600">
              <div><span className="text-gray-500">Submitted:</span> {new Date(app.submittedAt).toLocaleString()}</div>
              <div className="mt-1"><span className="text-gray-500">Reviewer:</span> {app.reviewer || "—"}</div>
            </div>

            <div className="mt-4">
              <button onClick={() => setApproveOpen(true)} className="w-full px-3 py-2 rounded bg-emerald-600 text-white">Approve</button>
              <button onClick={() => setRejectOpen(true)} className="w-full mt-2 px-3 py-2 rounded border text-red-600">Reject</button>
            </div>
          </div>

          <div className="bg-white p-4 rounded shadow-sm">
            <h4 className="text-sm font-medium text-gray-700">Analytics snapshot</h4>
            <div className="mt-2 text-xs text-gray-500">Avg ML Score: <strong className="text-gray-700">{app.analytics?.avgScore ?? "-"}</strong></div>
            <div className="mt-2 text-xs text-gray-500">Pending: <strong className="text-gray-700">{app.analytics?.pendingPct ?? "-"}%</strong></div>
            {/* placeholder sparkline */}
            <div className="mt-3 h-10 bg-gray-50 rounded flex items-center justify-center text-xs text-gray-400">sparkline</div>
          </div>

          <div className="bg-emerald-900 text-white p-3 rounded">
            <div className="text-sm font-semibold">Review Guidelines</div>
            <ul className="text-xs mt-2 space-y-1">
              <li>• Review within 24 hours</li>
              <li>• High-risk items show red ML flags</li>
              <li>• Use Flag to escalate to compliance</li>
            </ul>
            <a className="text-xs underline mt-2 inline-block" href="/playbook" target="_blank" rel="noreferrer">Open compliance playbook</a>
          </div>
        </aside>
      </div>

      <ApproveModal
        open={approveOpen}
        onClose={() => setApproveOpen(false)}
        onConfirm={handleApprove}
        sendWelcome={sendWelcome}
        setSendWelcome={setSendWelcome}
        payloadSummary={<div className="text-sm">Approve {app.name} — ML score: {app.ml?.score ?? "-"}</div>}
      />

      <RejectModal
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        onConfirm={handleReject}
      />
    </div>
  );
}
