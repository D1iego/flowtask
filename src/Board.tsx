import { useLanguage } from "./Language";
import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  useDraggable,
  rectIntersection,
} from "@dnd-kit/core";
import { CalendarDays, GripVertical } from "lucide-react";
import { type Task, stage, move, columns, states, colors, day } from "./data";

type Actions = {
  projects: string[];
  edit: (t: Task) => void;
  update: (t: Task) => void;
};

function Ticket({ task, edit, update, projects }: Actions & { task: Task }) {
  const { tr, locale } = useLanguage();
  const { listeners, setNodeRef, isDragging } = useDraggable({ id: task.id });
  const late = !task.completed && task.due < day();
  return (
    <article
      ref={setNodeRef}
      className={"ticket " + (isDragging ? "moving" : "")}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="projectName">
          <i style={{ background: colors[task.project % colors.length] }} />
          {projects[task.project]}
        </span>
        <span className="handle" {...listeners} title={tr("Drag to move")}>
          <GripVertical size={18} />
        </span>
      </div>
      <button className="ticketTitle" onClick={() => edit(task)}>
        {task.title}
      </button>
      <div className="flex items-center justify-between gap-1">
        <span className={"tag " + task.priority}>{tr(task.priority)}</span>
        <span
          className={"flex gap-1 items-center " + (late ? "late" : "muted")}
        >
          <CalendarDays size={14} />
          {late ? tr("Overdue ·") + " " : ""}
          {task.due === day()
            ? tr("Today")
            : new Date(task.due + "T12:00").toLocaleDateString(locale, {
                month: "short",
                day: "numeric",
              })}
        </span>
      </div>
      <select
        aria-label={tr("Move") + " " + task.title}
        value={stage(task)}
        onChange={(e) => update(move(task, +e.target.value))}
      >
        {columns.map((s) => (
          <option key={s} value={s}>
            {tr(states[s])}
          </option>
        ))}
      </select>
    </article>
  );
}
function Lane({
  s,
  tasks,
  ...actions
}: Actions & { s: number; tasks: Task[] }) {
  const { tr } = useLanguage();
  const { isOver, setNodeRef } = useDroppable({ id: s });
  return (
    <section
      ref={setNodeRef}
      className={"lane s" + s + (isOver ? " target" : "")}
    >
      <h2>
        <i />
        {tr(states[s])} <span>{tasks.length}</span>
      </h2>
      {tasks.map((task) => (
        <Ticket key={task.id} task={task} {...actions} />
      ))}
      {!tasks.length && (
        <p className="text-center py-8">{tr("Drop tasks here")}</p>
      )}
    </section>
  );
}
export default function Board({
  tasks,
  project,
  setProject,
  ...actions
}: Actions & {
  tasks: Task[];
  project: number;
  setProject: (p: number) => void;
}) {
  const { tr } = useLanguage();
  const [active, setActive] = useState<Task>();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );
  const visible = tasks.filter((t) => project === -1 || project === t.project);
  return (
    <div>
      <div className="boardTools">
        <select
          aria-label={tr("Filter by project")}
          value={project}
          onChange={(e) => setProject(+e.target.value)}
        >
          <option value={-1}>{tr("All projects")}</option>
          {actions.projects.map((p, i) => (
            <option value={i} key={p}>
              {p}
            </option>
          ))}
        </select>
        <p>{tr("Drag by the grip or use the status menu to move tasks.")}</p>
      </div>
      <DndContext
        sensors={sensors}
        collisionDetection={rectIntersection}
        onDragStart={({ active }) =>
          setActive(visible.find((t) => t.id === active.id))
        }
        onDragCancel={() => setActive(undefined)}
        onDragEnd={({ over }) => {
          if (active && over && stage(active) !== over.id)
            actions.update(move(active, Number(over.id)));
          setActive(undefined);
        }}
      >
        <div className="board">
          {columns.map((s) => (
            <Lane
              key={s}
              s={s}
              tasks={visible.filter((t) => stage(t) === s)}
              {...actions}
            />
          ))}
        </div>
        <DragOverlay dropAnimation={null}>
          {active ? (
            <div className="ticket floating">{active.title}</div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
