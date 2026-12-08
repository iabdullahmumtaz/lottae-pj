"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  DEMO_PASSWORD,
  seedBoards,
  seedProjects,
  seedSettings,
  seedSprints,
  seedSubtasks,
  seedTasks,
  seedTeams,
  seedTickets,
  seedUsers,
} from "@/data/seed";
import { uid } from "@/lib/utils";
import type {
  AppSettings,
  Board,
  Priority,
  Project,
  Role,
  SessionUser,
  Sprint,
  Status,
  Subtask,
  SupportTicket,
  Task,
  Team,
  User,
} from "@/types";

type AppState = {
  users: User[];
  teams: Team[];
  projects: Project[];
  tasks: Task[];
  subtasks: Subtask[];
  boards: Board[];
  sprints: Sprint[];
  tickets: SupportTicket[];
  settings: AppSettings;
  session: SessionUser | null;
  hydrated: boolean;
  setHydrated: (value: boolean) => void;
  signIn: (email: string, password: string) => { ok: boolean; message: string };
  signUp: (payload: {
    name: string;
    email: string;
    password: string;
    role: Role;
  }) => { ok: boolean; message: string };
  signOut: () => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  addUser: (payload: Omit<User, "id" | "avatar" | "active" | "teamIds"> & {
    teamIds?: string[];
  }) => void;
  updateUserRole: (userId: string, role: Role) => void;
  toggleUserActive: (userId: string) => void;
  addProject: (payload: Omit<Project, "id" | "progress" | "status">) => void;
  updateProjectStatus: (projectId: string, status: Project["status"]) => void;
  addTask: (payload: {
    projectId: string;
    title: string;
    description: string;
    priority: Priority;
    assigneeId: string;
    dueDate: string;
  }) => void;
  moveTask: (taskId: string, status: Status, boardColumn: string) => void;
  toggleSubtask: (subtaskId: string) => void;
  addSubtask: (taskId: string, title: string, assigneeId: string) => void;
  archiveTask: (taskId: string) => void;
  restoreTask: (taskId: string) => void;
  archiveProject: (projectId: string) => void;
  restoreProject: (projectId: string) => void;
  addTicket: (subject: string, message: string, priority: Priority) => void;
  updateTicketStatus: (
    ticketId: string,
    status: SupportTicket["status"]
  ) => void;
  resetDemo: () => void;
};

function toSession(user: User): SessionUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    teamIds: user.teamIds,
    active: user.active,
  };
}

const initialState = {
  users: seedUsers,
  teams: seedTeams,
  projects: seedProjects,
  tasks: seedTasks,
  subtasks: seedSubtasks,
  boards: seedBoards,
  sprints: seedSprints,
  tickets: seedTickets,
  settings: seedSettings,
  session: null as SessionUser | null,
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialState,
      hydrated: false,
      setHydrated: (value) => set({ hydrated: value }),
      signIn: (email, password) => {
        const user = get().users.find(
          (u) => u.email.toLowerCase() === email.toLowerCase()
        );
        if (!user || user.password !== password) {
          return { ok: false, message: "Invalid email or password." };
        }
        if (!user.active) {
          return { ok: false, message: "This account is deactivated." };
        }
        set({ session: toSession(user) });
        return { ok: true, message: "Welcome back." };
      },
      signUp: ({ name, email, password, role }) => {
        const exists = get().users.some(
          (u) => u.email.toLowerCase() === email.toLowerCase()
        );
        if (exists) {
          return { ok: false, message: "Email already registered." };
        }
        const user: User = {
          id: uid("u"),
          name,
          email,
          password,
          role,
          avatar: name
            .split(" ")
            .map((p) => p[0])
            .join("")
            .slice(0, 2)
            .toUpperCase(),
          teamIds: [],
          active: true,
        };
        set((state) => ({
          users: [...state.users, user],
          session: toSession(user),
        }));
        return { ok: true, message: "Account created." };
      },
      signOut: () => set({ session: null }),
      updateSettings: (patch) =>
        set((state) => ({ settings: { ...state.settings, ...patch } })),
      addUser: (payload) =>
        set((state) => ({
          users: [
            ...state.users,
            {
              id: uid("u"),
              avatar: payload.name
                .split(" ")
                .map((p) => p[0])
                .join("")
                .slice(0, 2)
                .toUpperCase(),
              active: true,
              teamIds: payload.teamIds ?? [],
              ...payload,
            },
          ],
        })),
      updateUserRole: (userId, role) =>
        set((state) => ({
          users: state.users.map((u) =>
            u.id === userId ? { ...u, role } : u
          ),
          session:
            state.session?.id === userId
              ? { ...state.session, role }
              : state.session,
        })),
      toggleUserActive: (userId) =>
        set((state) => ({
          users: state.users.map((u) =>
            u.id === userId ? { ...u, active: !u.active } : u
          ),
        })),
      addProject: (payload) =>
        set((state) => ({
          projects: [
            ...state.projects,
            {
              ...payload,
              id: uid("p"),
              progress: 0,
              status: "Active",
            },
          ],
        })),
      updateProjectStatus: (projectId, status) =>
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === projectId ? { ...p, status } : p
          ),
        })),
      addTask: (payload) =>
        set((state) => ({
          tasks: [
            ...state.tasks,
            {
              id: uid("task"),
              projectId: payload.projectId,
              title: payload.title,
              description: payload.description,
              status: "Todo",
              priority: payload.priority,
              assigneeId: payload.assigneeId,
              reporterId: state.session?.id ?? "u_admin",
              boardColumn: "col_todo",
              dueDate: payload.dueDate,
              labels: ["new"],
              archived: false,
            },
          ],
        })),
      moveTask: (taskId, status, boardColumn) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId ? { ...t, status, boardColumn } : t
          ),
        })),
      toggleSubtask: (subtaskId) =>
        set((state) => ({
          subtasks: state.subtasks.map((s) =>
            s.id === subtaskId ? { ...s, done: !s.done } : s
          ),
        })),
      addSubtask: (taskId, title, assigneeId) =>
        set((state) => ({
          subtasks: [
            ...state.subtasks,
            { id: uid("st"), taskId, title, done: false, assigneeId },
          ],
        })),
      archiveTask: (taskId) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId ? { ...t, archived: true } : t
          ),
        })),
      restoreTask: (taskId) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId ? { ...t, archived: false } : t
          ),
        })),
      archiveProject: (projectId) =>
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === projectId ? { ...p, status: "Archived" } : p
          ),
        })),
      restoreProject: (projectId) =>
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === projectId ? { ...p, status: "Active" } : p
          ),
        })),
      addTicket: (subject, message, priority) =>
        set((state) => ({
          tickets: [
            {
              id: uid("sup"),
              subject,
              message,
              status: "Open",
              priority,
              requesterId: state.session?.id ?? "u_client",
              createdAt: new Date().toISOString(),
            },
            ...state.tickets,
          ],
        })),
      updateTicketStatus: (ticketId, status) =>
        set((state) => ({
          tickets: state.tickets.map((t) =>
            t.id === ticketId ? { ...t, status } : t
          ),
        })),
      resetDemo: () =>
        set({
          ...initialState,
          session: get().session
            ? toSession(
                seedUsers.find((u) => u.id === get().session?.id) ??
                  seedUsers[0]
              )
            : null,
        }),
    }),
    {
      name: "lottae-demo-store",
      partialize: (state) => ({
        users: state.users,
        teams: state.teams,
        projects: state.projects,
        tasks: state.tasks,
        subtasks: state.subtasks,
        boards: state.boards,
        sprints: state.sprints,
        tickets: state.tickets,
        settings: state.settings,
        session: state.session,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);

export { DEMO_PASSWORD };
