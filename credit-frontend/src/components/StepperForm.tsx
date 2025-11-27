// StepperForm component
import React, { useState } from "react";
import { Box, Button, Grid, TextField, Stepper, Step, StepLabel, Typography } from "@mui/material";
import client from "../api/client";
import { ENDPOINTS } from "../api/endpoints";
import { useAuth } from "../contexts/AuthContext";

const steps = ["Personal", "Financial", "Review"];

export default function StepperForm() {
  const [active, setActive] = useState(0);
  const [form, setForm] = useState({
    name: "",
    age: "",
    income: "",
    credit_history_score: "",
    requested_amount: ""
  });
  const { user } = useAuth();
  const [submitting, setSubmitting] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);

  const next = () => setActive((s) => Math.min(steps.length - 1, s + 1));
  const prev = () => setActive((s) => Math.max(0, s - 1));

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      // Submit to backend applications endpoint (backend will call ML scorer)
      const payload = {
        name: form.name,
        age: Number(form.age),
        income: Number(form.income),
        credit_history_score: parseFloat(form.credit_history_score) || 0,
        requested_amount: Number(form.requested_amount)
      };

      await client.post(ENDPOINTS.applications, payload);
      setMessage("Application submitted. The backend will score it and update status shortly.");
      setForm({ name: "", age: "", income: "", credit_history_score: "", requested_amount: "" });
      setActive(0);
    } catch (err: any) {
      setMessage("Failed to submit application: " + (err?.message || "unknown"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <Stepper activeStep={active} alternativeLabel>
        {steps.map((s) => <Step key={s}><StepLabel>{s}</StepLabel></Step>)}
      </Stepper>

      {active === 0 && (
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12}><TextField name="name" label="Full name" fullWidth onChange={onChange} value={form.name} /></Grid>
          <Grid item xs={12}><TextField name="age" label="Age" type="number" fullWidth onChange={onChange} value={form.age} /></Grid>
        </Grid>
      )}

      {active === 1 && (
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12}><TextField name="income" label="Annual income" type="number" fullWidth onChange={onChange} value={form.income} /></Grid>
          <Grid item xs={12}><TextField name="credit_history_score" label="Credit history (0-1)" type="number" fullWidth onChange={onChange} value={form.credit_history_score} /></Grid>
          <Grid item xs={12}><TextField name="requested_amount" label="Requested loan amount" type="number" fullWidth onChange={onChange} value={form.requested_amount} /></Grid>
        </Grid>
      )}

      {active === 2 && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle1">Review</Typography>
          <pre>{JSON.stringify(form, null, 2)}</pre>
        </Box>
      )}

      <Box sx={{ display: "flex", gap: 1, mt: 2 }}>
        <Button variant="outlined" onClick={prev} disabled={active === 0}>Back</Button>
        {active < steps.length - 1 ? (
          <Button variant="contained" onClick={next}>Next</Button>
        ) : (
          <Button variant="contained" onClick={handleSubmit} disabled={submitting}>
            Submit
          </Button>
        )}
      </Box>

      {message && <Typography variant="body2" sx={{ mt: 2 }}>{message}</Typography>}
    </Box>
  );
}

