import { useLanguage } from "./Language";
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
  const { tr } = useLanguage();
  return (
    <div className="showcase" aria-hidden>
      <div className="sample">
        <div className="flex items-center gap-3">
          <Columns3 size={19} color="#6554eb" /> {tr("Website redesign")}{" "}
          <ChevronRight size={15} />{" "}
          <span className="muted">{tr("Board")}</span>
        </div>
        <div className="samplegrid">
          {[tr("To do"), tr("In progress"), tr("Completed")].map((label, i) => (
            <div key={label}>
              <b>
                <i
                  style={{ background: ["#f4b849", "#548af9", "#16b588"][i] }}
                />
                {label}
              </b>
              {[
                [tr("Write hero copy"), tr("Design icons")],
                [tr("Build homepage"), tr("Review layouts")],
                [tr("Choose colors"), tr("Create sitemap")],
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
                    {j ? tr("Design") : tr("Website")}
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
      <div className="pitch">{tr("Every project in view.")}</div>
      <div>{tr("Plan your week, move tasks and track progress.")}</div>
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
  const { tr } = useLanguage();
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
          <h1>{cloud ? tr(titles[mode]) : tr("Explore FlowTask")}</h1>
          <p>
            {!cloud
              ? tr(
                  "Try a sample workspace with four projects. Changes stay in this browser.",
                )
              : resend
                ? tr("Enter the email you used to create your account.")
                : signup
                  ? tr("Start your personal workspace.")
                  : forgot
                    ? tr("Enter your email to get a reset link.")
                    : reset
                      ? tr("Use at least eight characters.")
                      : tr("Sign in to your workspace.")}
          </p>
          {cloud && (
            <form key={mode} onSubmit={submit}>
              {signup && (
                <label>
                  {tr("Full name")}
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
                  {tr("Email address")}
                  <input
                    name="email"
                    value={emailValue}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    type="email"
                    required
                    placeholder={tr("you@example.com")}
                  />
                </label>
              )}
              {!forgot && !resend && (
                <div className="pass">
                  <label>
                    {tr("Password")}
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
                          ? tr("Enter your password")
                          : tr("At least 8 characters")
                      }
                    />
                  </label>
                  <button
                    aria-label={
                      visible ? tr("Hide password") : tr("Show password")
                    }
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
                    {tr("Resend confirmation")}
                  </button>
                  <button
                    className="link justify-self-end"
                    disabled={busy}
                    type="button"
                    onClick={() => change("forgot")}
                  >
                    {tr("Forgot password?")}
                  </button>
                </div>
              )}
              {error && (
                <div role="alert" className="late">
                  {tr(error)}
                </div>
              )}
              {message && <div role="status">{tr(message)}</div>}
              <button disabled={busy} className="primary justify-center">
                {busy
                  ? tr("Please wait…")
                  : resend
                    ? tr("Send confirmation link")
                    : signup
                      ? tr("Create account")
                      : forgot
                        ? tr("Send reset link")
                        : reset
                          ? tr("Save password")
                          : tr("Sign in")}{" "}
                <ArrowRight />
              </button>
              {!reset && (
                <div className="text-center muted">
                  {mode === "login"
                    ? tr("New to FlowTask?") + " "
                    : signup
                      ? tr("Already registered?") + " "
                      : ""}
                  <button
                    type="button"
                    disabled={busy}
                    className="link inline-flex"
                    onClick={() =>
                      change(mode === "login" ? "signup" : "login")
                    }
                  >
                    {mode === "login"
                      ? tr("Create account")
                      : tr("Back to sign in")}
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
                {tr("Try demo workspace")}
              </button>
              <div className="privacy">
                <LockKeyhole size={14} />
                {cloud
                  ? tr("Demo data stays on this device.")
                  : tr("Cloud sign-in is unavailable in this demo.")}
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
  const { tr } = useLanguage();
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
            <p role="alert">{tr("Could not load the workspace.")}</p>
            <button
              className="primary"
              onClick={() => {
                fail(false);
                retry(attempt + 1);
              }}
            >
              {tr("Retry")}
            </button>
            <button onClick={exit}>{tr("Back to sign in")}</button>
          </>
        ) : (
          tr("Loading your workspace…")
        )}
      </div>
    );
  return <App initial={initial} user={user} exit={exit} />;
}

export default function Access() {
  const { tr } = useLanguage();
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
          tr("Could not sign out. Check your connection and try again."),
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
