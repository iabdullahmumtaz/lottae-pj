import { rolePermissions as defaultRolePermissions } from "@/data/seed";
import type { Role } from "@/types";

export function canAccess(
  role: Role | undefined,
  module: string,
  permissions: Record<string, string[]> = defaultRolePermissions
) {
  if (!role) return false;
  const allowed = permissions[role] ?? [];
  return allowed.includes("*") || allowed.includes(module);
}

export const navItems = [
  { href: "/dashboard", label: "Dashboard", module: "dashboard", icon: "LayoutDashboard" },
  { href: "/projects", label: "Projects", module: "projects", icon: "FolderKanban" },
  { href: "/tasks", label: "Tasks", module: "tasks", icon: "CheckSquare" },
  { href: "/subtasks", label: "Subtasks", module: "subtasks", icon: "ListTree" },
  { href: "/boards", label: "Boards", module: "boards", icon: "Columns3" },
  { href: "/sprints", label: "Sprints", module: "sprints", icon: "Rocket" },
  { href: "/teams", label: "Teams", module: "teams", icon: "UsersRound" },
  { href: "/users", label: "Users", module: "users", icon: "Users" },
  { href: "/roles", label: "Roles", module: "users", icon: "Shield" },
  { href: "/reports", label: "Reports", module: "reports", icon: "ChartColumn" },
  { href: "/archived", label: "Archived", module: "archived", icon: "Archive" },
  { href: "/support", label: "Support", module: "support", icon: "LifeBuoy" },
  { href: "/settings", label: "Settings", module: "settings", icon: "Settings" },
] as const;
