/// <reference types="vite/client" />
import { createClient } from "@supabase/supabase-js";
import { projects, seed, type Task } from "./data";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
// Capture error codes before the auth client processes the callback.
const hash = new URLSearchParams(location.hash.slice(1));
const search = new URLSearchParams(location.search);
export const linkError = hash.get("error_code") ?? search.get("error_code");
export const cloud =
  location.protocol !== "file:" && url && key ? createClient(url, key) : null;
export type Workspace = { tasks: Task[]; projects: string[]; revision: number };
const table = "flowtask_workspaces";
const guestKey = "flowtask-demo-v2";
export function demo(): Workspace {
  const saved = localStorage.getItem(guestKey);
  if (saved) return JSON.parse(saved);
  const old = localStorage.getItem("flowtask-v1");
  const fresh = {
    tasks: old ? JSON.parse(old) : seed(),
    projects,
    revision: 0,
  };
  localStorage.setItem(guestKey, JSON.stringify(fresh));
  return fresh;
}

export async function loadWorkspace(owner: string): Promise<Workspace> {
  if (!cloud) throw Error("Not connected");
  const { data, error } = await cloud
    .from(table)
    .select("projects,tasks,revision")
    .eq("owner_id", owner)
    .maybeSingle();
  if (error) throw error;
  return data ?? { tasks: [], projects: ["Inbox"], revision: 0 };
}

export async function save(owner: string | null, next: Workspace) {
  if (!owner) {
    localStorage.setItem(guestKey, JSON.stringify(next));
    return;
  }
  if (!cloud) throw Error("Not connected");
  const row = { ...next, owner_id: owner };
  const request =
    next.revision === 1
      ? cloud.from(table).insert(row)
      : cloud
          .from(table)
          .update(row)
          .eq("owner_id", owner)
          .eq("revision", next.revision - 1);
  const { data, error } = await request.select("revision").maybeSingle();
  if (error && error.code !== "23505") throw error;
  if (!data) throw new Conflict();
}
export class Conflict extends Error {}
