// erp-frontend\src\pages\LoginDesktop.tsx

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { http, unwrap, apiErrMsg } from "@/api/http";
import { toast } from "react-toastify";
import { useAppTheme } from "@/hooks/useAppTheme";
import ParticlesPremium from "@/compos/other/Particles";
import "./masterlogin.css";
import { useMenuStore } from "@/store/menu.store";

const safeLandingRoute = (route: any) => {
  const s = String(route || "").trim();

  if (!s) return "/profile/myprofile";
  if (!s.startsWith("/") || s.startsWith("//") || s.includes("://")) {
    return "/profile/myprofile";
  }

  return s;
};

export default function LoginDesktop() {
  const navigate = useNavigate();
  const { theme, themeTick, setTheme } = useAppTheme();

  useEffect(() => {
    if (theme !== "ocean") setTheme("ocean");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pagesRef = useRef<HTMLDivElement[]>([]);
  const currentRef = useRef(0);

  const [login, setLogin] = useState({ email: "", password: "", otp: "" });
  const [signup, setSignup] = useState({
    email: "",
    otp: "",
    password: "",
    confirmPassword: "",
  });
  const [forgotEmail, setForgotEmail] = useState("");

  // ✅ loaders
  const [loading, setLoading] = useState({
    loginOtp: false,
    login: false,
    signupOtp: false,
    signup: false,
    reset: false,
  });

  const withLoading = async <T,>(
    key: keyof typeof loading,
    fn: () => Promise<T> | T,
  ) => {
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
    <span className="btn-spinner" style={{ width: size, height: size }} />
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      if (currentRef.current === 0) next();
    }, 700);
    return () => clearTimeout(timer);
  }, []);

  const next = () => {
    if (currentRef.current < pagesRef.current.length - 1) {
      pagesRef.current[currentRef.current].classList.add("login-flipped");
      currentRef.current++;
    }
  };

  const prev = () => {
    if (currentRef.current > 0) {
      currentRef.current--;
      pagesRef.current[currentRef.current].classList.remove("login-flipped");
    }
  };

  const goTo = (page: number) => {
    while (currentRef.current < page - 1) next();
    while (currentRef.current > page - 1) prev();
  };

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

    if (!email || !otp || !password)
      return toast.error("Enter email + OTP + password");

    const out = unwrap(
      await http.post("/auth/login/verify-otp", { email, otp, password }),
    );

    const user = (out as any)?.user ?? out;
    localStorage.setItem("user", JSON.stringify(user));

    const landingModule = String((out as any)?.landingModule || "")
      .toLowerCase()
      .trim();

    const landingMenuId = String((out as any)?.landingMenuId || "").trim();
    const landingRoute = safeLandingRoute((out as any)?.landingRoute);

    if (landingModule) {
      localStorage.setItem("activeModule", landingModule);
      localStorage.setItem("landingModule", landingModule);
      localStorage.setItem("workingModule", landingModule.toUpperCase());
    }

    if (landingMenuId) {
      localStorage.setItem("landingMenuId", landingMenuId);
    }

    if ((out as any)?.landingRoute) {
      localStorage.setItem("landingRoutePath", landingRoute);
    }

    useMenuStore.setState({
      activeModule: landingModule,
      workingModule: landingModule.toUpperCase(),
      menus: [],
      lastFetchedModule: null,
    });

    toast.success("Login successful");
    navigate(landingRoute, { replace: true });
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
      if (password !== signup.confirmPassword)
        return toast.error("Passwords do not match");

      const out = unwrap(
        await http.post("/auth/signup/verify-otp", {
          email,
          otp,
          password,
        }),
      );

      const user = (out as any)?.user ?? out;
      localStorage.setItem("user", JSON.stringify(user));

      const landingRoute = safeLandingRoute((out as any)?.landingRoute);

      toast.success("Signup successful");
      navigate(landingRoute, { replace: true });
    });

  // ---------------- FORGOT PASSWORD ----------------
  const handleForgotPassword = () =>
    withLoading("reset", async () => {
      const email = forgotEmail.trim().toLowerCase();
      if (!email) return toast.error("Enter email");

      unwrap(await http.post("/auth/password/reset", { email }));
      toast.success("New password sent to your email");
      goTo(2); // back to login page
    });

  return (
    <div className="login-body">
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <ParticlesPremium key={themeTick} theme={theme} />
      </div>

      <div className="login-base">
        <div className="login-book">
          {/* COVER */}
          <div
            className="login-page login-cover-page"
            ref={(el) => {
              if (el) pagesRef.current[0] = el;
            }}
          >
            <div style={{ fontWeight: "bold" }}>Welcome</div>
            <div className="login-cover-actions">
              <span onClick={() => goTo(3)}>Sign Up</span>
              <span onClick={() => goTo(2)}>Login</span>
              <span onClick={() => goTo(5)}>Help</span>
            </div>
          </div>

          {/* LOGIN */}
          <div
            className="login-page"
            ref={(el) => {
              if (el) pagesRef.current[1] = el;
            }}
          >
            <div className="login-form">
              <img src="/assets/icons/SaiDami.png" />

              <input
                type="email"
                placeholder="Email"
                autoComplete="username"
                value={login.email}
                onChange={(e) => setLogin({ ...login, email: e.target.value })}
              />

              <div className="login-row">
                <button onClick={sendLoginOtp} disabled={loading.loginOtp}>
                  {loading.loginOtp ? (
                    <>
                      <Spinner /> Sending...
                    </>
                  ) : (
                    "Send OTP"
                  )}
                </button>

                <input
                  name="otp"
                  autoComplete="one-time-code"
                  placeholder="OTP"
                  value={login.otp}
                  onChange={(e) => setLogin({ ...login, otp: e.target.value })}
                />
              </div>

              <input
                type="password"
                autoComplete="current-password"
                placeholder="Password"
                value={login.password}
                onChange={(e) =>
                  setLogin({ ...login, password: e.target.value })
                }
              />

              <button
                className="login-primary-btn"
                onClick={handleLogin}
                disabled={loading.login}
              >
                {loading.login ? (
                  <>
                    <Spinner /> Logging in...
                  </>
                ) : (
                  "Login"
                )}
              </button>

              <div className="login-links">
                <span className="login-link" onClick={() => goTo(5)}>
                  Help
                </span>
                <span className="login-link" onClick={() => goTo(4)}>
                  Forgot Password
                </span>
                <span className="login-link" onClick={() => goTo(3)}>
                  Sign Up
                </span>
              </div>
            </div>
          </div>

          {/* SIGNUP */}
          <div
            className="login-page"
            ref={(el) => {
              if (el) pagesRef.current[2] = el;
            }}
          >
            <div className="login-form">
              <img src="/assets/icons/SaiDami.png" />

              <input
                placeholder="Email"
                value={signup.email}
                onChange={(e) =>
                  setSignup({ ...signup, email: e.target.value })
                }
              />

              <div className="login-row">
                <button onClick={sendSignupOtp} disabled={loading.signupOtp}>
                  {loading.signupOtp ? (
                    <>
                      <Spinner /> Sending...
                    </>
                  ) : (
                    "Send OTP"
                  )}
                </button>

                <input
                  placeholder="OTP"
                  value={signup.otp}
                  onChange={(e) =>
                    setSignup({ ...signup, otp: e.target.value })
                  }
                />
              </div>

              <input
                type="password"
                placeholder="Password"
                value={signup.password}
                onChange={(e) =>
                  setSignup({ ...signup, password: e.target.value })
                }
              />

              <input
                type="password"
                placeholder="Confirm Password"
                value={signup.confirmPassword}
                onChange={(e) =>
                  setSignup({ ...signup, confirmPassword: e.target.value })
                }
              />

              <button
                className="login-primary-btn"
                onClick={handleSignup}
                disabled={loading.signup}
              >
                {loading.signup ? (
                  <>
                    <Spinner /> Creating...
                  </>
                ) : (
                  "Create Account"
                )}
              </button>

              <div className="login-links">
                <span className="login-link" onClick={() => goTo(5)}>
                  Help
                </span>
                <span className="login-link" onClick={() => goTo(2)}>
                  Already have an account? Login
                </span>
              </div>
            </div>
          </div>

          {/* FORGOT PASSWORD */}
          <div
            className="login-page"
            ref={(el) => {
              if (el) pagesRef.current[3] = el;
            }}
          >
            <div className="login-form">
              <img src="/assets/icons/SaiDami.png" />

              <input
                placeholder="Registered Email"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
              />

              <button
                className="login-primary-btn"
                onClick={handleForgotPassword}
                disabled={loading.reset}
              >
                {loading.reset ? (
                  <>
                    <Spinner /> Sending...
                  </>
                ) : (
                  "Reset Password"
                )}
              </button>

              <div className="login-links">
                <span className="login-link" onClick={() => goTo(5)}>
                  Help
                </span>
                <span className="login-link" onClick={() => goTo(2)}>
                  Back to Login
                </span>
              </div>
            </div>
          </div>

          {/* HELP */}
          <div
            className="login-page"
            ref={(el) => {
              if (el) pagesRef.current[4] = el;
            }}
          >
            <div
              className="login-form flex flex-col h-full p-4 gap-3
               bg-gradient-to-br from-sky-500 via-indigo-500 to-purple-600
               text-white"
            >
              <img src="/assets/icons/SaiDami.png" className="w-14 mx-auto" />

              <div className="flex-1 flex flex-col items-center justify-center text-center gap-3">
                <h3 className="text-lg font-semibold tracking-wide">
                  Need Help?
                </h3>

                <ul className="space-y-2 text-sm text-white/90">
                  <li>• Account creation issues</li>
                  <li>• Login & OTP problems</li>
                  <li>• Password recovery</li>
                  <li>• Contact support</li>
                </ul>
              </div>

              <div className="text-center text-xs text-white/90">
                <div>
                  For support contact{" "}
                  <span className="font-semibold text-yellow-300">
                    support@saidam.com
                  </span>
                </div>
                <div className="font-bold mt-1">Thanks for Visiting</div>
              </div>

              <div className="login-links text-xs text-white mt-2">
                <span
                  className="login-link hover:text-yellow-300"
                  onClick={() => goTo(1)}
                >
                  Front Page
                </span>
                <span
                  className="login-link hover:text-yellow-300"
                  onClick={() => goTo(2)}
                >
                  Login
                </span>
                <span
                  className="login-link hover:text-yellow-300"
                  onClick={() => goTo(4)}
                >
                  Forgot Password
                </span>
                <span
                  className="login-link hover:text-yellow-300"
                  onClick={() => goTo(3)}
                >
                  Signup
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
