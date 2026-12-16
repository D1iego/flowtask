import { useLanguage } from "./Language";
import { useState } from "react";
import {
  Columns3,
  ListChecks,
  Folder,
  Pencil,
  Trash2,
  CalendarDays,
} from "lucide-react";
import { colors, day, type Task } from "./data";

type Props = {
  projects: string[];
  tasks: Task[];
  open: (p: string) => void;
  board: (i: number) => void;
  rename: (i: number) => void;
  remove: (i: number) => void;
};
export default function Projects({
  projects,
  tasks,
  open,
  board,
  rename,
  remove,
}: Props) {
  const { tr, locale, count } = useLanguage();
  const [order, sort] = useState("default");
  const [filter, setFilter] = useState("all");
  const today = day();
  const rows = projects
    .map((name, i) => {
      const list = tasks.filter((t) => t.project === i);
      const pending = list.filter((t) => !t.completed);
      const done = list.length - pending.length;
      const progress = list.length ? Math.round((100 * done) / list.length) : 0;
      const late = pending.filter((t) => t.due < today).length;
      const due = pending.map((t) => t.due).sort()[0];
      return { name, i, done, total: list.length, progress, late, due };
    })
    .filter(
      (p) =>
        filter === "all" ||
        (filter === "overdue"
          ? p.late > 0
          : filter === "complete"
            ? p.total > 0 && !p.due
            : !!p.due),
    );
  if (order === "name")
    rows.sort((a, b) => a.name.localeCompare(b.name, locale));
  if (order === "progress") rows.sort((a, b) => b.progress - a.progress);
  if (order === "due")
    rows.sort((a, b) => (a.due || "z").localeCompare(b.due || "z"));
  return (
    <>
      <div className="portfolioTools">
        <div className="flex gap-2 flex-wrap">
          {["all", "active", "overdue", "complete"].map((f) => (
            <button
              key={f}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              {tr(f)}
            </button>
          ))}
        </div>
        <select
          value={order}
          aria-label={tr("Sort projects")}
          onChange={(e) => sort(e.target.value)}
        >
          <option value="default">{tr("Project order")}</option>
          <option value="name">{tr("Name A–Z")}</option>
          <option value="progress">{tr("Most progress")}</option>
          <option value="due">{tr("Earliest due date")}</option>
        </select>
      </div>
      <div className="portfolio">
        {rows.map(({ i, name, done, total, progress, late, due }) => {
          const color = colors[i % colors.length];
          return (
            <article className="card projectCard" key={name}>
              <div className="flex items-center gap-2">
                <span
                  className="icon"
                  style={{ background: color + "22", color }}
                >
                  <Folder size={20} />
                </span>
                <button className="projectTitle" onClick={() => open(name)}>
                  {name}
                </button>
                <button
                  aria-label={tr("Rename") + " " + name}
                  title={tr("Rename project")}
                  onClick={() => rename(i)}
                >
                  <Pencil />
                </button>
                {projects.length > 1 && (
                  <button
                    aria-label={tr("Delete") + " " + name}
                    title={tr("Delete project")}
                    onClick={() => remove(i)}
                  >
                    <Trash2 />
                  </button>
                )}
              </div>
              <div className="flex justify-between mt-7 mb-2">
                <span>
                  {done} {tr("of")}{" "}
                  {count(total, "task completed", "tasks completed")}
                </span>
                <b>{progress}%</b>
              </div>
              <div className="track">
                <div style={{ background: color, width: progress + "%" }} />
              </div>
              <div className="flex items-center gap-2 mt-4">
                {late > 0 ? (
                  <span className="tag High">
                    {count(late, "overdue task", "overdue tasks")}
                  </span>
                ) : due ? (
                  <>
                    <CalendarDays size={16} />{" "}
                    {due === today
                      ? tr("Due today")
                      : tr("Next due") +
                        " " +
                        new Date(due + "T12:00").toLocaleDateString(locale, {
                          month: "short",
                          day: "numeric",
                        })}
                  </>
                ) : total ? (
                  <span className="tag Low">{tr("All tasks complete")}</span>
                ) : (
                  tr("No tasks yet")
                )}
              </div>
              <div className="cardActions">
                <button onClick={() => open(name)}>
                  <ListChecks />
                  {tr("View tasks")}
                </button>
                <button onClick={() => board(i)}>
                  <Columns3 />
                  {tr("Open board")}
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {!rows.length && (
        <div className="card text-center">
          {tr("No projects match this filter.")}
        </div>
      )}
    </>
  );
}
