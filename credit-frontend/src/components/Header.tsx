// Header component
import React from "react";
import { AppBar, Toolbar, Typography, IconButton } from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";
import { useAuth } from "../contexts/AuthContext";

export default function Header({ title }: { title: string }) {
  const { logout, user } = useAuth();
  return (
    <AppBar position="static" color="transparent" elevation={0}>
      <Toolbar>
        <Typography variant="h6" sx={{ flex: 1 }}>{title}</Typography>
        <Typography variant="body2" sx={{ mr:2 }}>{user?.email}</Typography>
        <IconButton onClick={() => logout()}><LogoutIcon /></IconButton>
      </Toolbar>
    </AppBar>
  );
}

