import React, { useState } from "react";
import { Container, Box, Typography, Paper, TextField, Button, Alert } from "@mui/material";
import { GoogleOAuthProvider, GoogleLogin, CredentialResponse } from "@react-oauth/google";
import { jwtDecode } from "jwt-decode";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

type GooglePayload = {
  email?: string;
  name?: string;
  picture?: string;
};

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  // Normal login state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

  // Admin email list
  const adminEmails = [
    "karthikjonnalagadda01@gmail.com",
    "jonnalagadda.karthik22@st.niituniversity.in"
  ];

  /* ----------------------------- GOOGLE LOGIN ----------------------------- */
  const handleGoogleSuccess = (credentialResponse: CredentialResponse) => {
    try {
      const cred = credentialResponse.credential;
      if (!cred) return;

      const decoded = jwtDecode<GooglePayload>(cred);

      if (!decoded.email) {
        console.error("Google token has no email field.");
        return;
      }

      const role = adminEmails.includes(decoded.email) ? "admin" : "user";

      login({
        email: decoded.email,
        name: decoded.name,
        role,
        token: cred
      });

      navigate(role === "admin" ? "/admin" : "/user");
    } catch (error) {
      console.error("Google login error:", error);
    }
  };

  const handleGoogleError = () => console.error("Google login failed");

  /* ----------------------------- NORMAL LOGIN ----------------------------- */
  const handleNormalLogin = () => {
    if (!email || !password) {
      setErrorMsg("Email and password are required.");
      return;
    }

    // Simple mock validation
    if (password !== "123456") {
      setErrorMsg("Incorrect password. Use password: 123456");
      return;
    }

    const role = adminEmails.includes(email) ? "admin" : "user";

    // Save user
    login({
      email,
      name: email.split("@")[0],
      role,
      token: "local-login-token"
    });

    navigate(role === "admin" ? "/admin" : "/user");
  };

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <Container maxWidth="sm" sx={{ mt: 8 }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h5" gutterBottom align="center">
            Sign in to Credit Dashboard
          </Typography>

          {/* ---------- NORMAL LOGIN SECTION ---------- */}
          <Box sx={{ mt: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              Login with Email & Password
            </Typography>

            {errorMsg && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {errorMsg}
              </Alert>
            )}

            <TextField
              fullWidth
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              sx={{ mb: 2 }}
            />

            <Button
              variant="contained"
              color="primary"
              fullWidth
              onClick={handleNormalLogin}
            >
              Login
            </Button>

            <Typography variant="caption" sx={{ mt: 1, display: "block" }}>
              Use password: <strong>123456</strong> for testing
            </Typography>
          </Box>

          {/* Divider */}
          <Box sx={{ my: 3, textAlign: "center" }}>
            <Typography variant="caption">OR</Typography>
          </Box>

          {/* ---------- GOOGLE LOGIN SECTION ---------- */}
          <Typography variant="subtitle1" gutterBottom>
            Login with Google
          </Typography>

          <Box sx={{ mt: 1 }}>
            <GoogleLogin onSuccess={handleGoogleSuccess} onError={handleGoogleError} />
          </Box>
        </Paper>
      </Container>
    </GoogleOAuthProvider>
  );
}
