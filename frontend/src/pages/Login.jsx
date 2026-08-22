import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import { loginUser, registerUser, clearAuthError } from "../store/slices/authSlice";

export default function Login() {
  const [mode, setMode] = useState("login"); // 'login' | 'register'
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, status, error } = useSelector((s) => s.auth);
  const loading = status === "loading";

  useEffect(() => {
    if (isAuthenticated) navigate("/chat", { replace: true });
  }, [isAuthenticated, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mode === "login") {
      dispatch(loginUser({ email: email.trim(), password }));
    } else {
      dispatch(registerUser({ name: name.trim(), email: email.trim(), password }));
    }
  };

  const switchMode = () => {
    dispatch(clearAuthError());
    setMode((m) => (m === "login" ? "register" : "login"));
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "var(--ink)",
        px: 2,
      }}
    >
      <Box sx={{ width: "100%", maxWidth: 380, textAlign: "center" }}>
        <Box
          className="waveform"
          sx={{ justifyContent: "center", height: 22, mb: 2 }}
        >
          <span />
          <span />
          <span />
        </Box>
        <Typography
          sx={{
            fontFamily: "Sora, sans-serif",
            fontWeight: 700,
            fontSize: 28,
            color: "var(--text-inverse)",
          }}
        >
          ChatNova
        </Typography>
        <Typography
          sx={{
            color: "var(--text-inverse-muted)",
            fontSize: 14,
            mt: 0.5,
            mb: 4,
          }}
        >
          Your World, One Chat Away.
        </Typography>

        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{
            bgcolor: "var(--ink-light)",
            borderRadius: "16px",
            p: 3.5,
            display: "flex",
            flexDirection: "column",
            gap: 2,
            textAlign: "left",
          }}
        >
          {error && (
            <Alert severity="error" sx={{ fontSize: 13 }}>
              {error}
            </Alert>
          )}

          {mode === "register" && (
            <TextField
              label="Your name"
              placeholder="e.g. Priya Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              variant="filled"
              fullWidth
              required
              InputProps={{
                disableUnderline: true,
                sx: { bgcolor: "var(--ink-lighter)", borderRadius: "10px" },
              }}
              InputLabelProps={{ sx: { color: "var(--text-inverse-muted)" } }}
              sx={{ input: { color: "var(--text-inverse)" } }}
            />
          )}

          <TextField
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            variant="filled"
            fullWidth
            required
            InputProps={{
              disableUnderline: true,
              sx: { bgcolor: "var(--ink-lighter)", borderRadius: "10px" },
            }}
            InputLabelProps={{ sx: { color: "var(--text-inverse-muted)" } }}
            sx={{ input: { color: "var(--text-inverse)" } }}
          />

          <TextField
            label="Password"
            type="password"
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            variant="filled"
            fullWidth
            required
            InputProps={{
              disableUnderline: true,
              sx: { bgcolor: "var(--ink-lighter)", borderRadius: "10px" },
            }}
            InputLabelProps={{ sx: { color: "var(--text-inverse-muted)" } }}
            sx={{ input: { color: "var(--text-inverse)" } }}
          />

          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={loading}
            sx={{ py: 1.2, borderRadius: "10px" }}
          >
            {loading ? (
              <CircularProgress size={20} sx={{ color: "#fff" }} />
            ) : mode === "login" ? (
              "Log in"
            ) : (
              "Create account"
            )}
          </Button>

          <Typography
            onClick={switchMode}
            sx={{
              color: "var(--text-inverse-muted)",
              fontSize: 12.5,
              textAlign: "center",
              cursor: "pointer",
              "&:hover": { color: "var(--text-inverse)" },
            }}
          >
            {mode === "login"
              ? "New here? Create an account"
              : "Already have an account? Log in"}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
