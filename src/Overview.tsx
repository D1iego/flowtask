import { useLanguage } from "./Language";
import { useState } from "react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { ListChecks, CircleCheck, Clock3, TriangleAlert } from "lucide-react";
import { day, status, states, palette, type Task } from "./data";

export default function Overview({
  tasks,
  filter,
}: {
  tasks: Task[];
  filter: (s: number) => void;
}) {
  const { tr, locale } = useLanguage();
  const [period, setPeriod] = useState(7);
  const series = Array.from({ length: period }, (_, i) => {
    const date = day(i - period + 1);
    return {
      date,
      label: new Date(date + "T12:00").toLocaleDateString(
        locale,
        period === 7
          ? { weekday: "short" }
          : { month: "short", day: "numeric" },
      ),
      Created: tasks.filter((t) => t.created === date).length,
      Completed: tasks.filter((t) => t.completed === date).length,
    };
  });
  const groups = [2, 1, 4, 0, 3].map((s) => ({
    s,
    name: tr(states[s]),
    value: tasks.filter((t) => status(t) === s).length,
    color: s === 2 ? "#6857ef" : s === 1 ? "#54a7fc" : palette[s],
  }));
  return (
    <>
      <div className="stats">
        {[-1, 2, 1, 3].map((s, i) => {
          const Icon = [ListChecks, CircleCheck, Clock3, TriangleAlert][i];
          const color = s < 0 ? "#6857ef" : palette[s];
          const values = Array.from({ length: 10 }, (_, j) => {
            const date = day(j - 9);
            return {
              v: tasks.filter(
                (t) => t.created <= date && (s < 0 || status(t, date) === s),
              ).length,
            };
          });
          return (
            <button className="card stat" key={s} onClick={() => filter(s)}>
              <div className="flex items-center gap-3">
                <span
                  className="icon"
                  style={{ color, background: color + "18" }}
                >
                  <Icon size={19} />
                </span>
                {s < 0 ? tr("Total tasks") : tr(states[s])}
              </div>
              <div className="flex items-center justify-between mt-3">
                <strong>{values[9].v}</strong>
                <AreaChart
                  width={86}
                  height={36}
                  data={values}
                  margin={{ top: 4, right: 2, left: 2, bottom: 1 }}
                >
                  <defs>
                    <linearGradient
                      id={"spark" + i}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop stopColor={color} stopOpacity=".25" />
                      <stop offset="100%" stopColor={color} stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="v"
                    stroke={color}
                    strokeWidth={2}
                    fill={"url(#spark" + i + ")"}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </div>
            </button>
          );
        })}
      </div>
      <div className="charts">
        <section className="card">
          <div className="flex justify-between items-center">
            <h2>{tr("Task activity")}</h2>
            <select
              aria-label={tr("Activity period")}
              value={period}
              onChange={(e) => setPeriod(+e.target.value)}
            >
              <option value="7">{tr("Last 7 days")}</option>
              <option value="14">{tr("Last 14 days")}</option>
            </select>
          </div>
          <div className="flex gap-5 my-4 text-xs muted">
            <span>
              <i style={{ background: "var(--line)" }} />
              {tr("Completed")}
            </span>
            <span>
              <i style={{ background: "#53b9ef" }} />
              {tr("Created")}
            </span>
          </div>
          <ResponsiveContainer width="100%" height={185}>
            <AreaChart
              data={series}
              margin={{ top: 6, right: 16, bottom: 0, left: 0 }}
            >
              <defs>
                <linearGradient id="purple" x1="0" y1="0" x2="0" y2="1">
                  <stop stopColor="#7964fb" stopOpacity=".23" />
                  <stop offset="100%" stopColor="#7964fb" stopOpacity=".01" />
                </linearGradient>
              </defs>
              <CartesianGrid
                vertical={false}
                strokeDasharray="4 4"
                stroke="var(--border)"
              />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                fontSize={11}
                stroke="var(--muted)"
              />
              <YAxis
                width={25}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
                fontSize={11}
                stroke="var(--muted)"
              />
              <Tooltip
                labelFormatter={(_, p) => p[0]?.payload.date}
                contentStyle={{
                  borderRadius: 10,
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                }}
                itemStyle={{ color: "var(--ink)" }}
              />
              <Area
                dataKey="Created"
                name={tr("Created")}
                stroke="#53b9ef"
                strokeDasharray="5 5"
                type="monotone"
                fill="none"
                strokeWidth={2.5}
              />
              <Area
                dataKey="Completed"
                name={tr("Completed")}
                stroke="var(--line)"
                type="monotone"
                strokeWidth={3}
                fill="url(#purple)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </section>
        <section className="card">
          <h2>{tr("Task status")}</h2>
          <div className="donut">
            <div className="relative grid place-items-center">
              <PieChart width={180} height={180}>
                <Pie
                  stroke="var(--surface)"
                  data={groups}
                  dataKey="value"
                  innerRadius={63}
                  outerRadius={87}
                  startAngle={90}
                  endAngle={-270}
                  paddingAngle={2}
                  cornerRadius={4}
                  isAnimationActive={false}
                >
                  {groups.map((g) => (
                    <Cell key={g.s} fill={g.color} />
                  ))}
                </Pie>
              </PieChart>
              <div className="absolute text-center pointer-events-none">
                <strong>{tasks.length}</strong>
                <div className="muted text-xs">{tr("Total tasks")}</div>
              </div>
            </div>
            <div className="grow">
              {groups.map((g) => (
                <button
                  key={g.s}
                  onClick={() => filter(g.s)}
                  className="flex w-full items-center py-2"
                >
                  <i style={{ background: g.color }} />
                  {g.name}
                  <b className="ml-auto pl-3">{g.value}</b>
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
