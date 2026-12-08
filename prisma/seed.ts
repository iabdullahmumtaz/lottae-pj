import "dotenv/config";
import { PrismaClient, Priority, ProjectStatus, Role, SprintStatus, TaskStatus, TicketStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const DEMO_PASSWORD = "demo1234";

async function main() {
  console.log("Seeding Lottae demo data...");

  await prisma.subtask.deleteMany();
  await prisma.task.deleteMany();
  await prisma.sprint.deleteMany();
  await prisma.board.deleteMany();
  await prisma.supportTicket.deleteMany();
  await prisma.project.deleteMany();
  await prisma.teamMember.deleteMany();
  await prisma.team.deleteMany();
  await prisma.user.deleteMany();
  await prisma.appSettings.deleteMany();

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const ayesha = await prisma.user.create({
    data: {
      id: "u_admin",
      name: "Ayesha Khan",
      email: "admin@lottae.app",
      passwordHash,
      role: Role.Admin,
      avatar: "AK",
      active: true,
    },
  });

  const bilal = await prisma.user.create({
    data: {
      id: "u_pm",
      name: "Bilal Ahmed",
      email: "pm@lottae.app",
      passwordHash,
      role: Role.ProjectManager,
      avatar: "BA",
    },
  });

  const sara = await prisma.user.create({
    data: {
      id: "u_sm",
      name: "Sara Malik",
      email: "scrum@lottae.app",
      passwordHash,
      role: Role.ScrumMaster,
      avatar: "SM",
    },
  });

  const omar = await prisma.user.create({
    data: {
      id: "u_lead",
      name: "Omar Farooq",
      email: "lead@lottae.app",
      passwordHash,
      role: Role.TeamLead,
      avatar: "OF",
    },
  });

  const hina = await prisma.user.create({
    data: {
      id: "u_qa",
      name: "Hina Raza",
      email: "qa@lottae.app",
      passwordHash,
      role: Role.QAEngineer,
      avatar: "HR",
    },
  });

  const zain = await prisma.user.create({
    data: {
      id: "u_dev",
      name: "Zain Ali",
      email: "dev@lottae.app",
      passwordHash,
      role: Role.Developer,
      avatar: "ZA",
    },
  });

  const nadia = await prisma.user.create({
    data: {
      id: "u_client",
      name: "Nadia Client",
      email: "client@lottae.app",
      passwordHash,
      role: Role.Client,
      avatar: "NC",
    },
  });

  const core = await prisma.team.create({
    data: {
      id: "t_core",
      name: "Core Delivery",
      description: "Owns roadmap delivery and release readiness.",
      color: "#157f90",
      leadId: bilal.id,
      members: {
        create: [
          { userId: ayesha.id },
          { userId: bilal.id },
          { userId: sara.id },
        ],
      },
    },
  });

  const eng = await prisma.team.create({
    data: {
      id: "t_eng",
      name: "Engineering",
      description: "Builds features, boards, and integrations.",
      color: "#0e6e80",
      leadId: omar.id,
      members: {
        create: [
          { userId: omar.id },
          { userId: hina.id },
          { userId: zain.id },
        ],
      },
    },
  });

  const product = await prisma.team.create({
    data: {
      id: "t_product",
      name: "Product Ops",
      description: "Prioritizes stories and client feedback loops.",
      color: "#1aa3b3",
      leadId: bilal.id,
      members: {
        create: [{ userId: bilal.id }, { userId: sara.id }],
      },
    },
  });

  const atlas = await prisma.project.create({
    data: {
      id: "p_atlas",
      name: "Atlas Workspace",
      key: "ATL",
      description: "Unified workspace for projects, boards, and reporting.",
      status: ProjectStatus.Active,
      progress: 68,
      ownerId: bilal.id,
      teamId: core.id,
      startDate: new Date("2026-01-12"),
      dueDate: new Date("2026-06-30"),
      tags: ["platform", "core"],
    },
  });

  const pulse = await prisma.project.create({
    data: {
      id: "p_pulse",
      name: "Pulse Insights",
      key: "PLS",
      description: "Sprint analytics and executive dashboards.",
      status: ProjectStatus.Active,
      progress: 42,
      ownerId: sara.id,
      teamId: product.id,
      startDate: new Date("2026-02-01"),
      dueDate: new Date("2026-07-15"),
      tags: ["analytics"],
    },
  });

  await prisma.project.create({
    data: {
      id: "p_harbor",
      name: "Harbor Support",
      key: "HBR",
      description: "Client support portal with SLA tracking.",
      status: ProjectStatus.OnHold,
      progress: 25,
      ownerId: omar.id,
      teamId: eng.id,
      startDate: new Date("2026-03-01"),
      dueDate: new Date("2026-08-20"),
      tags: ["support"],
    },
  });

  await prisma.project.create({
    data: {
      id: "p_archive",
      name: "Legacy Migrate",
      key: "LEG",
      description: "Archived migration project for demo history.",
      status: ProjectStatus.Archived,
      progress: 100,
      ownerId: ayesha.id,
      teamId: eng.id,
      startDate: new Date("2025-06-01"),
      dueDate: new Date("2025-12-01"),
      tags: ["archive"],
    },
  });

  const boardColumns = [
    { id: "col_backlog", title: "Backlog", status: "Backlog" },
    { id: "col_todo", title: "To Do", status: "Todo" },
    { id: "col_progress", title: "In Progress", status: "In Progress" },
    { id: "col_review", title: "In Review", status: "In Review" },
    { id: "col_done", title: "Done", status: "Done" },
  ];

  await prisma.board.createMany({
    data: [
      {
        id: "b_atlas",
        projectId: atlas.id,
        name: "Atlas Delivery Board",
        columns: boardColumns,
      },
      {
        id: "b_pulse",
        projectId: pulse.id,
        name: "Pulse Insights Board",
        columns: boardColumns,
      },
    ],
  });

  const sprint12 = await prisma.sprint.create({
    data: {
      id: "s_atl_12",
      projectId: atlas.id,
      name: "Sprint 12 — Boards",
      goal: "Ship kanban drag flow and archive cards.",
      status: SprintStatus.Active,
      startDate: new Date("2026-03-03"),
      endDate: new Date("2026-03-17"),
    },
  });

  await prisma.sprint.createMany({
    data: [
      {
        id: "s_atl_11",
        projectId: atlas.id,
        name: "Sprint 11 — Auth",
        goal: "Stabilize roles and permissions shell.",
        status: SprintStatus.Completed,
        startDate: new Date("2026-02-17"),
        endDate: new Date("2026-03-02"),
      },
      {
        id: "s_pls_4",
        projectId: pulse.id,
        name: "Sprint 4 — Charts",
        goal: "Deliver velocity and burndown views.",
        status: SprintStatus.Planning,
        startDate: new Date("2026-03-18"),
        endDate: new Date("2026-04-01"),
      },
    ],
  });

  const task1 = await prisma.task.create({
    data: {
      id: "task_1",
      projectId: atlas.id,
      title: "Design board column transitions",
      description: "Smooth card motion and status sync across views.",
      status: TaskStatus.InProgress,
      priority: Priority.High,
      assigneeId: zain.id,
      reporterId: bilal.id,
      sprintId: sprint12.id,
      boardColumn: "col_progress",
      dueDate: new Date("2026-03-14"),
      labels: ["ui", "boards"],
    },
  });

  const task2 = await prisma.task.create({
    data: {
      id: "task_2",
      projectId: atlas.id,
      title: "Role-aware navigation guards",
      description: "Hide admin routes from client and developer roles.",
      status: TaskStatus.InReview,
      priority: Priority.Critical,
      assigneeId: omar.id,
      reporterId: ayesha.id,
      sprintId: sprint12.id,
      boardColumn: "col_review",
      dueDate: new Date("2026-03-12"),
      labels: ["auth", "roles"],
    },
  });

  await prisma.task.createMany({
    data: [
      {
        id: "task_3",
        projectId: atlas.id,
        title: "Archive restore flow",
        description: "Allow restoring archived tasks and projects.",
        status: TaskStatus.Todo,
        priority: Priority.Medium,
        assigneeId: hina.id,
        reporterId: sara.id,
        sprintId: sprint12.id,
        boardColumn: "col_todo",
        dueDate: new Date("2026-03-16"),
        labels: ["archive"],
      },
      {
        id: "task_4",
        projectId: pulse.id,
        title: "Velocity chart widget",
        description: "Show completed points across last 5 sprints.",
        status: TaskStatus.Backlog,
        priority: Priority.High,
        assigneeId: zain.id,
        reporterId: sara.id,
        sprintId: "s_pls_4",
        boardColumn: "col_backlog",
        dueDate: new Date("2026-03-28"),
        labels: ["reports"],
      },
      {
        id: "task_5",
        projectId: "p_harbor",
        title: "Support ticket inbox",
        description: "Client tickets with priority and SLA badges.",
        status: TaskStatus.Blocked,
        priority: Priority.High,
        assigneeId: omar.id,
        reporterId: bilal.id,
        boardColumn: "col_todo",
        dueDate: new Date("2026-04-02"),
        labels: ["support"],
      },
      {
        id: "task_6",
        projectId: atlas.id,
        title: "Old landing polish",
        description: "Archived task kept for restore demo.",
        status: TaskStatus.Done,
        priority: Priority.Low,
        assigneeId: zain.id,
        reporterId: bilal.id,
        boardColumn: "col_done",
        dueDate: new Date("2026-01-20"),
        labels: ["legacy"],
        archived: true,
      },
      {
        id: "task_7",
        projectId: atlas.id,
        title: "Subtask checklist UX",
        description: "Inline complete and assign subtasks.",
        status: TaskStatus.InProgress,
        priority: Priority.Medium,
        assigneeId: zain.id,
        reporterId: omar.id,
        sprintId: sprint12.id,
        boardColumn: "col_progress",
        dueDate: new Date("2026-03-15"),
        labels: ["tasks"],
      },
    ],
  });

  await prisma.subtask.createMany({
    data: [
      {
        id: "st_1",
        taskId: task1.id,
        title: "Define column color tokens",
        done: true,
        assigneeId: zain.id,
      },
      {
        id: "st_2",
        taskId: task1.id,
        title: "Wire drag end to status update",
        done: false,
        assigneeId: zain.id,
      },
      {
        id: "st_3",
        taskId: task2.id,
        title: "Map roles to route groups",
        done: true,
        assigneeId: omar.id,
      },
      {
        id: "st_4",
        taskId: task2.id,
        title: "Add access denied state",
        done: false,
        assigneeId: hina.id,
      },
      {
        id: "st_5",
        taskId: "task_7",
        title: "Toggle done without modal",
        done: false,
        assigneeId: zain.id,
      },
      {
        id: "st_6",
        taskId: "task_7",
        title: "Show assignee chip",
        done: false,
        assigneeId: hina.id,
      },
    ],
  });

  await prisma.supportTicket.createMany({
    data: [
      {
        id: "sup_1",
        subject: "Cannot invite teammate",
        message: "Invite email never arrives for qa@lottae.app.",
        status: TicketStatus.Open,
        priority: Priority.High,
        requesterId: nadia.id,
        createdAt: new Date("2026-03-08T09:20:00.000Z"),
      },
      {
        id: "sup_2",
        subject: "Board lag on large project",
        message: "Atlas board feels slow with 200+ cards.",
        status: TicketStatus.InProgress,
        priority: Priority.Critical,
        requesterId: bilal.id,
        createdAt: new Date("2026-03-07T14:10:00.000Z"),
      },
      {
        id: "sup_3",
        subject: "Export sprint report PDF",
        message: "Need printable sprint summary for stakeholders.",
        status: TicketStatus.Resolved,
        priority: Priority.Medium,
        requesterId: sara.id,
        createdAt: new Date("2026-03-01T11:00:00.000Z"),
      },
    ],
  });

  await prisma.appSettings.create({
    data: {
      id: "default",
      companyName: "Acme Inc.",
      timezone: "Asia/Karachi",
      weekStartsOn: "Monday",
      notifications: true,
      compactMode: false,
      theme: "light",
      themePreset: "mist",
      denseTables: false,
      showBoardHints: true,
    },
  });

  console.log("Seed complete.");
  console.log("Admin: Ayesha Khan <admin@lottae.app> / demo1234");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
