import { test } from "node:test";
import assert from "node:assert/strict";
import { removeProject } from "../src/projects.ts";

const projects = ["Alpha", "Beta", "Gamma", "Delta"];
const tasks = projects.flatMap((_, project) =>
  ["", "2026-12-16"].map((completed, i) => ({
    id: project + "-" + i,
    project,
    completed,
  })),
);
for (const [source, target] of [
  [0, 3],
  [2, 0],
  [1, 2],
  [3, 1],
]) {
  test(
    "Deleting " +
      projects[source] +
      " moves only its tasks to " +
      projects[target],
    () => {
      const next = removeProject(projects, tasks, source, target);
      assert.equal(next.projects.length, 3);
      assert.equal(next.tasks.length, tasks.length);
      for (const original of tasks) {
        const task = next.tasks.find((t) => t.id === original.id);
        assert.equal(
          next.projects[task.project],
          projects[original.project === source ? target : original.project],
        );
        assert.equal(task.completed, original.completed);
      }
    },
  );
}
test("Deleting the last project or transferring to an invalid target is blocked", () => {
  assert.throws(() => removeProject(["Only"], [], 0, 0));
  assert.throws(() => removeProject(projects, tasks, 1, 9));
});
