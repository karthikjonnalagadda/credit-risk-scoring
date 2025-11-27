import React from "react";
import { Box, Grid, Paper, Typography, Divider } from "@mui/material";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import StepperForm from "../components/StepperForm";
import ApplicationsList from "../components/ApplicationsList";

export default function UserDashboard() {
  return (
    <Box display="flex" minHeight="100vh">
      <Sidebar />
      <Box component="main" flex={1} p={3}>
        <Header title="User Dashboard" />
        <Grid container spacing={3} sx={{ mt: 2 }}>
          <Grid item xs={12} md={7}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6">Submit an Application</Typography>
              <Divider sx={{ my: 1 }} />
              <StepperForm />
            </Paper>
          </Grid>
          <Grid item xs={12} md={5}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6">Your Applications</Typography>
              <Divider sx={{ my: 1 }} />
              <ApplicationsList mineOnly />
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}

