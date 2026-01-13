import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Card from "../components/Card.jsx";
import TextField from "../components/TextField.jsx";
import Button from "../components/Button.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";

function isValidEmail(email) {
  return /\S+@\S+\.\S+/.test(email);
}

export default function LandingAuth() {
  const { signup, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState("signup"); // signup | login
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  const errors = useMemo(() => {
    const e = {};
    if (!email.trim()) e.email = "Email is required.";
    else if (!isValidEmail(email.trim())) e.email = "Enter a valid email.";
    if (!password) e.password = "Password is required.";
    else if (password.length < 6) e.password = "Minimum 6 characters.";
    return e;
  }, [email, password]);

  const canSubmit = Object.keys(errors).length === 0 && !submitting;

  async function onSubmit(e) {
    e.preventDefault();
    setServerError("");
    if (!canSubmit) return;

    setSubmitting(true);
    try {
      if (mode === "signup") await signup(email.trim(), password);
      else await login(email.trim(), password);
      navigate("/app");
    } catch (err) {
      const code = err?.code || "";
      if (code.includes("auth/invalid-credential") || code.includes("auth/wrong-password")) {
        setServerError("Incorrect email or password.");
      } else if (code.includes("auth/email-already-in-use")) {
        setServerError("Email is already in use. Try logging in instead.");
      } else if (code.includes("auth/too-many-requests")) {
        setServerError("Too many attempts. Please try again later.");
      } else {
        setServerError("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page">
      <div className="container">
        <header className="hero">
          <div className="pill">Basic MVP</div>
          <h1 className="heroTitle">Apprentice Logbook</h1>
          <p className="heroSub">
            Simple daily tracking for tasks and hours—clean, fast, and easy to improve later.
          </p>
        </header>

        <div className="authGrid">
          <Card
            title={mode === "signup" ? "Create your account" : "Welcome back"}
            subtitle="Email + password only"
            right={
              <div className="toggle">
                <button
                  type="button"
                  className={"toggleBtn" + (mode === "signup" ? " toggleActive" : "")}
                  onClick={() => setMode("signup")}
                >
                  Sign up
                </button>
                <button
                  type="button"
                  className={"toggleBtn" + (mode === "login" ? " toggleActive" : "")}
                  onClick={() => setMode("login")}
                >
                  Login
                </button>
              </div>
            }
          >
            <form onSubmit={onSubmit} className="form">
              <TextField
                label="Email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={errors.email}
              />

              <TextField
                label="Password"
                type="password"
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
              />

              {serverError && <div className="bannerError">{serverError}</div>}

              <div className="actions">
                <Button type="submit" loading={submitting} disabled={!canSubmit}>
                  {mode === "signup" ? "Create account" : "Login"}
                </Button>
                <div className="smallNote">
                  {mode === "signup" ? "Already have an account?" : "New here?"}{" "}
                  <button
                    type="button"
                    className="linkBtn"
                    onClick={() => setMode(mode === "signup" ? "login" : "signup")}
                  >
                    {mode === "signup" ? "Login" : "Create one"}
                  </button>
                </div>
              </div>
            </form>
          </Card>

          <Card title="What this is" subtitle="A very basic logbook">
            <ul className="bullets">
              <li>Save daily entries (date, task, hours, category).</li>
              <li>Edit and delete anytime.</li>
              <li>Total hours automatically computed.</li>
              <li className="muted">No exports, no summaries, no AI.</li>
            </ul>
          </Card>
        </div>

        <footer className="footer">
          <span className="footerText">
            Privacy: entries are private and visible only to your account.
          </span>
        </footer>
      </div>
    </div>
  );
}
