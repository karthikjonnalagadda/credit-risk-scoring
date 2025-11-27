// ApplicationDetailDialog component
import React from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography } from "@mui/material";
import client from "../api/client";
import { ENDPOINTS } from "../api/endpoints";

export default function ApplicationDetailDialog({ open, onClose, application }: { open: boolean; onClose: () => void; application: any }) {
  if (!application) return null;

  const handleAction = async (action: "approve" | "reject") => {
    // For now simulate: PATCH to backend apps (backend doesn't have explicit approve/reject route)
    // We'll call a simple endpoint: /applications/ (GET/POST exist). To reflect approve/reject,
    // frontend would call a specific admin endpoint, or we can PATCH to update a local field.
    try {
      // Placeholder: local UI only
      alert(`${action} clicked (you should wire this to a backend admin endpoint)`);
      onClose();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth>
      <DialogTitle>Application — {application.name}</DialogTitle>
      <DialogContent>
        <Typography>Requested: ₹{application.requested_amount}</Typography>
        <Typography>Income: ₹{application.income}</Typography>
        <Typography>Age: {application.age}</Typography>
        <Typography>Credit history score: {application.credit_history_score}</Typography>
        <Typography>Processed: {String(application.is_processed)}</Typography>
        <Typography>Risk score: {application.risk_score !== null ? (application.risk_score*100).toFixed(1) : "n/a"}</Typography>
      </DialogContent>
      <DialogActions>
        <Button color="error" onClick={() => handleAction("reject")}>Reject</Button>
        <Button color="primary" onClick={() => handleAction("approve")}>Approve</Button>
      </DialogActions>
    </Dialog>
  );
}

