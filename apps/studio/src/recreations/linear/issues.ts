export const statuses = ["In Progress", "In Review", "Todo", "Backlog", "Done", "Canceled"] as const
export const priorityOptions = ["Urgent", "High", "Medium", "Low", "No priority"] as const
export const assignees = [
  "Maya Chen",
  "Alex Rivera",
  "Sam Lee",
  "Priya Shah",
  "Rowan Ellis",
] as const
export const labels = [
  "Bug",
  "Design",
  "Improvement",
  "Accessibility",
  "Infrastructure",
  "Research",
] as const
export const projects = ["Studio", "Design System", "Documentation", "Mobile Preview"] as const
export type Status = (typeof statuses)[number]
export type Priority = (typeof priorityOptions)[number]
export type AssigneeName = (typeof assignees)[number]
export type Label = (typeof labels)[number]
export type Project = (typeof projects)[number]

export type Issue = {
  id: string
  title: string
  description: string
  status: Status
  priority: Priority
  assignee: AssigneeName | null
  project: Project | null
  labels: readonly Label[]
  date: string
}
export type IssuePropertyPatch = Partial<
  Pick<Issue, "status" | "priority" | "assignee" | "labels" | "project">
>
export type IssuePatch = IssuePropertyPatch & Partial<Pick<Issue, "title" | "description">>

export const issues: readonly Issue[] = [
  {
    id: "DES-128",
    title: "Refine the command menu and keyboard shortcuts",
    description:
      "Audit the command menu against common workspace actions and document the shortcuts we keep.",
    status: "In Progress",
    priority: "High",
    assignee: "Maya Chen",
    project: "Studio",
    labels: ["Design"],
    date: "Dec 18",
  },
  {
    id: "DES-124",
    title: "Audit focus states across interactive components",
    description: "Review focus visibility in menus, overlays, and compact icon controls.",
    status: "In Progress",
    priority: "Medium",
    assignee: "Alex Rivera",
    project: "Design System",
    labels: ["Improvement"],
    date: "Dec 17",
  },
  {
    id: "DES-119",
    title: "Build the first Studio onboarding flow",
    description: "Help a first-time visitor open a profile and find the components it changes.",
    status: "In Progress",
    priority: "Medium",
    assignee: "Sam Lee",
    project: "Studio",
    labels: [],
    date: "Dec 16",
  },
  {
    id: "DES-132",
    title: "Add touch targets to compact navigation",
    description: "Keep compact lists dense without making their touch targets hard to hit.",
    status: "Todo",
    priority: "High",
    assignee: "Maya Chen",
    project: "Design System",
    labels: ["Improvement"],
    date: "Dec 18",
  },
  {
    id: "DES-130",
    title: "Fix clipped tooltips in the component gallery",
    description: "",
    status: "Todo",
    priority: "Medium",
    assignee: "Sam Lee",
    project: "Studio",
    labels: ["Bug"],
    date: "Dec 18",
  },
  {
    id: "DES-127",
    title: "Standardize empty states for search results",
    description: "",
    status: "Todo",
    priority: "Medium",
    assignee: "Alex Rivera",
    project: "Studio",
    labels: ["Design"],
    date: "Dec 17",
  },
  {
    id: "DES-121",
    title: "Document the new spacing scale",
    description: "",
    status: "Todo",
    priority: "Low",
    assignee: "Maya Chen",
    project: "Design System",
    labels: [],
    date: "Dec 16",
  },
  {
    id: "DES-118",
    title: "Explore alternatives for overflow menus",
    description: "",
    status: "Backlog",
    priority: "Low",
    assignee: "Alex Rivera",
    project: "Design System",
    labels: [],
    date: "Dec 12",
  },
  {
    id: "DES-113",
    title: "Add a keyboard shortcut reference",
    description: "",
    status: "Backlog",
    priority: "Medium",
    assignee: "Sam Lee",
    project: "Studio",
    labels: ["Improvement"],
    date: "Dec 11",
  },
  {
    id: "DES-110",
    title: "Review motion when reduced motion is enabled",
    description: "",
    status: "Backlog",
    priority: "Low",
    assignee: "Maya Chen",
    project: "Design System",
    labels: [],
    date: "Dec 10",
  },
  {
    id: "DES-105",
    title: "Move component profiles to the JSON engine",
    description: "",
    status: "Done",
    priority: "High",
    assignee: "Maya Chen",
    project: "Design System",
    labels: ["Improvement"],
    date: "Dec 9",
  },
  {
    id: "DES-101",
    title: "Publish the updated icon library",
    description: "",
    status: "Done",
    priority: "Medium",
    assignee: "Alex Rivera",
    project: "Design System",
    labels: [],
    date: "Dec 8",
  },
  {
    id: "DES-133",
    title: "Restore focus after closing an issue picker",
    description: "Check focus restoration after committing or dismissing a picker.",
    status: "In Review",
    priority: "Urgent",
    assignee: "Priya Shah",
    project: "Design System",
    labels: ["Bug", "Accessibility"],
    date: "Dec 19",
  },
  {
    id: "DES-134",
    title: "Record mobile preview interactions",
    description: "Capture the workspace navigation and issue editor at narrow widths.",
    status: "Todo",
    priority: "Medium",
    assignee: "Rowan Ellis",
    project: "Mobile Preview",
    labels: ["Design", "Research"],
    date: "Dec 18",
  },
  {
    id: "DES-135",
    title: "Draft a guide for portable profiles",
    description: "Show how another Studio installation can reproduce the same preview.",
    status: "Backlog",
    priority: "No priority",
    assignee: null,
    project: "Documentation",
    labels: ["Research"],
    date: "Dec 16",
  },
  {
    id: "DES-136",
    title: "Compare storage recovery approaches",
    description: "Compare reset, validation, and migration for local workspace documents.",
    status: "In Review",
    priority: "Low",
    assignee: "Sam Lee",
    project: null,
    labels: ["Infrastructure", "Research"],
    date: "Dec 15",
  },
  {
    id: "DES-137",
    title: "Prototype a separate mobile workspace",
    description: "Keep the mobile interface in the same workspace for now.",
    status: "Canceled",
    priority: "No priority",
    assignee: null,
    project: null,
    labels: [],
    date: "Dec 12",
  },
]
