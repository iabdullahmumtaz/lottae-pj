import type {
  Priority as DbPriority,
  ProjectStatus as DbProjectStatus,
  Role as DbRole,
  SprintStatus as DbSprintStatus,
  TaskStatus as DbTaskStatus,
  TicketStatus as DbTicketStatus,
} from "@prisma/client";
import type {
  Priority,
  Project,
  Role,
  SessionUser,
  Sprint,
  Status,
  SupportTicket,
  Task,
  Team,
  User,
} from "@/types";

export const roleToUi: Record<DbRole, Role> = {
  Admin: "Admin",
  ProjectManager: "Project Manager",
  ScrumMaster: "Scrum Master",
  TeamLead: "Team Lead",
  QAEngineer: "QA Engineer",
  Developer: "Developer",
  Client: "Client",
};

export const roleToDb: Record<Role, DbRole> = {
  Admin: "Admin",
  "Project Manager": "ProjectManager",
  "Scrum Master": "ScrumMaster",
  "Team Lead": "TeamLead",
  "QA Engineer": "QAEngineer",
  Developer: "Developer",
  Client: "Client",
};

export const statusToUi: Record<DbTaskStatus, Status> = {
  Backlog: "Backlog",
  Todo: "Todo",
  InProgress: "In Progress",
  InReview: "In Review",
  Done: "Done",
  Blocked: "Blocked",
};

export const statusToDb: Record<Status, DbTaskStatus> = {
  Backlog: "Backlog",
  Todo: "Todo",
  "In Progress": "InProgress",
  "In Review": "InReview",
  Done: "Done",
  Blocked: "Blocked",
};

export const projectStatusToUi: Record<
  DbProjectStatus,
  Project["status"]
> = {
  Active: "Active",
  OnHold: "On Hold",
  Completed: "Completed",
  Archived: "Archived",
};

export const projectStatusToDb: Record<
  Project["status"],
  DbProjectStatus
> = {
  Active: "Active",
  "On Hold": "OnHold",
  Completed: "Completed",
  Archived: "Archived",
};

export const sprintStatusToUi: Record<DbSprintStatus, Sprint["status"]> = {
  Planning: "Planning",
  Active: "Active",
  Completed: "Completed",
};

export const ticketStatusToUi: Record<
  DbTicketStatus,
  SupportTicket["status"]
> = {
  Open: "Open",
  InProgress: "In Progress",
  Resolved: "Resolved",
};

export const ticketStatusToDb: Record<
  SupportTicket["status"],
  DbTicketStatus
> = {
  Open: "Open",
  "In Progress": "InProgress",
  Resolved: "Resolved",
};

export function mapUser(user: {
  id: string;
  name: string;
  email: string;
  role: DbRole;
  avatar: string;
  active: boolean;
  teamMemberships?: { teamId: string }[];
}): User {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    password: "",
    role: roleToUi[user.role],
    avatar: user.avatar,
    active: user.active,
    teamIds: user.teamMemberships?.map((m) => m.teamId) ?? [],
  };
}

export function mapSession(user: {
  id: string;
  name: string;
  email: string;
  role: DbRole;
  avatar: string;
  active: boolean;
  teamMemberships?: { teamId: string }[];
}): SessionUser {
  const mapped = mapUser(user);
  return {
    id: mapped.id,
    name: mapped.name,
    email: mapped.email,
    role: mapped.role,
    avatar: mapped.avatar,
    teamIds: mapped.teamIds,
    active: mapped.active,
  };
}

export function mapTeam(team: {
  id: string;
  name: string;
  description: string;
  color: string;
  leadId: string;
  archived?: boolean;
  members?: { userId: string }[];
}): Team {
  return {
    id: team.id,
    name: team.name,
    description: team.description,
    color: team.color,
    leadId: team.leadId,
    archived: team.archived ?? false,
    memberIds: team.members?.map((m) => m.userId) ?? [],
  };
}

export function mapBoard(board: {
  id: string;
  projectId: string;
  name: string;
  columns: unknown;
  archived?: boolean;
}): import("@/types").Board {
  return {
    id: board.id,
    projectId: board.projectId,
    name: board.name,
    columns: board.columns as import("@/types").Board["columns"],
    archived: board.archived ?? false,
  };
}

export function mapSprint(sprint: {
  id: string;
  projectId: string;
  name: string;
  goal: string;
  status: DbSprintStatus;
  startDate: Date;
  endDate: Date;
  archived?: boolean;
}): Sprint {
  return {
    id: sprint.id,
    projectId: sprint.projectId,
    name: sprint.name,
    goal: sprint.goal,
    status: sprintStatusToUi[sprint.status],
    startDate: sprint.startDate.toISOString().slice(0, 10),
    endDate: sprint.endDate.toISOString().slice(0, 10),
    archived: sprint.archived ?? false,
  };
}

export const sprintStatusToDb: Record<Sprint["status"], DbSprintStatus> = {
  Planning: "Planning",
  Active: "Active",
  Completed: "Completed",
};

export const DEFAULT_BOARD_COLUMNS: import("@/types").Board["columns"] = [
  { id: "col_backlog", title: "Backlog", status: "Backlog" },
  { id: "col_todo", title: "To Do", status: "Todo" },
  { id: "col_progress", title: "In Progress", status: "In Progress" },
  { id: "col_review", title: "In Review", status: "In Review" },
  { id: "col_done", title: "Done", status: "Done" },
];

export function mapProject(project: {
  id: string;
  name: string;
  key: string;
  description: string;
  status: DbProjectStatus;
  progress: number;
  ownerId: string;
  teamId: string;
  startDate: Date;
  dueDate: Date;
  tags: string[];
}): Project {
  return {
    id: project.id,
    name: project.name,
    key: project.key,
    description: project.description,
    status: projectStatusToUi[project.status],
    progress: project.progress,
    ownerId: project.ownerId,
    teamId: project.teamId,
    startDate: project.startDate.toISOString().slice(0, 10),
    dueDate: project.dueDate.toISOString().slice(0, 10),
    tags: project.tags,
  };
}

export function mapTask(task: {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: DbTaskStatus;
  priority: DbPriority;
  assigneeId: string;
  reporterId: string;
  sprintId: string | null;
  boardColumn: string;
  dueDate: Date;
  labels: string[];
  archived: boolean;
}): Task {
  return {
    id: task.id,
    projectId: task.projectId,
    title: task.title,
    description: task.description,
    status: statusToUi[task.status],
    priority: task.priority as Priority,
    assigneeId: task.assigneeId,
    reporterId: task.reporterId,
    sprintId: task.sprintId ?? undefined,
    boardColumn: task.boardColumn,
    dueDate: task.dueDate.toISOString().slice(0, 10),
    labels: task.labels,
    archived: task.archived,
  };
}
