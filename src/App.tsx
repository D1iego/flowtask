import { useLanguage } from "./Language";
import Calendar from "./Calendar";
import Theme from "./Theme";
import Projects from "./Projects";
import { removeProject } from "./projects";
import Board from "./Board";
import { stage, move, columns } from "./data";
import { Columns3 } from "lucide-react";
import { useState, useEffect, useRef } from "react";

import {
  LayoutDashboard,
  SquareCheckBig,
  CalendarDays,
  FolderOpen,
  Plus,
  Search,
  Bell,
  PanelLeft,
  ArrowRight,
  X,
  ChevronRight,
  Circle,
  CircleCheck,
  Settings2,
} from "lucide-react";

import { colors, day, status, states, priorities, type Task } from "./data";
import Overview from "./Overview";

import { Logo } from "./Logo";
import type { User } from "@supabase/supabase-js";
import { Conflict, save, type Workspace } from "./cloud";
import { LogOut } from "lucide-react";

export default function App({
  initial,
  user,
  exit,
}: {
  initial: Workspace;
  user: User | null;
  exit: () => Promise<void>;
}) {
  const { tr, locale, isSpanish, count } = useLanguage();
  const [workspace, setWorkspace] = useState(initial);
  const { projects, tasks } = workspace;
  const [saving, setSaving] = useState(false);
  const [failure, fail] = useState<"conflict" | "error" | null>(null);
  const [proposal, setProposal] = useState("");
  const projectDialog = useRef<HTMLDialogElement>(null);
  const name = user
    ? String(
        user.user_metadata?.display_name ||
          user.email?.split("@")[0] ||
          tr("User"),
      ).trim()
    : "Alex Morgan";
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((v) => v[0])
    .join("")
    .toUpperCase();
  const locked = useRef(false);
  async function commit(
    changes: Partial<Pick<Workspace, "tasks" | "projects">>,
  ) {
    if (locked.current) return false;
    locked.current = true;
    const next = { ...workspace, ...changes, revision: workspace.revision + 1 };
    setSaving(true);
    fail(null);
    try {
      await save(user?.id ?? null, next);
      setWorkspace(next);
      return true;
    } catch (error) {
      fail(error instanceof Conflict ? "conflict" : "error");
      return false;
    } finally {
      locked.current = false;
      setSaving(false);
    }
  }
  useEffect(() => {
    if (!saving) return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [saving]);
  const notice = failure && (
    <div className="saveError" role="alert">
      {failure === "conflict" ? (
        <>
          {tr("This workspace changed elsewhere. Your edit was not saved.")}{" "}
          <button className="underline" onClick={() => location.reload()}>
            {tr("Reload latest version")}
          </button>
        </>
      ) : (
        tr("Could not save changes. Try again.")
      )}
    </div>
  );
  const [page, setPage] = useState("Dashboard"),
    [query, search] = useState(""),
    [filter, setFilter] = useState(-1),
    [date, setDate] = useState(day()),
    [menu, toggle] = useState(false);
  const [draft, edit] = useState<Task | null>(null);
  const dialog = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (draft) dialog.current?.showModal();
  }, [draft]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        input.current?.focus();
      }
      if (e.key === "Escape") toggle(false);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  function go(p: string, s = -1) {
    setPage(p);
    setFilter(s);
    search("");
    toggle(false);
    window.scrollTo(0, 0);
  }
  const home = page === "Dashboard",
    cal = page === "Calendar";
  const shown = tasks.filter(
    (t) =>
      (!cal || date === t.due) &&
      (!projects.includes(page) || projects[t.project] === page) &&
      (filter === -1 || status(t) === filter) &&
      (t.title + " " + projects[t.project])
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  const update = (task: Task) =>
    commit({
      tasks: tasks.some((t) => t.id === task.id)
        ? tasks.map((t) => (t.id === task.id ? task : t))
        : [task, ...tasks],
    });
  const board = page === "Kanban";
  const [project, setProject] = useState(-1);
  const nav = ["Dashboard", "My tasks", "Kanban", "Calendar", "Projects"];

  const [editing, setEditing] = useState(-1);
  const [deleting, setDeleting] = useState(false);
  const [target, setTarget] = useState(0);
  const affected = tasks.filter((t) => t.project === editing).length;
  function manage(index = -1, remove = false) {
    setEditing(index);
    setProposal(projects[index] ?? "");
    setDeleting(remove);
    setTarget(index === 0 ? 1 : 0);
    projectDialog.current?.showModal();
  }
  const taken = [...projects, ...nav].some(
    (p, i) =>
      i !== editing && p.toLowerCase() === proposal.trim().toLowerCase(),
  );
  const portfolio = page === "Projects";
  async function submitProject() {
    const title = proposal.trim();
    if (!deleting && (!title || taken)) return;
    const changes = deleting
      ? removeProject(projects, tasks, editing, target)
      : {
          projects:
            editing < 0
              ? [...projects, title]
              : projects.map((p, i) => (i === editing ? title : p)),
        };
    if (await commit(changes)) {
      projectDialog.current?.close();
      setProject(-1);
      if (editing < 0 || !portfolio) go(title);
    }
  }
  return (
    <div inert={saving} className={menu ? "shell switched" : "shell"}>
      <button
        className="backdrop"
        aria-label={tr("Close navigation")}
        onClick={() => toggle(false)}
      />
      <aside>
        <Logo />
        <small>{tr("Workspace")}</small>
        {nav.map((p, i) => {
          const Icon = [
            LayoutDashboard,
            SquareCheckBig,
            Columns3,
            CalendarDays,
            FolderOpen,
          ][i];
          return (
            <button
              key={p}
              className={page === p ? "active" : ""}
              onClick={() => go(p)}
            >
              <Icon />
              {tr(p)}
              {i === 1 && <em>{tasks.filter((t) => !t.completed).length}</em>}
            </button>
          );
        })}
        <small className="flex justify-between items-center">
          {tr("My projects")}
          <button
            className="newProject"
            aria-label={tr("New project")}
            onClick={() => manage()}
          >
            <Plus />
          </button>
        </small>
        {projects.map((p, i) => (
          <button
            key={p}
            className={page === p ? "active" : ""}
            onClick={() => go(p)}
          >
            <i style={{ background: colors[i % colors.length] }} />
            {p}
          </button>
        ))}
        <div className="profile">
          <span className="avatar">{initials}</span>
          <div>
            <b>{name}</b>
            <div className="muted text-xs mt-1">
              {user ? tr("Personal workspace") : tr("Demo workspace")}
            </div>
          </div>
        </div>
      </aside>
      <div className="content">
        <header>
          <button
            aria-label={tr("Toggle sidebar")}
            onClick={() => toggle(!menu)}
          >
            <PanelLeft />
          </button>
          <span className="crumb truncate">
            {nav.includes(page) ? tr(page) : page}
          </span>
          <label className="search">
            <Search />
            <input
              ref={input}
              type="search"
              placeholder={tr("Search tasks...")}
              value={query}
              onChange={(e) => {
                if (!board) go("My tasks");
                search(e.target.value);
              }}
            />
            <kbd>⌘ K</kbd>
          </label>
          <Theme />
          <button
            aria-label={tr("Show overdue tasks")}
            className="relative"
            onClick={() => go("My tasks", 3)}
          >
            <Bell />
            {tasks.some((t) => status(t) === 3) && <sup />}
          </button>
          <span className="avatar">{initials}</span>
          <button
            className="exit"
            aria-label={user ? tr("Sign out") : tr("Exit demo")}
            title={user ? tr("Sign out") : tr("Exit demo")}
            disabled={saving}
            onClick={exit}
          >
            <LogOut />
          </button>
        </header>
        <main>
          {notice}
          {saving && (
            <div role="status" className="saving">
              {tr("Saving…")}
            </div>
          )}
          <div className="heading">
            <div>
              <h1>
                {home
                  ? isSpanish
                    ? `¡Hola, ${name.split(" ")[0]}!`
                    : `Welcome back, ${name.split(" ")[0]}!`
                  : nav.includes(page)
                    ? tr(page)
                    : page}
              </h1>
              <p>
                {home
                  ? tr("Here’s what’s happening with your projects today.")
                  : portfolio
                    ? count(projects.length, "project", "projects") +
                      " · " +
                      count(
                        tasks.filter((t) => !t.completed).length,
                        "open task",
                        "open tasks",
                      )
                    : new Date().toLocaleDateString(locale, {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                      })}
              </p>
            </div>
            {portfolio ? (
              <button className="primary" onClick={() => manage()}>
                <Plus />
                {tr("New project")}
              </button>
            ) : (
              <button
                className="primary"
                onClick={() =>
                  edit({
                    id: crypto.randomUUID?.() ?? String(Date.now()),
                    title: "",
                    due: cal ? date : day(),
                    created: day(),
                    completed: "",
                    started: false,
                    project: board
                      ? Math.max(0, project)
                      : Math.max(0, projects.indexOf(page)),
                    priority: "Medium",
                  })
                }
              >
                <Plus />
                {tr("New task")}
              </button>
            )}
          </div>
          {cal && (
            <Calendar
              tasks={tasks}
              selected={date}
              select={setDate}
              filter={filter}
            />
          )}
          {home && <Overview tasks={tasks} filter={(s) => go("My tasks", s)} />}
          {portfolio ? (
            <Projects
              projects={projects}
              tasks={tasks}
              open={go}
              board={(index) => {
                setProject(index);
                go("Kanban");
              }}
              rename={(i) => manage(i)}
              remove={(i) => manage(i, true)}
            />
          ) : board ? (
            <Board
              projects={projects}
              tasks={shown}
              project={project}
              setProject={setProject}
              edit={edit}
              update={update}
            />
          ) : (
            <section className="card tablecard">
              <div className="tabletop">
                <h2>
                  {home ? (
                    tr("My tasks")
                  ) : cal ? (
                    <input
                      aria-label={tr("Select date")}
                      type="date"
                      value={date}
                      min="0001-01-01"
                      max="9999-12-31"
                      onChange={(e) => {
                        if (e.target.validity.valid && e.target.value)
                          setDate(e.target.value);
                      }}
                    />
                  ) : (
                    count(shown.length, "task", "tasks")
                  )}
                </h2>
                {home ? (
                  <button className="link" onClick={() => go("My tasks")}>
                    {tr("View all")} <ArrowRight size={16} />
                  </button>
                ) : (
                  <label className="flex items-center gap-2">
                    <Settings2 size={16} />
                    <select
                      aria-label={tr("Task status")}
                      value={filter}
                      onChange={(e) => setFilter(+e.target.value)}
                    >
                      <option value={-1}>{tr("All statuses")}</option>
                      {states.map((s, i) => (
                        <option key={s} value={i}>
                          {tr(s)}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
              <div className="row labels">
                <span>{tr("Task name")}</span>
                <span>{tr("Project")}</span>
                <span>{tr("Priority")}</span>
                <span>{tr("Due date")}</span>
                <span>{tr("Status")}</span>
              </div>
              {shown.slice(0, home ? 5 : undefined).map((t) => (
                <div className="row" key={t.id}>
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      aria-label={
                        t.completed
                          ? tr("Reopen") + " " + t.title
                          : tr("Complete") + " " + t.title
                      }
                      onClick={() =>
                        update({ ...t, completed: t.completed ? "" : day() })
                      }
                    >
                      {t.completed ? (
                        <CircleCheck color="#15b38a" />
                      ) : (
                        <Circle color="#bcc3d2" />
                      )}
                    </button>
                    <button
                      className={
                        "truncate font-medium " +
                        (t.completed ? "line-through muted" : "")
                      }
                      onClick={() => edit(t)}
                    >
                      {t.title}
                    </button>
                  </div>
                  <button
                    className="project text-left"
                    onClick={() => go(projects[t.project])}
                  >
                    <i
                      style={{ background: colors[t.project % colors.length] }}
                    />
                    {projects[t.project]}
                  </button>
                  <span className={"tag " + t.priority}>{tr(t.priority)}</span>
                  <span className="due">
                    {t.due === day()
                      ? tr("Today")
                      : t.due === day(1)
                        ? tr("Tomorrow")
                        : new Date(t.due + "T12:00").toLocaleDateString(
                            locale,
                            {
                              month: "short",
                              day: "numeric",
                            },
                          )}
                  </span>
                  <button
                    className={"tag s" + status(t)}
                    onClick={() => edit(t)}
                  >
                    <i />
                    {tr(states[status(t)])}
                  </button>
                  <button
                    aria-label={tr("Edit") + " " + t.title}
                    onClick={() => edit(t)}
                  >
                    <ChevronRight size={16} color="#939bae" />
                  </button>
                </div>
              ))}
              {!shown.length && (
                <p className="p-8 text-center">{tr("No tasks found.")}</p>
              )}
            </section>
          )}
        </main>
      </div>
      <dialog ref={projectDialog}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submitProject();
          }}
        >
          <div className="flex justify-between">
            <h2>
              {deleting
                ? tr("Delete project")
                : editing < 0
                  ? tr("New project")
                  : tr("Rename project")}
            </h2>
            <button
              type="button"
              aria-label={tr("Cancel")}
              onClick={() => projectDialog.current?.close()}
            >
              <X />
            </button>
          </div>
          {deleting ? (
            <>
              <p className="break-words">
                {tr("Remove")} <b>{projects[editing]}</b>{" "}
                {tr("from your workspace?")}
              </p>
              {affected > 0 && (
                <label>
                  {tr("Move")} {count(affected, "task", "tasks")} {tr("to")}
                  <select
                    value={target}
                    onChange={(e) => setTarget(+e.target.value)}
                  >
                    {projects.map(
                      (p, i) =>
                        i !== editing && (
                          <option key={p} value={i}>
                            {p}
                          </option>
                        ),
                    )}
                  </select>
                </label>
              )}
            </>
          ) : (
            <>
              <label>
                {tr("Project name")}
                <input
                  required
                  maxLength={38}
                  value={proposal}
                  onChange={(e) => setProposal(e.target.value)}
                />
              </label>
              {taken && (
                <div role="alert" className="late">
                  {tr("This name is already in use.")}
                </div>
              )}
            </>
          )}
          {notice}
          <button
            className={"primary justify-center " + (deleting ? "danger" : "")}
            disabled={saving || (!deleting && (!proposal.trim() || taken))}
          >
            {deleting
              ? affected
                ? tr("Move tasks and delete")
                : tr("Delete project")
              : editing < 0
                ? tr("Create project")
                : tr("Save changes")}
          </button>
        </form>
      </dialog>
      <dialog ref={dialog} onClose={() => edit(null)}>
        {draft && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (draft.title.trim()) {
                if (!(await update({ ...draft, title: draft.title.trim() })))
                  return;
                if (cal) {
                  setDate(draft.due);
                  setFilter(-1);
                } else if (!board) go("My tasks");
                dialog.current?.close();
              }
            }}
          >
            <div className="flex justify-between">
              <h2>
                {tasks.some((t) => t.id === draft.id)
                  ? tr("Edit task")
                  : tr("New task")}
              </h2>
              <button
                type="button"
                aria-label={tr("Close")}
                onClick={() => dialog.current?.close()}
              >
                <X />
              </button>
            </div>
            <label>
              {tr("Task name")}
              <input
                required
                pattern=".*\S.*"
                maxLength={120}
                value={draft.title}
                onChange={(e) => edit({ ...draft, title: e.target.value })}
              />
            </label>
            <label>
              {tr("Project")}
              <select
                value={draft.project}
                onChange={(e) => edit({ ...draft, project: +e.target.value })}
              >
                {projects.map((p, i) => (
                  <option key={p} value={i}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {tr("Priority")}
              <select
                value={draft.priority}
                onChange={(e) => edit({ ...draft, priority: e.target.value })}
              >
                {priorities.map((p) => (
                  <option key={p} value={p}>
                    {tr(p)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {tr("Due date")}
              <input
                required
                type="date"
                value={draft.due}
                onChange={(e) => edit({ ...draft, due: e.target.value })}
              />
            </label>
            <label>
              {tr("Status")}
              <select
                value={stage(draft)}
                onChange={(e) => edit(move(draft, +e.target.value))}
              >
                {columns.map((i) => (
                  <option key={i} value={i}>
                    {tr(states[i])}
                  </option>
                ))}
              </select>
            </label>
            {notice}
            <button disabled={saving} className="primary justify-center">
              {tr("Save task")}
            </button>
          </form>
        )}
      </dialog>
    </div>
  );
}
