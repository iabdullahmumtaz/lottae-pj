"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { rolePermissions as seedRolePermissions } from "@/data/seed";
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
  rolePermissions: Record<string, string[]>;
  session: SessionUser | null;
  hydrated: boolean;
  bootstrapping: boolean;
  bootstrapError: string | null;
  bootstrap: () => Promise<void>;
  setHydrated: (value: boolean) => void;
  signIn: (email: string, password: string) => Promise<{ ok: boolean; message: string }>;
  signUp: (payload: {
    name: string;
    email: string;
    password: string;
    role: Role;
  }) => Promise<{ ok: boolean; message: string }>;
  signOut: () => Promise<void>;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  updateRolePermissions: (role: Role, modules: string[]) => void;
  addUser: (payload: Omit<User, "id" | "avatar" | "active" | "teamIds"> & {
    teamIds?: string[];
  }) => Promise<void>;
  updateUserRole: (userId: string, role: Role) => Promise<void>;
  toggleUserActive: (userId: string) => Promise<void>;
  addProject: (payload: Omit<Project, "id" | "progress" | "status">) => Promise<void>;
  updateProjectStatus: (projectId: string, status: Project["status"]) => Promise<void>;
  updateProject: (
    projectId: string,
    patch: Partial<Pick<Project, "name" | "description" | "progress" | "status" | "dueDate">>
  ) => Promise<void>;
  addTask: (payload: {
    projectId: string;
    title: string;
    description: string;
    priority: Priority;
    assigneeId: string;
    dueDate: string;
  }) => Promise<void>;
  updateTask: (
    taskId: string,
    patch: Partial<
      Pick<
        Task,
        | "title"
        | "description"
        | "priority"
        | "assigneeId"
        | "dueDate"
        | "status"
        | "boardColumn"
      >
    >
  ) => Promise<void>;
  moveTask: (taskId: string, status: Status, boardColumn: string) => Promise<void>;
  toggleSubtask: (subtaskId: string) => Promise<void>;
  addSubtask: (taskId: string, title: string, assigneeId: string) => Promise<void>;
  archiveTask: (taskId: string) => Promise<void>;
  restoreTask: (taskId: string) => Promise<void>;
  archiveProject: (projectId: string) => Promise<void>;
  restoreProject: (projectId: string) => Promise<void>;
  addTicket: (subject: string, message: string, priority: Priority) => Promise<void>;
  updateTicketStatus: (
    ticketId: string,
    status: SupportTicket["status"]
  ) => Promise<void>;
  addBoard: (payload: {
    name: string;
    projectId: string;
  }) => Promise<void>;
  updateBoard: (
    boardId: string,
    patch: Partial<Pick<Board, "name" | "projectId" | "archived">>
  ) => Promise<void>;
  archiveBoard: (boardId: string) => Promise<void>;
  restoreBoard: (boardId: string) => Promise<void>;
  addSprint: (payload: {
    name: string;
    goal: string;
    projectId: string;
    status?: Sprint["status"];
    startDate: string;
    endDate: string;
  }) => Promise<void>;
  updateSprint: (
    sprintId: string,
    patch: Partial<
      Pick<Sprint, "name" | "goal" | "status" | "startDate" | "endDate" | "archived" | "projectId">
    >
  ) => Promise<void>;
  archiveSprint: (sprintId: string) => Promise<void>;
  restoreSprint: (sprintId: string) => Promise<void>;
  addTeam: (payload: {
    name: string;
    description: string;
    leadId: string;
    memberIds: string[];
    color: string;
  }) => Promise<void>;
  updateTeam: (
    teamId: string,
    patch: Partial<
      Pick<Team, "name" | "description" | "leadId" | "memberIds" | "color" | "archived">
    >
  ) => Promise<void>;
  archiveTeam: (teamId: string) => Promise<void>;
  restoreTeam: (teamId: string) => Promise<void>;
  resetDemo: () => Promise<void>;
};

const defaultSettings: AppSettings = {
  companyName: "Acme Inc.",
  timezone: "Asia/Karachi",
  weekStartsOn: "Monday",
  notifications: true,
  compactMode: false,
  theme: "light",
  themePreset: "mist",
  denseTables: false,
  showBoardHints: true,
};

async function jsonFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Request failed");
  }
  return data as T;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
  users: [],
  teams: [],
  projects: [],
  tasks: [],
  subtasks: [],
  boards: [],
  sprints: [],
  tickets: [],
  settings: defaultSettings,
  rolePermissions: seedRolePermissions,
  session: null,
  hydrated: false,
  bootstrapping: false,
  bootstrapError: null,

  setHydrated: (value) => set({ hydrated: value }),

  bootstrap: async () => {
    if (get().bootstrapping) return;
    set({ bootstrapping: true, bootstrapError: null });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20_000);
    try {
      const data = await jsonFetch<{
        ok: boolean;
        session: SessionUser | null;
        users: User[];
        teams: Team[];
        projects: Project[];
        tasks: Task[];
        subtasks: Subtask[];
        boards: Board[];
        sprints: Sprint[];
        tickets: SupportTicket[];
        settings: AppSettings;
        message?: string;
      }>("/api/bootstrap", { signal: controller.signal });

      set({
        session: data.session,
        users: data.users ?? [],
        teams: data.teams ?? [],
        projects: data.projects ?? [],
        tasks: data.tasks ?? [],
        subtasks: data.subtasks ?? [],
        boards: data.boards ?? [],
        sprints: data.sprints ?? [],
        tickets: data.tickets ?? [],
        settings: { ...defaultSettings, ...(data.settings ?? {}) },
        hydrated: true,
        bootstrapping: false,
        bootstrapError: null,
      });
    } catch (error) {
      const timedOut =
        error instanceof DOMException && error.name === "AbortError";
      set({
        hydrated: true,
        bootstrapping: false,
        bootstrapError: timedOut
          ? "Workspace load timed out. Free server memory and retry."
          : error instanceof Error
            ? error.message
            : "Failed to load workspace data.",
      });
    } finally {
      clearTimeout(timer);
    }
  },

  signIn: async (email, password) => {
    try {
      const data = await jsonFetch<{
        ok: boolean;
        message: string;
        session: SessionUser;
      }>("/api/auth/sign-in", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      set({ session: data.session });
      await get().bootstrap();
      return { ok: true, message: data.message };
    } catch (error) {
      return {
        ok: false,
        message:
          error instanceof Error ? error.message : "Invalid email or password.",
      };
    }
  },

  signUp: async (payload) => {
    try {
      const data = await jsonFetch<{
        ok: boolean;
        message: string;
        session: SessionUser;
      }>("/api/auth/sign-up", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      set({ session: data.session });
      await get().bootstrap();
      return { ok: true, message: data.message };
    } catch (error) {
      return {
        ok: false,
        message: error instanceof Error ? error.message : "Sign up failed.",
      };
    }
  },

  signOut: async () => {
    await fetch("/api/auth/sign-out", { method: "POST" });
    set({
      session: null,
      users: [],
      teams: [],
      projects: [],
      tasks: [],
      subtasks: [],
      boards: [],
      sprints: [],
      tickets: [],
      hydrated: true,
      bootstrapError: null,
    });
  },

  updateSettings: async (patch) => {
    const next = { ...get().settings, ...patch };
    set({ settings: next });
    await jsonFetch("/api/settings", {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
  },

  updateRolePermissions: (role, modules) => {
    set((state) => ({
      rolePermissions: {
        ...state.rolePermissions,
        [role]: modules,
      },
    }));
  },

  addUser: async (payload) => {
    const data = await jsonFetch<{ user: User }>("/api/users", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    set((state) => ({ users: [...state.users, data.user] }));
  },

  updateUserRole: async (userId, role) => {
    const data = await jsonFetch<{ user: User }>("/api/users", {
      method: "PATCH",
      body: JSON.stringify({ id: userId, role }),
    });
    set((state) => ({
      users: state.users.map((u) => (u.id === userId ? data.user : u)),
      session:
        state.session?.id === userId
          ? { ...state.session, role: data.user.role }
          : state.session,
    }));
  },

  toggleUserActive: async (userId) => {
    const current = get().users.find((u) => u.id === userId);
    if (!current) return;
    const data = await jsonFetch<{ user: User }>("/api/users", {
      method: "PATCH",
      body: JSON.stringify({ id: userId, active: !current.active }),
    });
    set((state) => ({
      users: state.users.map((u) => (u.id === userId ? data.user : u)),
    }));
  },

  addProject: async (payload) => {
    const data = await jsonFetch<{ project: Project }>("/api/projects", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    set((state) => ({ projects: [...state.projects, data.project] }));
  },

  updateProjectStatus: async (projectId, status) => {
    const data = await jsonFetch<{ project: Project }>("/api/projects", {
      method: "PATCH",
      body: JSON.stringify({ id: projectId, status }),
    });
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === projectId ? data.project : p
      ),
    }));
  },

  updateProject: async (projectId, patch) => {
    const payload = {
      id: projectId,
      ...patch,
      ...(typeof patch.progress !== "undefined"
        ? { progress: Number(patch.progress) || 0 }
        : {}),
    };
    const data = await jsonFetch<{ project: Project }>("/api/projects", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === projectId ? data.project : p
      ),
    }));
  },

  addTask: async (payload) => {
    const data = await jsonFetch<{ task: Task }>("/api/tasks", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    set((state) => ({ tasks: [data.task, ...state.tasks] }));
  },

  updateTask: async (taskId, patch) => {
    const data = await jsonFetch<{ task: Task }>("/api/tasks", {
      method: "PATCH",
      body: JSON.stringify({ id: taskId, ...patch }),
    });
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === taskId ? data.task : t)),
    }));
  },

  moveTask: async (taskId, status, boardColumn) => {
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId ? { ...t, status, boardColumn } : t
      ),
    }));
    await jsonFetch("/api/tasks", {
      method: "PATCH",
      body: JSON.stringify({ id: taskId, status, boardColumn }),
    });
  },

  toggleSubtask: async (subtaskId) => {
    set((state) => ({
      subtasks: state.subtasks.map((s) =>
        s.id === subtaskId ? { ...s, done: !s.done } : s
      ),
    }));
    await jsonFetch("/api/subtasks", {
      method: "PATCH",
      body: JSON.stringify({ id: subtaskId }),
    });
  },

  addSubtask: async (taskId, title, assigneeId) => {
    const data = await jsonFetch<{ subtask: Subtask }>("/api/subtasks", {
      method: "POST",
      body: JSON.stringify({ taskId, title, assigneeId }),
    });
    set((state) => ({ subtasks: [...state.subtasks, data.subtask] }));
  },

  archiveTask: async (taskId) => {
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId ? { ...t, archived: true } : t
      ),
    }));
    await jsonFetch("/api/tasks", {
      method: "PATCH",
      body: JSON.stringify({ id: taskId, archived: true }),
    });
  },

  restoreTask: async (taskId) => {
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId ? { ...t, archived: false } : t
      ),
    }));
    await jsonFetch("/api/tasks", {
      method: "PATCH",
      body: JSON.stringify({ id: taskId, archived: false }),
    });
  },

  archiveProject: async (projectId) => {
    await get().updateProjectStatus(projectId, "Archived");
  },

  restoreProject: async (projectId) => {
    await get().updateProjectStatus(projectId, "Active");
  },

  addTicket: async (subject, message, priority) => {
    const data = await jsonFetch<{ ticket: SupportTicket }>("/api/support", {
      method: "POST",
      body: JSON.stringify({ subject, message, priority }),
    });
    set((state) => ({ tickets: [data.ticket, ...state.tickets] }));
  },

  updateTicketStatus: async (ticketId, status) => {
    const data = await jsonFetch<{ ticket: SupportTicket }>("/api/support", {
      method: "PATCH",
      body: JSON.stringify({ id: ticketId, status }),
    });
    set((state) => ({
      tickets: state.tickets.map((t) => (t.id === ticketId ? data.ticket : t)),
    }));
  },

  addBoard: async (payload) => {
    const data = await jsonFetch<{ board: Board }>("/api/boards", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    set((state) => ({ boards: [data.board, ...state.boards] }));
  },

  updateBoard: async (boardId, patch) => {
    const data = await jsonFetch<{ board: Board }>("/api/boards", {
      method: "PATCH",
      body: JSON.stringify({ id: boardId, ...patch }),
    });
    set((state) => ({
      boards: state.boards.map((b) => (b.id === boardId ? data.board : b)),
    }));
  },

  archiveBoard: async (boardId) => {
    await get().updateBoard(boardId, { archived: true });
  },

  restoreBoard: async (boardId) => {
    await get().updateBoard(boardId, { archived: false });
  },

  addSprint: async (payload) => {
    const data = await jsonFetch<{ sprint: Sprint }>("/api/sprints", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    set((state) => ({ sprints: [data.sprint, ...state.sprints] }));
  },

  updateSprint: async (sprintId, patch) => {
    const data = await jsonFetch<{ sprint: Sprint }>("/api/sprints", {
      method: "PATCH",
      body: JSON.stringify({ id: sprintId, ...patch }),
    });
    set((state) => ({
      sprints: state.sprints.map((s) => (s.id === sprintId ? data.sprint : s)),
    }));
  },

  archiveSprint: async (sprintId) => {
    await get().updateSprint(sprintId, { archived: true });
  },

  restoreSprint: async (sprintId) => {
    await get().updateSprint(sprintId, { archived: false });
  },

  addTeam: async (payload) => {
    const data = await jsonFetch<{ team: Team }>("/api/teams", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    set((state) => ({ teams: [data.team, ...state.teams] }));
  },

  updateTeam: async (teamId, patch) => {
    const data = await jsonFetch<{ team: Team }>("/api/teams", {
      method: "PATCH",
      body: JSON.stringify({ id: teamId, ...patch }),
    });
    set((state) => ({
      teams: state.teams.map((t) => (t.id === teamId ? data.team : t)),
    }));
  },

  archiveTeam: async (teamId) => {
    await get().updateTeam(teamId, { archived: true });
  },

  restoreTeam: async (teamId) => {
    await get().updateTeam(teamId, { archived: false });
  },

  resetDemo: async () => {
    await get().bootstrap();
  },
}),
    {
      name: "lottae-workspace-cache",
      partialize: (state) => ({
        session: state.session,
        settings: state.settings,
        rolePermissions: state.rolePermissions,
        users: state.users,
        teams: state.teams,
        projects: state.projects,
        tasks: state.tasks,
        subtasks: state.subtasks,
        boards: state.boards,
        sprints: state.sprints,
        tickets: state.tickets,
      }),
      skipHydration: true,
    }
  )
);

export const DEMO_PASSWORD = "demo1234";
