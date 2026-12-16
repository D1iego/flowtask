export const projects = [
  "Website redesign",
  "Mobile app",
  "Brand identity",
  "Marketing",
];
export const colors = ["#6956ef", "#3796ff", "#ee75ab", "#f7ad36"];
export const states = [
  "To do",
  "In progress",
  "Completed",
  "Overdue",
  "In review",
];
export const palette = ["#efa52b", "#517efa", "#15b38a", "#ef6071", "#9463db"];
export const priorities = ["High", "Medium", "Low"];
export function day(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export type Task = {
  id: string;
  title: string;
  project: number;
  priority: string;
  due: string;
  created: string;
  completed: string;
  started: boolean;
  review?: boolean;
};
export const status = (t: Task, date = day()) =>
  t.completed && t.completed <= date
    ? 2
    : t.due < date
      ? 3
      : t.review
        ? 4
        : t.started
          ? 1
          : 0;
const titles = [
  [
    "Finalize homepage wireframes",
    "Update navigation layout",
    "Build pricing section",
    "Review responsive styles",
    "Design footer links",
    "Prepare launch checklist",
    "Map user journeys",
    "Write hero copy",
    "Define grid system",
    "Audit accessibility",
    "Optimize images",
    "Create sitemap",
  ],
  [
    "Review onboarding flow",
    "Test push notifications",
    "Polish login screen",
    "Design empty states",
    "Fix keyboard overlap",
    "Update app icon",
    "Prototype search",
    "Check touch targets",
    "Plan beta release",
    "Review crash reports",
    "Sketch profile screen",
    "Document gestures",
  ],
  [
    "Create brand guidelines",
    "Export logo variations",
    "Prepare client mockups",
    "Select typography",
    "Choose color palette",
    "Refine wordmark",
    "Review moodboard",
    "Define icon style",
    "Collect references",
    "Create slide template",
    "Test contrast",
    "Deliver brand assets",
  ],
  [
    "Prepare launch campaign",
    "Schedule social posts",
    "Write newsletter copy",
    "Review ad creatives",
    "Plan content calendar",
    "Analyze engagement",
    "Set campaign budget",
    "Draft product announcement",
    "Research audiences",
    "Update landing copy",
    "Review analytics",
    "Publish case study",
  ],
];
export function seed(): Task[] {
  const history = (counts: number[]) =>
    counts.flatMap((n, i) => Array(n).fill(day(-i)));
  const done = history([5, 3, 7, 4, 2, 4, 1]);
  const added = history([3, 5, 4, 6, 3, 2, 5, 4, 3, 4, 2, 4, 3]);
  return Array.from({ length: 48 }, (_, i) => ({
    id: String(i),
    title: titles[i % 4][Math.floor(i / 4)],
    project: i % 4,
    priority: priorities[i % 3],
    created: added[i],
    due: day(i >= 19 && i < 22 ? -1 : i % 12),
    review: [2, 5, 8, 11].includes(i),
    started: i % 3 !== 1 && i !== 18,
    completed: done[i - 22] || "",
  }));
}

export const columns = [0, 1, 4, 2];
export const stage = (t: Task) =>
  t.completed ? 2 : t.review ? 4 : t.started ? 1 : 0;
export function move(t: Task, s: number): Task {
  return {
    ...t,
    started: s === 1,
    review: s === 4,
    completed: s === 2 ? t.completed || day() : "",
  };
}
