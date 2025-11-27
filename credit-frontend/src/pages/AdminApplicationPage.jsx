// src/pages/AdminApplicationPage.jsx
import React from "react";
import ApplicationDetail from "../components/ApplicationDetail";

const MOCK_APP = {
  id: "APP-1234",
  name: "TechVibe Solutions Pvt Ltd",
  type: "Merchant",
  region: "Hyderabad, India",
  submittedAt: "2025-11-24T08:30:00Z",
  status: "pending",
  reviewer: null,
  ml: {
    score: 85,
    confidence: 93,
    signals: [
      { label: "GST verification succeeded", weight: 0.45 },
      { label: "Consistent business address", weight: 0.30 },
      { label: "High transaction variance", weight: 0.10 },
    ],
  },
  contact: { email: "hello@techvibe.com", phone: "+91 98765 43210" },
  business: { gstStatus: "Verified", category: "E-commerce", employees: 12 },
  documents: [
    { id: "d1", name: "GST Certificate", type: "gst", url: "/files/gst.pdf" },
    { id: "d2", name: "Bank Statement", type: "bank", url: "/files/bank.pdf" },
    { id: "d3", name: "ID Proof", type: "id", url: "/files/id.pdf" },
  ],
  timeline: [
    { ts: "2025-11-24T08:30:00Z", text: "Application submitted" },
    { ts: "2025-11-24T08:35:00Z", text: "Automated checks completed" },
    { ts: "2025-11-24T08:40:00Z", text: "KYC uploaded" },
  ],
  analytics: { avgScore: 68, pendingPct: 60 },
};

export default function AdminApplicationPage() {
  const handleApprove = async ({ id, sendWelcome }) => {
    console.log("approve", id, sendWelcome);
    // call your API
    // await fetch(`/api/applications/${id}/approve`, ...)
    alert("Approved " + id);
  };

  const handleReject = async ({ id, reason, note }) => {
    console.log("reject", id, reason, note);
    alert("Rejected " + id);
  };

  return (
    <div className="p-6">
      <ApplicationDetail application={MOCK_APP} onApprove={handleApprove} onReject={handleReject} />
    </div>
  );
}
