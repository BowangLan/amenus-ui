export const statuses = ["In Progress", "Todo", "Backlog", "Done"] as const
export type Status = (typeof statuses)[number]
export type Issue = {
  id: string
  title: string
  status: Status
  priority: "High" | "Medium" | "Low"
  assignee: "Maya Chen" | "Alex Rivera" | "Sam Lee"
  project: "Studio" | "Design System"
  label?: "Design" | "Improvement" | "Bug"
  date: string
}

export const issues: readonly Issue[] = [
  {
    id: "DES-128",
    title: "Refine the command menu and keyboard shortcuts",
    status: "In Progress",
    priority: "High",
    assignee: "Maya Chen",
    project: "Studio",
    label: "Design",
    date: "Dec 18",
  },
  {
    id: "DES-124",
    title: "Audit focus states across interactive components",
    status: "In Progress",
    priority: "Medium",
    assignee: "Alex Rivera",
    project: "Design System",
    label: "Improvement",
    date: "Dec 17",
  },
  {
    id: "DES-119",
    title: "Build the first Studio onboarding flow",
    status: "In Progress",
    priority: "Medium",
    assignee: "Sam Lee",
    project: "Studio",
    date: "Dec 16",
  },
  {
    id: "DES-132",
    title: "Add touch targets to compact navigation",
    status: "Todo",
    priority: "High",
    assignee: "Maya Chen",
    project: "Design System",
    label: "Improvement",
    date: "Dec 18",
  },
  {
    id: "DES-130",
    title: "Fix clipped tooltips in the component gallery",
    status: "Todo",
    priority: "Medium",
    assignee: "Sam Lee",
    project: "Studio",
    label: "Bug",
    date: "Dec 18",
  },
  {
    id: "DES-127",
    title: "Standardize empty states for search results",
    status: "Todo",
    priority: "Medium",
    assignee: "Alex Rivera",
    project: "Studio",
    label: "Design",
    date: "Dec 17",
  },
  {
    id: "DES-121",
    title: "Document the new spacing scale",
    status: "Todo",
    priority: "Low",
    assignee: "Maya Chen",
    project: "Design System",
    date: "Dec 16",
  },
  {
    id: "DES-118",
    title: "Explore alternatives for overflow menus",
    status: "Backlog",
    priority: "Low",
    assignee: "Alex Rivera",
    project: "Design System",
    date: "Dec 12",
  },
  {
    id: "DES-113",
    title: "Add a keyboard shortcut reference",
    status: "Backlog",
    priority: "Medium",
    assignee: "Sam Lee",
    project: "Studio",
    label: "Improvement",
    date: "Dec 11",
  },
  {
    id: "DES-110",
    title: "Review motion when reduced motion is enabled",
    status: "Backlog",
    priority: "Low",
    assignee: "Maya Chen",
    project: "Design System",
    date: "Dec 10",
  },
  {
    id: "DES-105",
    title: "Move component profiles to the JSON engine",
    status: "Done",
    priority: "High",
    assignee: "Maya Chen",
    project: "Design System",
    label: "Improvement",
    date: "Dec 9",
  },
  {
    id: "DES-101",
    title: "Publish the updated icon library",
    status: "Done",
    priority: "Medium",
    assignee: "Alex Rivera",
    project: "Design System",
    date: "Dec 8",
  },
]
