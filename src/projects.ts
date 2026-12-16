import type { Task } from "./data";

// Project indices are shared by old and new workspaces. Move tasks before compacting the list.
export function removeProject(
  projects: string[],
  tasks: Task[],
  index: number,
  target: number,
) {
  if (!projects[index] || !projects[target] || index === target)
    throw new Error("Invalid project transfer");
  return {
    projects: projects.filter((_, i) => i !== index),
    tasks: tasks.map((task) => {
      const destination = task.project === index ? target : task.project;
      return {
        ...task,
        project: destination > index ? destination - 1 : destination,
      };
    }),
  };
}
