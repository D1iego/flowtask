import { linkError } from "./cloud";
import Theme from "./Theme";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowRight,
  ChevronRight,
  Eye,
  EyeOff,
  LayoutDashboard,
  LockKeyhole,
  Check,
  CalendarDays,
  Clock3,
  Columns3,
} from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { cloud, loadWorkspace, demo, type Workspace } from "./cloud";
import App from "./App";
import "./access.css";

import { Logo } from "./Logo";
function Preview() {
  return (
    <div className="showcase" aria-hidden>
      <div className="sample">
        <div className="flex items-center gap-3">
          <Columns3 size={19} color="#6554eb" /> Website redesign{" "}
          <ChevronRight size={15} /> <span className="muted">Board</span>
        </div>
        <div className="samplegrid">
          {["To do", "In progress", "Completed"].map((label, i) => (
            <div key={label}>
              <b>
                <i
                  style={{ background: ["#f4b849", "#548af9", "#16b588"][i] }}
                />
                {label}
              </b>
              {[
                ["Write hero copy", "Design icons"],
                ["Build homepage", "Review layouts"],
                ["Choose colors", "Create sitemap"],
              ][i].map((title, j) => (
                <div key={title} className="samplecard">
                  {i === 1 && !j && (
                    <div className="miniart">
                      <div />
                      <div />
                      <div />
                    </div>
                  )}
                  <span className={"tag " + (j ? "Medium" : "Low")}>
                    {j ? "Design" : "Website"}
                  </span>
                  <div className="my-3">{title}</div>
                  <div className="flex items-center justify-between muted">
                    {i === 2 ? (
                      <Check size={17} color="#148663" />
                    ) : j ? (
                      <Clock3 size={15} />
                    ) : (
                      <CalendarDays size={15} />
                    )}
                    <span className="avatar">{["AM", "JL", "SK"][i]}</span>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="pitch">Every project in view.</div>
      <div>Plan your week, move tasks and track progress.</div>
    </div>
  );
}
type Mode = "resend" | "login" | "signup" | "forgot" | "reset";
const titles = {
  resend: "Resend confirmation",
  login: "Welcome back",
  signup: "Create your account",
  forgot: "Reset your password",
  reset: "Set a new password",
};
function Login({
  enter,
  reset,
  finish,
}: {
  enter: () => void;
  reset: boolean;
  finish: () => void;
}) {
  const [mode, switchTo] = useState<Mode>(reset ? "reset" : "login");
  const [message, tell] = useState(""),
    [error, fail] = useState(
      linkError === "otp_expired"
        ? "This email link expired or was already used. Try signing in, request another confirmation or reset your password."
        : linkError
          ? "This email link is invalid. Request a new one."
          : "",
    ),
    [emailValue, setEmail] = useState(""),
    [busy, setBusy] = useState(false),
    [visible, show] = useState(false);
  const resend = mode === "resend",
    signup = mode === "signup",
    forgot = mode === "forgot";
  function change(next: Mode) {
    switchTo(next);
    tell("");
    fail("");
    show(false);
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!cloud || busy) return;
    const fields = new FormData(e.currentTarget);
    const email = String(fields.get("email")).trim(),
      password = String(fields.get("password"));
    const redirectTo = location.origin + location.pathname;
    setBusy(true);
    fail("");
    tell("");
    try {
      if (resend) {
        const { error } = await cloud.auth.resend({
          type: "signup",
          email,
          options: { emailRedirectTo: redirectTo },
        });
        if (error) throw error;
        change("login");
        tell(
          "If your email is still unconfirmed, check your inbox for a new link. Use only the latest email.",
        );
      } else if (forgot) {
        const { error } = await cloud.auth.resetPasswordForEmail(email, {
          redirectTo,
        });
        if (error) throw error;
        tell("Check your email for a password reset link.");
      } else if (reset) {
        const { error } = await cloud.auth.updateUser({ password });
        if (error) throw error;
        finish();
      } else if (signup) {
        const { data, error } = await cloud.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: String(fields.get("name")).trim() },
            emailRedirectTo: redirectTo,
          },
        });
        if (error) throw error;
        if (!data.session) {
          change("login");
          tell("Check your email to confirm your account before signing in.");
        }
      } else {
        const { error } = await cloud.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      }
    } catch (ex) {
      fail(
        ex instanceof Error && "code" in ex && ex.code === "email_not_confirmed"
          ? "Confirm your email before signing in, or request a new link."
          : ex instanceof Error &&
              "code" in ex &&
              ex.code === "over_email_send_rate_limit"
            ? "Too many email requests. Please wait before trying again."
            : ex instanceof Error &&
                /email address not authorized/i.test(ex.message)
              ? "Email delivery is limited to the project team. Try the demo workspace instead."
              : ex instanceof Error
                ? ex.message
                : "Something went wrong. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="access">
      <div className="entry">
        <div className="flex items-center justify-between">
          <Logo />
          <Theme />
        </div>
        <div className="entrybody">
          <h1>{cloud ? titles[mode] : "Explore FlowTask"}</h1>
          <p>
            {!cloud
              ? "Try a sample workspace with four projects. Changes stay in this browser."
              : resend
                ? "Enter the email you used to create your account."
                : signup
                  ? "Start your personal workspace."
                  : forgot
                    ? "Enter your email to get a reset link."
                    : reset
                      ? "Use at least eight characters."
                      : "Sign in to your workspace."}
          </p>
          {cloud && (
            <form key={mode} onSubmit={submit}>
              {signup && (
                <label>
                  Full name
                  <input
                    autoComplete="name"
                    name="name"
                    maxLength={50}
                    required
                    pattern=".*\S.*"
                    placeholder="Alex Morgan"
                  />
                </label>
              )}
              {!reset && (
                <label>
                  Email address
                  <input
                    name="email"
                    value={emailValue}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    type="email"
                    required
                    placeholder="you@example.com"
                  />
                </label>
              )}
              {!forgot && !resend && (
                <div className="pass">
                  <label>
                    Password
                    <input
                      name="password"
                      type={visible ? "text" : "password"}
                      autoComplete={
                        mode === "login" ? "current-password" : "new-password"
                      }
                      required
                      minLength={mode === "login" ? 1 : 8}
                      placeholder={
                        mode === "login"
                          ? "Enter your password"
                          : "At least 8 characters"
                      }
                    />
                  </label>
                  <button
                    aria-label={visible ? "Hide password" : "Show password"}
                    type="button"
                    onClick={() => show(!visible)}
                  >
                    {visible ? <EyeOff /> : <Eye />}
                  </button>
                </div>
              )}
              {mode === "login" && (
                <div className="flex flex-wrap gap-3 justify-between">
                  <button
                    className="link"
                    disabled={busy}
                    type="button"
                    onClick={() => change("resend")}
                  >
                    Resend confirmation
                  </button>
                  <button
                    className="link justify-self-end"
                    disabled={busy}
                    type="button"
                    onClick={() => change("forgot")}
                  >
                    Forgot password?
                  </button>
                </div>
              )}
              {error && (
                <div role="alert" className="late">
                  {error}
                </div>
              )}
              {message && <div role="status">{message}</div>}
              <button disabled={busy} className="primary justify-center">
                {busy
                  ? "Please wait…"
                  : resend
                    ? "Send confirmation link"
                    : signup
                      ? "Create account"
                      : forgot
                        ? "Send reset link"
                        : reset
                          ? "Save password"
                          : "Sign in"}{" "}
                <ArrowRight />
              </button>
              {!reset && (
                <div className="text-center muted">
                  {mode === "login"
                    ? "New to FlowTask? "
                    : signup
                      ? "Already registered? "
                      : ""}
                  <button
                    type="button"
                    disabled={busy}
                    className="link inline-flex"
                    onClick={() =>
                      change(mode === "login" ? "signup" : "login")
                    }
                  >
                    {mode === "login" ? "Create account" : "Back to sign in"}
                  </button>
                </div>
              )}
            </form>
          )}
          {!reset && (
            <>
              <button
                disabled={busy}
                className={
                  cloud ? "guest" : "primary w-full justify-center mt-6"
                }
                onClick={enter}
              >
                <LayoutDashboard />
                Try demo workspace
              </button>
              <div className="privacy">
                <LockKeyhole size={14} />
                {cloud
                  ? "Demo data stays on this device."
                  : "Cloud sign-in is unavailable in this demo."}
              </div>
            </>
          )}
        </div>
      </div>
      <Preview />
    </div>
  );
}

function WorkspaceLoader({
  user,
  exit,
}: {
  user: User | null;
  exit: () => Promise<void>;
}) {
  const [initial, set] = useState<Workspace>(),
    [error, fail] = useState(false),
    [attempt, retry] = useState(0);
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const result = user ? await loadWorkspace(user.id) : demo();
        if (active) set(result);
      } catch {
        if (active) fail(true);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [attempt, user?.id]);
  if (!initial)
    return (
      <div className="grid place-content-center min-h-screen gap-4">
        {error ? (
          <>
            <p role="alert">Could not load the workspace.</p>
            <button
              className="primary"
              onClick={() => {
                fail(false);
                retry(attempt + 1);
              }}
            >
              Retry
            </button>
            <button onClick={exit}>Back to sign in</button>
          </>
        ) : (
          "Loading your workspace…"
        )}
      </div>
    );
  return <App initial={initial} user={user} exit={exit} />;
}

export default function Access() {
  const [user, setUser] = useState<User | null | undefined>(
    cloud ? undefined : null,
  );
  const [guest, setGuest] = useState(
    () => !linkError && sessionStorage.getItem("flow-guest") === "yes",
  );
  const [reset, setReset] = useState(
    () =>
      location.hash.includes("type=recovery") ||
      sessionStorage.getItem("flow-reset") === "yes",
  );
  useEffect(() => {
    if (!cloud) return;
    if (linkError) history.replaceState(null, "", location.pathname);
    const { data } = cloud.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") {
        sessionStorage.setItem("flow-reset", "yes");
        setReset(true);
      }
      if (!session) {
        sessionStorage.removeItem("flow-reset");
        setReset(false);
      }
      if (session) {
        sessionStorage.removeItem("flow-guest");
        setGuest(false);
      }
      setUser(session?.user ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  async function exit() {
    if (user && cloud) {
      const { error } = await cloud.auth.signOut({ scope: "local" });
      if (error) {
        window.alert(
          "Could not sign out. Check your connection and try again.",
        );
        return;
      }
    }
    sessionStorage.removeItem("flow-guest");
    setGuest(false);
  }
  if (user === undefined) return <Logo />;
  if (reset || (!user && !guest))
    return (
      <Login
        key={String(reset)}
        reset={reset}
        finish={() => {
          sessionStorage.removeItem("flow-reset");
          setReset(false);
        }}
        enter={() => {
          sessionStorage.setItem("flow-guest", "yes");
          setGuest(true);
        }}
      />
    );
  return <WorkspaceLoader key={user?.id ?? "guest"} user={user} exit={exit} />;
}
