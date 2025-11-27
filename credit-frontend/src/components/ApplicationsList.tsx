// ApplicationsList component
import React from "react";
import { List, ListItem, ListItemText, Chip, Box } from "@mui/material";
import useApplications from "../hooks/useApplications";
import ApplicationDetailDialog from "./ApplicationDetailDialog";

export default function ApplicationsList({ mineOnly=false }: { mineOnly?: boolean }) {
  const { applications, refresh } = useApplications({ mineOnly });
  const [selected, setSelected] = React.useState<any | null>(null);

  return (
    <Box>
      <List>
        {applications.map((a: any) => (
          <ListItem key={a.id} button onClick={() => setSelected(a)}>
            <ListItemText primary={`${a.name} — ₹${a.requested_amount}`} secondary={new Date(a.created_at).toLocaleString()} />
            <Chip label={a.is_processed ? (a.risk_score!==null ? `${Math.round(a.risk_score*100)}` : "Processed") : "Pending"} color={a.risk_score && a.risk_score>0.6 ? "error" : "success"} />
          </ListItem>
        ))}
      </List>

      <ApplicationDetailDialog open={!!selected} onClose={() => { setSelected(null); refresh(); }} application={selected} />
    </Box>
  );
}

