export type Role =
  | "Admin"
  | "Project Manager"
  | "Scrum Master"
  | "Team Lead"
  | "QA Engineer"
  | "Developer"
  | "Client";

export type Priority = "Low" | "Medium" | "High" | "Critical";
export type Status =
  | "Backlog"
  | "Todo"
  | "In Progress"
  | "In Review"
  | "Done"
  | "Blocked";

export type User = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  avatar: string;
  teamIds: string[];
  active: boolean;
};

export type Team = {
  id: string;
  name: string;
  description: string;
  leadId: string;
  memberIds: string[];
  color: string;
  archived?: boolean;
};

export type Project = {
  id: string;
  name: string;
  key: string;
  description: string;
  status: "Active" | "On Hold" | "Completed" | "Archived";
  progress: number;
  ownerId: string;
  teamId: string;
  startDate: string;
  dueDate: string;
  tags: string[];
};

export type Task = {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  assigneeId: string;
  reporterId: string;
  sprintId?: string;
  boardColumn: string;
  dueDate: string;
  labels: string[];
  archived: boolean;
};

export type Subtask = {
  id: string;
  taskId: string;
  title: string;
  done: boolean;
  assigneeId: string;
};

export type Board = {
  id: string;
  projectId: string;
  name: string;
  columns: { id: string; title: string; status: Status }[];
  archived?: boolean;
};

export type Sprint = {
  id: string;
  projectId: string;
  name: string;
  goal: string;
  status: "Planning" | "Active" | "Completed";
  startDate: string;
  endDate: string;
  archived?: boolean;
};

export type SupportTicket = {
  id: string;
  subject: string;
  message: string;
  status: "Open" | "In Progress" | "Resolved";
  priority: Priority;
  requesterId: string;
  createdAt: string;
};

export type AppSettings = {
  companyName: string;
  timezone: string;
  weekStartsOn: "Monday" | "Sunday";
  notifications: boolean;
  compactMode: boolean;
  theme: "light" | "dark";
  themePreset: "mist" | "slate" | "sage" | "sand";
  denseTables: boolean;
  showBoardHints: boolean;
};

export type SessionUser = Omit<User, "password">;
