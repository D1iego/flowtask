import { ChevronLeft, ChevronRight } from "lucide-react";
import { colors, day, status, type Task } from "./data";
import "./calendar.css";

type Props = {
  tasks: Task[];
  selected: string;
  select: (date: string) => void;
  filter: number;
};

function key(d: Date) {
  return [
    String(d.getFullYear()).padStart(4, "0"),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export default function Calendar({ tasks, selected, select, filter }: Props) {
  const current = new Date(selected + "T12:00:00");
  const today = day();
  const first = new Date(current);
  first.setDate(1);
  const offset = (first.getDay() + 6) % 7;
  const end = new Date(first);
  end.setMonth(end.getMonth() + 1, 0);
  const length = Math.ceil((offset + end.getDate()) / 7) * 7;
  const byDate = new Map<string, Task[]>();
  for (const t of tasks) {
    if (filter !== -1 && status(t) !== filter) continue;
    const list = byDate.get(t.due) ?? [];
    list.push(t);
    byDate.set(t.due, list);
  }
  function shift(delta: number) {
    const date = new Date(first);
    date.setMonth(first.getMonth() + delta);
    const last = new Date(date);
    last.setMonth(last.getMonth() + 1, 0);
    date.setDate(Math.min(current.getDate(), last.getDate()));
    select(key(date));
  }
  return (
    <section className="card month" aria-label="Monthly calendar">
      <div className="monthNav">
        <h2 aria-live="polite">
          {current.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
        </h2>
        <button onClick={() => select(today)}>Today</button>
        <button
          aria-label="Previous month"
          disabled={selected.startsWith("0001-01")}
          onClick={() => shift(-1)}
        >
          <ChevronLeft />
        </button>
        <button
          aria-label="Next month"
          disabled={selected.startsWith("9999-12")}
          onClick={() => shift(1)}
        >
          <ChevronRight />
        </button>
      </div>
      <div className="days">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <span key={d}>{d}</span>
        ))}
        {Array.from({ length }, (_, i) => {
          const date = new Date(first);
          date.setDate(1 - offset + i);
          const iso = key(date);
          const list = byDate.get(iso) ?? [];
          const late = list.filter((t) => status(t) === 3).length;
          const label = date.toLocaleDateString("en-US", { dateStyle: "long" });
          return (
            <button
              key={iso}
              aria-pressed={iso === selected}
              aria-current={iso === today ? "date" : undefined}
              disabled={date.getFullYear() < 1 || date.getFullYear() > 9999}
              aria-label={
                label + ", " + list.length + " tasks, " + late + " overdue"
              }
              onClick={() => select(iso)}
              className={
                date.getMonth() === current.getMonth() ? "" : "otherMonth"
              }
            >
              <span className="dateNumber">{date.getDate()}</span>
              {list.length > 0 && (
                <>
                  <span className="dayCount">{list.length}</span>
                  <div className="dayTasks">
                    {list.slice(0, 2).map((t) => (
                      <div
                        key={t.id}
                        title={t.title}
                        className={
                          t.completed
                            ? "line-through muted"
                            : status(t) === 3
                              ? "late"
                              : ""
                        }
                      >
                        <i
                          style={{
                            background: colors[t.project % colors.length],
                          }}
                        />
                        {t.title}
                      </div>
                    ))}
                    {list.length > 2 && (
                      <span className="muted">+{list.length - 2} more</span>
                    )}
                  </div>
                </>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
