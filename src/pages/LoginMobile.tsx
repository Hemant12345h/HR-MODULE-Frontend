// src\pages\LoginMobile.tsx

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { http, unwrap, apiErrMsg } from "@/api/http";
import { toast } from "react-toastify";
import { useAppTheme } from "@/hooks/useAppTheme";
import ParticlesPremium from "@/compos/other/Particles";
import "./masterlogin.mobile.css";

type Step = "login" | "signup" | "forgot" | "help";

export default function FlipBookAuthMobile() {
  const navigate = useNavigate();
  const { theme, themeTick, setTheme } = useAppTheme();

  useEffect(() => {
    if (theme !== "ocean") setTheme("ocean");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [step, setStep] = useState<Step>("login");

  const [login, setLogin] = useState({ email: "", password: "", otp: "" });
  const [signup, setSignup] = useState({
    email: "",
    otp: "",
    password: "",
    confirmPassword: "",
  });
  const [forgotEmail, setForgotEmail] = useState("");

  const [loading, setLoading] = useState({
    loginOtp: false,
    login: false,
    signupOtp: false,
    signup: false,
    reset: false,
  });

  const withLoading = async <T,>(key: keyof typeof loading, fn: () => Promise<T> | T) => {
    if (loading[key]) return;
    setLoading((s) => ({ ...s, [key]: true }));
    try {
      await fn();
    } catch (e) {
      toast.error(apiErrMsg(e));
    } finally {
      setLoading((s) => ({ ...s, [key]: false }));
    }
  };

  const Spinner = ({ size = 14 }: { size?: number }) => (
    <span className="m-btn-spinner" style={{ width: size, height: size }} />
  );

  const title = useMemo(() => {
    switch (step) {
      case "login":
        return "Login";
      case "signup":
        return "Sign Up";
      case "forgot":
        return "Forgot Password";
      case "help":
        return "Help";
      default:
        return "Login";
    }
  }, [step]);

  // ---------------- LOGIN ----------------
  const sendLoginOtp = () =>
    withLoading("loginOtp", async () => {
      const email = login.email.trim().toLowerCase();
      if (!email) return toast.error("Enter email");
      unwrap(await http.post("/auth/login/request-otp", { email }));
      toast.success("OTP sent");
    });

  const handleLogin = () =>
    withLoading("login", async () => {
      const email = login.email.trim().toLowerCase();
      const otp = login.otp.trim();
      const password = login.password;

      if (!email || !otp || !password) return toast.error("Enter email + OTP + password");

      const out = unwrap(await http.post("/auth/login/verify-otp", { email, otp, password }));
      const user = (out as any)?.user ?? out;
      localStorage.setItem("user", JSON.stringify(user));

      toast.success("Login successful");
      navigate("/profile/myprofile");
    });

  // ---------------- SIGNUP ----------------
  const sendSignupOtp = () =>
    withLoading("signupOtp", async () => {
      const email = signup.email.trim().toLowerCase();
      if (!email) return toast.error("Enter email");

      // ✅ send ONLY email
      unwrap(await http.post("/auth/signup/request-otp", { email }));
      toast.success("OTP sent");
    });

  const handleSignup = () =>
    withLoading("signup", async () => {
      const email = signup.email.trim().toLowerCase();
      const otp = signup.otp.trim();
      const password = signup.password;

      if (!email) return toast.error("Enter email");
      if (!otp) return toast.error("Enter OTP");
      if (!password) return toast.error("Enter password");
      if (password !== signup.confirmPassword) return toast.error("Passwords do not match");

      // ✅ no displayName at all
      const out = unwrap(
        await http.post("/auth/signup/verify-otp", {
          email,
          otp,
          password,
        }),
      );

      const user = (out as any)?.user ?? out;
      localStorage.setItem("user", JSON.stringify(user));

      toast.success("Signup successful");
      navigate("/profile/myprofile");
    });

  // ---------------- FORGOT PASSWORD ----------------
  const handleForgotPassword = () =>
    withLoading("reset", async () => {
      const email = forgotEmail.trim().toLowerCase();
      if (!email) return toast.error("Enter email");

      unwrap(await http.post("/auth/password/reset", { email }));
      toast.success("New password sent to your email");
      setStep("login");
    });

  return (
    <div className="m-login-body">
      <div className="m-bg">
        <ParticlesPremium key={themeTick} theme={theme} />
      </div>

      <div className="m-wrap">
        <div className="m-card">
          <div className="m-card-head">
            <img className="m-logo" src="./assets/icons/SaiDami.png" alt="SaiDami" />
            <div className="m-title">{title}</div>
          </div>

          {/* LOGIN */}
          {step === "login" && (
            <div className="m-content">
              <input
                className="m-input"
                placeholder="Email"
                value={login.email}
                onChange={(e) => setLogin({ ...login, email: e.target.value })}
              />

              <div className="m-row">
                <button className="m-btn m-btn-otp" onClick={sendLoginOtp} disabled={loading.loginOtp}>
                  {loading.loginOtp ? (
                    <>
                      <Spinner /> Sending...
                    </>
                  ) : (
                    "Send OTP"
                  )}
                </button>

                <input
                  className="m-input"
                  placeholder="OTP"
                  value={login.otp}
                  onChange={(e) => setLogin({ ...login, otp: e.target.value })}
                />
              </div>

              <input
                className="m-input"
                type="password"
                placeholder="Password"
                value={login.password}
                onChange={(e) => setLogin({ ...login, password: e.target.value })}
              />

              <button className="m-btn m-btn-primary" onClick={handleLogin} disabled={loading.login}>
                {loading.login ? (
                  <>
                    <Spinner /> Logging in...
                  </>
                ) : (
                  "Login"
                )}
              </button>

              <div className="m-links">
                <button className="m-link" onClick={() => setStep("help")}>
                  Help
                </button>
                <button className="m-link" onClick={() => setStep("forgot")}>
                  Forgot Password
                </button>
                <button className="m-link" onClick={() => setStep("signup")}>
                  Sign Up
                </button>
              </div>
            </div>
          )}

          {/* SIGNUP */}
          {step === "signup" && (
            <div className="m-content">
              <input
                className="m-input"
                placeholder="Email"
                value={signup.email}
                onChange={(e) => setSignup({ ...signup, email: e.target.value })}
              />

              <div className="m-row">
                <button className="m-btn m-btn-otp" onClick={sendSignupOtp} disabled={loading.signupOtp}>
                  {loading.signupOtp ? (
                    <>
                      <Spinner /> Sending...
                    </>
                  ) : (
                    "Send OTP"
                  )}
                </button>

                <input
                  className="m-input"
                  placeholder="OTP"
                  value={signup.otp}
                  onChange={(e) => setSignup({ ...signup, otp: e.target.value })}
                />
              </div>

              <input
                className="m-input"
                type="password"
                placeholder="Password"
                value={signup.password}
                onChange={(e) => setSignup({ ...signup, password: e.target.value })}
              />

              <input
                className="m-input"
                type="password"
                placeholder="Confirm Password"
                value={signup.confirmPassword}
                onChange={(e) => setSignup({ ...signup, confirmPassword: e.target.value })}
              />

              <button className="m-btn m-btn-primary" onClick={handleSignup} disabled={loading.signup}>
                {loading.signup ? (
                  <>
                    <Spinner /> Creating...
                  </>
                ) : (
                  "Create Account"
                )}
              </button>

              <div className="m-links">
                <button className="m-link" onClick={() => setStep("help")}>
                  Help
                </button>
                <button className="m-link" onClick={() => setStep("login")}>
                  Already have an account? Login
                </button>
              </div>
            </div>
          )}

          {/* FORGOT */}
          {step === "forgot" && (
            <div className="m-content">
              <input
                className="m-input"
                placeholder="Registered Email"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
              />

              <button className="m-btn m-btn-primary" onClick={handleForgotPassword} disabled={loading.reset}>
                {loading.reset ? (
                  <>
                    <Spinner /> Sending...
                  </>
                ) : (
                  "Reset Password"
                )}
              </button>

              <div className="m-links">
                <button className="m-link" onClick={() => setStep("help")}>
                  Help
                </button>
                <button className="m-link" onClick={() => setStep("login")}>
                  Back to Login
                </button>
              </div>
            </div>
          )}

          {/* HELP */}
          {step === "help" && (
            <div className="m-content">
              <div className="m-help">
                <div className="m-help-title">Need Help?</div>
                <ul className="m-help-list">
                  <li>• Account creation issues</li>
                  <li>• Login & OTP problems</li>
                  <li>• Password recovery</li>
                  <li>• Contact support</li>
                </ul>

                <div className="m-help-foot">
                  For support contact <span className="m-help-mail">support@saidam.com</span>
                </div>
              </div>

              <div className="m-links">
                <button className="m-link" onClick={() => setStep("login")}>
                  Login
                </button>
                <button className="m-link" onClick={() => setStep("forgot")}>
                  Forgot Password
                </button>
                <button className="m-link" onClick={() => setStep("signup")}>
                  Signup
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="m-foot">© SaiDami</div>
      </div>
    </div>
  );
}