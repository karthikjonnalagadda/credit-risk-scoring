// Sidebar component
import React from "react";
import { Drawer, List, ListItem, ListItemText } from "@mui/material";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Sidebar() {
  const { user } = useAuth();
  const nav = useNavigate();

  const items = user?.role === "admin"
    ? [{ label: "Dashboard", to: "/admin" }]
    : [{ label: "Dashboard", to: "/user" }];

  return (
    <Drawer variant="permanent" open>
      <List sx={{ width: 220 }}>
        {items.map((i) => (
          <ListItem key={i.to} button onClick={() => nav(i.to)}>
            <ListItemText primary={i.label} />
          </ListItem>
        ))}
      </List>
    </Drawer>
  );
}

