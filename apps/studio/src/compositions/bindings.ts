import { useState } from "react"
import {
  Archive,
  Copy,
  Download,
  FileText,
  Pause,
  Play,
  Plus,
  Rocket,
  Sparkles,
  Trash,
  UserPlus,
} from "@amenus/ui/lib/icons"
import {
  useCollectionBindings,
  type CollectionBindings,
  type CollectionFieldSpec,
  type CollectionFilterFacet,
  type CollectionGroup,
  type CollectionItem,
} from "@amenus/ui/patterns/collection"

// ---------------------------------------------------------------------------
// 1. Customer Billing Directory
// ---------------------------------------------------------------------------
export type CustomerDirectoryBindings = CollectionBindings

const CUSTOMER_FIELDS: readonly CollectionFieldSpec[] = [
  { key: "customer", label: "Customer", kind: "person", primary: true, sortable: true },
  { key: "plan", label: "Plan", kind: "badge", sortable: true },
  { key: "status", label: "Status", kind: "status", sortable: true },
  { key: "seats", label: "Seats", kind: "number", align: "end", sortable: true },
  { key: "revenue", label: "Monthly revenue", kind: "currency", align: "end", sortable: true },
]

const CUSTOMER_FACETS: readonly CollectionFilterFacet[] = [
  {
    key: "plan",
    label: "Plan",
    options: [
      { value: "Enterprise", label: "Enterprise" },
      { value: "Team", label: "Team" },
      { value: "Starter", label: "Starter" },
    ],
  },
  {
    key: "status",
    label: "Status",
    options: [
      { value: "Active", label: "Active" },
      { value: "Trial", label: "Trial" },
      { value: "Paused", label: "Paused" },
    ],
  },
]

const SEED_CUSTOMERS: readonly CollectionItem[] = [
  ["mara", "Mara Okafor", "mara@northwind.io", "Enterprise", "Active", "success", 48, "$4,800"],
  ["leo", "Leo Park", "leo@fieldnotes.app", "Team", "Trial", "warning", 12, "$0"],
  ["ana", "Ana Souza", "ana@lumen.studio", "Team", "Active", "success", 9, "$540"],
  ["jonas", "Jonas Weber", "jonas@kettle.dev", "Starter", "Paused", "neutral", 3, "$45"],
  ["priya", "Priya Raman", "priya@orbitlabs.co", "Enterprise", "Active", "success", 120, "$11,200"],
  ["elena", "Elena Rossi", "elena@verbena.design", "Team", "Active", "success", 18, "$1,080"],
  ["samir", "Samir Haddad", "samir@foundry.io", "Enterprise", "Active", "success", 75, "$7,500"],
  ["chloe", "Chloe Bennett", "chloe@harborhq.com", "Starter", "Trial", "warning", 5, "$0"],
  ["kenji", "Kenji Sato", "kenji@kestrel.ai", "Enterprise", "Active", "success", 94, "$9,400"],
  ["nora", "Nora Lind", "nora@nordicgrid.se", "Team", "Paused", "neutral", 14, "$840"],
  ["mateo", "Mateo Ruiz", "mateo@solstice.dev", "Team", "Active", "success", 22, "$1,320"],
  ["hannah", "Hannah Cole", "hannah@brightleaf.org", "Starter", "Active", "success", 6, "$90"],
].map(([id, name, email, plan, status, tone, seats, revenue], idx) => ({
  id: String(id),
  title: String(name),
  subtitle: String(email),
  avatar: {
    initials: String(name)
      .split(" ")
      .map((p) => p[0])
      .join(""),
    colorIndex: idx,
  },
  status: { label: String(status), tone: tone as "success" | "warning" | "neutral" },
  fields: {
    customer: { label: String(name), description: String(email), colorIndex: idx },
    plan: { label: String(plan) },
    status: { label: String(status), tone: tone as "success" | "warning" | "neutral" },
    seats: Number(seats),
    revenue: String(revenue),
  },
  detail: {
    summary: `${plan} subscription · ${seats} seats`,
    description: `Primary billing contact ${name} (${email}). Automated invoicing enabled on the 1st of each month.`,
    properties: [
      { label: "Plan", value: String(plan) },
      { label: "Status", value: String(status), tone: tone as "success" | "warning" | "neutral" },
      { label: "Seats", value: String(seats) },
      { label: "Monthly revenue", value: String(revenue) },
      { label: "Billing contact", value: String(email) },
    ],
    activity: [
      { id: `${id}-a1`, actor: String(name), text: "downloaded invoice #2026-12", time: "2d ago" },
      { id: `${id}-a2`, actor: "Billing bot", text: "verified payment method", time: "2w ago" },
    ],
  },
}))

export function useCustomerDirectoryBindings(
  onLog?: (msg: string) => void,
): CustomerDirectoryBindings {
  const [items, setItems] = useState<CollectionItem[]>([...SEED_CUSTOMERS])

  return useCollectionBindings({
    items,
    fields: CUSTOMER_FIELDS,
    facets: CUSTOMER_FACETS,
    sortOptions: [
      { key: "customer", label: "Customer" },
      { key: "seats", label: "Seats" },
      { key: "revenue", label: "Monthly revenue" },
    ],
    initialPageSize: 5,
    pageSizeOptions: [5, 10, 25],
    searchPlaceholder: "Search customers or email…",
    searchLabel: "Search customers",
    primaryAction: {
      label: "Add customer",
      icon: Plus,
      onRun: () => onLog?.("Opened Add customer dialog"),
    },
    secondaryActions: [
      {
        label: "Export CSV",
        icon: Download,
        onRun: () => onLog?.("Exported customer CSV"),
      },
    ],
    rowCommands: (item) => [
      {
        id: "copy-email",
        label: "Copy email",
        icon: Copy,
        onRun: () => onLog?.(`Copied email ${item.subtitle ?? item.title}`),
      },
      {
        id: "view-invoices",
        label: "View invoices",
        icon: FileText,
        onRun: () => onLog?.(`Viewed invoices for ${item.title}`),
      },
      {
        id: "pause",
        label: "Pause account",
        icon: Pause,
        destructive: true,
        confirm: {
          title: `Pause ${item.title}?`,
          description: "Billing and seat access will be paused until reactivated.",
          actionLabel: "Pause account",
        },
        onRun: () => {
          setItems((prev) =>
            prev.map((row) =>
              row.id === item.id
                ? {
                    ...row,
                    status: { label: "Paused", tone: "neutral" },
                    fields: { ...row.fields, status: { label: "Paused", tone: "neutral" } },
                  }
                : row,
            ),
          )
          onLog?.(`Paused ${item.title}`)
        },
      },
    ],
    batchCommands: [
      {
        id: "export-selected",
        label: "Export selected",
        icon: Download,
        onRun: (ids) => onLog?.(`Exported ${ids.length} customers`),
      },
      {
        id: "pause-selected",
        label: "Pause selected",
        icon: Pause,
        destructive: true,
        confirm: {
          title: "Pause selected accounts?",
          description: (count) =>
            `${count} customer accounts will be paused immediately and lose active seat access.`,
          actionLabel: "Pause accounts",
        },
        onRun: (ids) => {
          const set = new Set(ids)
          setItems((prev) =>
            prev.map((row) =>
              set.has(row.id)
                ? {
                    ...row,
                    status: { label: "Paused", tone: "neutral" },
                    fields: { ...row.fields, status: { label: "Paused", tone: "neutral" } },
                  }
                : row,
            ),
          )
          onLog?.(`Paused ${ids.length} customers`)
        },
      },
    ],
    detailActions: (item) => [
      {
        id: "copy-email",
        label: "Copy email",
        icon: Copy,
        onRun: () => onLog?.(`Copied email ${item.subtitle ?? item.title}`),
      },
    ],
    empty: {
      title: "No customers yet",
      description: "Add your first customer account to track seats and revenue.",
      filteredTitle: "No matching customers",
      filteredDescription: "No accounts match the active plan, status, or search filter.",
    },
  })
}

// ---------------------------------------------------------------------------
// 2. Engineering Issue Triage Workspace
// ---------------------------------------------------------------------------
export type IssueTriageBindings = CollectionBindings

const ISSUE_GROUPS: readonly CollectionGroup[] = [
  { id: "in-progress", label: "In Progress", defaultOpen: true },
  { id: "todo", label: "Todo", defaultOpen: true },
  { id: "backlog", label: "Backlog", defaultOpen: true },
]

const ISSUE_FIELDS: readonly CollectionFieldSpec[] = [
  { key: "title", label: "Issue", primary: true, sortable: true },
  { key: "priority", label: "Priority", kind: "badge", sortable: true },
  { key: "project", label: "Project", kind: "badge" },
  { key: "assignee", label: "Assignee", kind: "text" },
  { key: "updated", label: "Updated", kind: "date", align: "end", sortable: true },
]

const ISSUE_FACETS: readonly CollectionFilterFacet[] = [
  {
    key: "status",
    label: "Status",
    options: [
      { value: "In Progress", label: "In Progress" },
      { value: "Todo", label: "Todo" },
      { value: "Backlog", label: "Backlog" },
    ],
  },
  {
    key: "priority",
    label: "Priority",
    options: [
      { value: "Urgent", label: "Urgent" },
      { value: "High", label: "High" },
      { value: "Medium", label: "Medium" },
      { value: "Low", label: "Low" },
    ],
  },
  {
    key: "project",
    label: "Project",
    options: [
      { value: "Design System", label: "Design System" },
      { value: "Studio", label: "Studio" },
      { value: "Registry", label: "Registry" },
    ],
  },
  {
    key: "assignee",
    label: "Assignee",
    options: [
      { value: "Maya Chen", label: "Maya Chen" },
      { value: "Leo Park", label: "Leo Park" },
      { value: "Unassigned", label: "Unassigned" },
    ],
  },
]

const SEED_ISSUES: readonly CollectionItem[] = [
  [
    "AMN-101",
    "Verify focus return when closing row dropdown menus on Safari",
    "in-progress",
    "In Progress",
    "Urgent",
    "danger",
    "Design System",
    "Maya Chen",
    "2h ago",
    1,
  ],
  [
    "AMN-102",
    "Preserve active filter state when returning from issue detail view",
    "in-progress",
    "In Progress",
    "High",
    "warning",
    "Studio",
    "Leo Park",
    "5h ago",
    2,
  ],
  [
    "AMN-103",
    "Add keyboard shortcut hint to contextual selection bar",
    "todo",
    "Todo",
    "High",
    "warning",
    "Design System",
    "Maya Chen",
    "1d ago",
    2,
  ],
  [
    "AMN-104",
    "Publish collection pattern catalog schema for external registries",
    "todo",
    "Todo",
    "Medium",
    "neutral",
    "Registry",
    "Unassigned",
    "2d ago",
    3,
  ],
  [
    "AMN-105",
    "Check long unbroken titles inside narrow 375px cards",
    "todo",
    "Todo",
    "Medium",
    "neutral",
    "Studio",
    "Leo Park",
    "3d ago",
    3,
  ],
  [
    "AMN-106",
    "Document counterexamples for context-only row actions on hybrid tablets",
    "backlog",
    "Backlog",
    "Low",
    "neutral",
    "Design System",
    "Unassigned",
    "5d ago",
    4,
  ],
  [
    "AMN-107",
    "Explore saved filter presets for multi-team issue boards",
    "backlog",
    "Backlog",
    "Low",
    "neutral",
    "Studio",
    "Maya Chen",
    "1w ago",
    4,
  ],
].map(([code, title, groupId, status, priority, pTone, project, assignee, updated, rank]) => ({
  id: String(code),
  code: String(code),
  title: String(title),
  groupId: String(groupId),
  fields: {
    title: String(title),
    status: String(status),
    priority: {
      label: String(priority),
      tone: pTone as "danger" | "warning" | "neutral",
      sortValue: Number(rank),
    },
    project: { label: String(project) },
    assignee: String(assignee),
    updated: String(updated),
  },
  detail: {
    summary: `${code} · ${project} · ${status}`,
    description: `Investigation and implementation notes for "${title}". Ensure keyboard navigation, neutral light/dark contrast, and regression checks pass across profiles.`,
    properties: [
      { label: "Status", value: String(status) },
      {
        label: "Priority",
        value: String(priority),
        tone: pTone as "danger" | "warning" | "neutral",
      },
      { label: "Project", value: String(project) },
      { label: "Assignee", value: String(assignee) },
      { label: "Updated", value: String(updated) },
    ],
    activity: [
      {
        id: `${code}-1`,
        actor: String(assignee),
        text: `moved issue to ${status}`,
        time: String(updated),
      },
      {
        id: `${code}-2`,
        actor: "Maya Chen",
        text: "linked pattern verification checklist",
        time: "3d ago",
      },
    ],
  },
}))

export function useIssueTriageBindings(onLog?: (msg: string) => void): IssueTriageBindings {
  const [items, setItems] = useState<CollectionItem[]>([...SEED_ISSUES])

  return useCollectionBindings({
    items,
    fields: ISSUE_FIELDS,
    groups: ISSUE_GROUPS,
    facets: ISSUE_FACETS,
    views: [
      { value: "all", label: "All Issues", predicate: () => true },
      {
        value: "active",
        label: "Active",
        predicate: (item) => item.groupId === "in-progress" || item.groupId === "todo",
      },
      {
        value: "backlog",
        label: "Backlog",
        predicate: (item) => item.groupId === "backlog",
      },
    ],
    viewsLabel: "Issue views",
    sortOptions: [
      { key: "priority", label: "Priority" },
      { key: "updated", label: "Updated" },
      { key: "title", label: "Title" },
    ],
    pagingMode: "all",
    searchPlaceholder: "Filter issues…",
    searchLabel: "Search issues",
    primaryAction: {
      label: "New issue",
      icon: Plus,
      onRun: () => onLog?.("Opened New issue composer"),
    },
    rowCommands: (item) => [
      {
        id: "duplicate",
        label: "Duplicate issue",
        icon: Copy,
        shortcut: "⌘D",
        onRun: () => {
          const copyId = `${item.id}-COPY`
          setItems((prev) => [
            ...prev,
            { ...item, id: copyId, code: copyId, title: `${item.title} (copy)` },
          ])
          onLog?.(`Duplicated ${item.id}`)
        },
      },
      {
        id: "delete",
        label: "Delete issue",
        icon: Trash,
        destructive: true,
        confirm: {
          title: `Delete ${item.code ?? item.id}?`,
          description: `"${item.title}" will be permanently removed from this workspace.`,
          actionLabel: "Delete issue",
        },
        onRun: () => {
          setItems((prev) => prev.filter((row) => row.id !== item.id))
          onLog?.(`Deleted ${item.id}`)
        },
      },
    ],
    batchCommands: [
      {
        id: "assign-me",
        label: "Assign to Maya",
        icon: UserPlus,
        onRun: (ids) => {
          const set = new Set(ids)
          setItems((prev) =>
            prev.map((row) =>
              set.has(row.id) ? { ...row, fields: { ...row.fields, assignee: "Maya Chen" } } : row,
            ),
          )
          onLog?.(`Assigned ${ids.length} issues`)
        },
      },
      {
        id: "archive-issues",
        label: "Archive",
        icon: Archive,
        destructive: true,
        confirm: {
          title: "Archive selected issues?",
          description: (count) => `${count} selected issues will be removed from active views.`,
          actionLabel: "Archive issues",
        },
        onRun: (ids) => {
          const set = new Set(ids)
          setItems((prev) => prev.filter((row) => !set.has(row.id)))
          onLog?.(`Archived ${ids.length} issues`)
        },
      },
    ],
    detailActions: (item) => [
      {
        id: "duplicate",
        label: "Duplicate",
        icon: Copy,
        onRun: () => onLog?.(`Duplicated ${item.id} from detail`),
      },
    ],
    empty: {
      title: "No issues yet",
      description: "Create an issue to start tracking work.",
      filteredTitle: "No matching issues",
      filteredDescription: "Try clearing one of your status, priority, or search filters.",
    },
  })
}

// ---------------------------------------------------------------------------
// 3. Design System Template & Asset Catalog
// ---------------------------------------------------------------------------
export type AssetCatalogBindings = CollectionBindings

const ASSET_FIELDS: readonly CollectionFieldSpec[] = [
  { key: "title", label: "Template", primary: true, sortable: true },
  { key: "category", label: "Category", kind: "badge" },
  { key: "license", label: "License", kind: "text" },
  { key: "owner", label: "Owner", kind: "text" },
  { key: "downloads", label: "Uses", kind: "number", align: "end", sortable: true },
]

const ASSET_FACETS: readonly CollectionFilterFacet[] = [
  {
    key: "category",
    label: "Category",
    options: [
      { value: "email", label: "Email" },
      { value: "dashboard", label: "Dashboard" },
      { value: "onboarding", label: "Onboarding" },
    ],
  },
  {
    key: "status",
    label: "Status",
    options: [
      { value: "published", label: "Published" },
      { value: "draft", label: "Draft" },
    ],
  },
  {
    key: "license",
    label: "License",
    options: [
      { value: "internal", label: "Internal" },
      { value: "public", label: "Public" },
    ],
  },
]

const SEED_ASSETS: readonly CollectionItem[] = [
  [
    "tpl-1",
    "Quarterly Billing Summary",
    "Automated PDF & email digest layout",
    "email",
    "published",
    "success",
    "internal",
    "Design Ops",
    1420,
  ],
  [
    "tpl-2",
    "SaaS Operations Console",
    "Multi-pane collection and metrics starter",
    "dashboard",
    "published",
    "success",
    "public",
    "Core UI",
    3180,
  ],
  [
    "tpl-3",
    "Workspace Welcome Flow",
    "3-step guided setup with role picker",
    "onboarding",
    "published",
    "success",
    "public",
    "Growth",
    2290,
  ],
  [
    "tpl-4",
    "Incident Status Digest",
    "Structured postmortem notification kit",
    "email",
    "draft",
    "warning",
    "internal",
    "Reliability",
    410,
  ],
  [
    "tpl-5",
    "Enterprise Usage Report",
    "Seat allocation and spend breakdown cards",
    "dashboard",
    "published",
    "success",
    "internal",
    "Billing",
    1875,
  ],
  [
    "tpl-6",
    "API Key Provisioning",
    "Interactive token creation & scope matrix",
    "onboarding",
    "published",
    "success",
    "public",
    "Platform",
    980,
  ],
  [
    "tpl-7",
    "Renewal Reminder Sequence",
    "Multi-touch renewal notice templates",
    "email",
    "published",
    "success",
    "internal",
    "Growth",
    760,
  ],
  [
    "tpl-8",
    "Release Readiness Board",
    "Checklist and deployment gate layout",
    "dashboard",
    "draft",
    "warning",
    "internal",
    "Core UI",
    530,
  ],
  [
    "tpl-9",
    "Team Invite Landing",
    "Branded workspace invitation flow",
    "onboarding",
    "published",
    "success",
    "public",
    "Design Ops",
    1640,
  ],
].map(([id, title, subtitle, category, status, tone, license, owner, downloads]) => ({
  id: String(id),
  title: String(title),
  subtitle: String(subtitle),
  status: {
    label: String(status) === "published" ? "Published" : "Draft",
    tone: tone as "success" | "warning",
  },
  fields: {
    title: String(title),
    category: { label: String(category) },
    status: String(status),
    license: String(license),
    owner: String(owner),
    downloads: Number(downloads),
  },
  detail: {
    summary: `${category} · ${license} · ${downloads} workspace uses`,
    description: `${subtitle}. Built exclusively with Amenus UI tokens and verified in neutral light and dark modes.`,
    properties: [
      { label: "Category", value: String(category) },
      { label: "Status", value: String(status), tone: tone as "success" | "warning" },
      { label: "License", value: String(license) },
      { label: "Owner", value: String(owner) },
      { label: "Total uses", value: String(downloads) },
    ],
  },
}))

export function useAssetCatalogBindings(onLog?: (msg: string) => void): AssetCatalogBindings {
  return useCollectionBindings({
    items: SEED_ASSETS,
    fields: ASSET_FIELDS,
    facets: ASSET_FACETS,
    sortOptions: [
      { key: "downloads", label: "Most used" },
      { key: "title", label: "Title" },
    ],
    initialPageSize: 6,
    pagingMode: "load-more",
    searchPlaceholder: "Filter e.g. category:email status:published…",
    searchLabel: "Query asset catalog",
    shortcutHint: "/",
    primaryAction: {
      label: "Publish template",
      icon: Rocket,
      onRun: () => onLog?.("Opened Publish template flow"),
    },
    rowCommands: (item) => [
      {
        id: "use-template",
        label: "Use",
        icon: Sparkles,
        primary: true,
        onRun: () => onLog?.(`Used template ${item.title}`),
      },
      {
        id: "duplicate",
        label: "Duplicate",
        icon: Copy,
        onRun: () => onLog?.(`Duplicated ${item.title}`),
      },
      {
        id: "archive",
        label: "Archive",
        icon: Archive,
        destructive: true,
        onRun: () => onLog?.(`Archived ${item.title}`),
      },
    ],
    detailActions: (item) => [
      {
        id: "use-template",
        label: "Use template",
        icon: Sparkles,
        primary: true,
        onRun: () => onLog?.(`Used template ${item.title} from inspector`),
      },
    ],
    empty: {
      title: "No templates available",
      filteredTitle: "No templates match this query",
      filteredDescription: "Try removing a key:value token or clearing the search bar.",
    },
  })
}

// ---------------------------------------------------------------------------
// 4. Desktop Transfer Operations Monitor
// ---------------------------------------------------------------------------
export type TransferMonitorBindings = CollectionBindings

const TRANSFER_FIELDS: readonly CollectionFieldSpec[] = [
  { key: "name", label: "Transfer", primary: true, sortable: true },
  { key: "size", label: "Size", kind: "number", align: "end", sortable: true },
  { key: "progress", label: "Progress", kind: "progress", sortable: true },
  { key: "status", label: "Status", kind: "status", sortable: true },
  { key: "rate", label: "Rate", kind: "number", align: "end", sortable: true },
  { key: "peers", label: "Peers", kind: "number", align: "end", sortable: true },
]

const SEED_TRANSFERS: readonly CollectionItem[] = [
  [
    "tr-1",
    "ubuntu-26.04-desktop-amd64.iso",
    "4.8 GB",
    72,
    "Downloading",
    "warning",
    "18.4 MB/s",
    42,
  ],
  ["tr-2", "blender-4.4-demo-scenes.tar.zst", "2.1 GB", 100, "Seeding", "success", "6.2 MB/s", 19],
  [
    "tr-3",
    "wikipedia-en-zim-2026-12.zim",
    "98.4 GB",
    34,
    "Downloading",
    "warning",
    "11.0 MB/s",
    64,
  ],
  ["tr-4", "amenus-design-archive-v4.zip", "640 MB", 100, "Completed", "success", "—", 0],
  ["tr-5", "postgres-18-benchmarks.tar.gz", "1.4 GB", 48, "Paused", "neutral", "—", 3],
].map(([id, name, size, progress, status, tone, rate, peers]) => ({
  id: String(id),
  title: String(name),
  status: { label: String(status), tone: tone as "success" | "warning" | "neutral" },
  fields: {
    name: String(name),
    size: String(size),
    progress: Number(progress),
    status: { label: String(status), tone: tone as "success" | "warning" | "neutral" },
    rate: String(rate),
    peers: Number(peers),
  },
  detail: {
    properties: [
      { label: "Total size", value: String(size) },
      { label: "Progress", value: `${progress}%` },
      { label: "Transfer rate", value: String(rate) },
      { label: "Connected peers", value: String(peers) },
      { label: "Destination", value: `/downloads/${id}` },
    ],
  },
}))

export function useTransferMonitorBindings(onLog?: (msg: string) => void): TransferMonitorBindings {
  const [items, setItems] = useState<CollectionItem[]>([...SEED_TRANSFERS])

  return useCollectionBindings({
    items,
    fields: TRANSFER_FIELDS,
    sortOptions: [
      { key: "name", label: "Transfer" },
      { key: "progress", label: "Progress" },
      { key: "peers", label: "Peers" },
    ],
    pagingMode: "all",
    searchPlaceholder: "Filter transfers…",
    searchLabel: "Filter transfers",
    shortcutHint: "Ctrl+F",
    rowCommands: (item) => [
      {
        id: "toggle",
        label: item.status?.label === "Paused" ? "Resume" : "Pause",
        icon: item.status?.label === "Paused" ? Play : Pause,
        onRun: () => {
          const nextPaused = item.status?.label !== "Paused"
          setItems((prev) =>
            prev.map((row) =>
              row.id === item.id
                ? {
                    ...row,
                    status: nextPaused
                      ? { label: "Paused", tone: "neutral" }
                      : { label: "Downloading", tone: "warning" },
                    fields: {
                      ...row.fields,
                      status: nextPaused
                        ? { label: "Paused", tone: "neutral" }
                        : { label: "Downloading", tone: "warning" },
                    },
                  }
                : row,
            ),
          )
          onLog?.(`${nextPaused ? "Paused" : "Resumed"} ${item.title}`)
        },
      },
      {
        id: "remove",
        label: "Remove transfer",
        icon: Trash,
        destructive: true,
        confirm: {
          title: `Remove ${item.title}?`,
          description: "The transfer will be removed from the active queue.",
          actionLabel: "Remove",
        },
        onRun: () => {
          setItems((prev) => prev.filter((row) => row.id !== item.id))
          onLog?.(`Removed ${item.title}`)
        },
      },
    ],
    empty: {
      title: "Queue is empty",
      filteredTitle: "No matching transfers",
    },
  })
}

// ---------------------------------------------------------------------------
// 5. Support Ticket Triage Inbox
// ---------------------------------------------------------------------------
export type SupportInboxBindings = CollectionBindings

const SUPPORT_FIELDS: readonly CollectionFieldSpec[] = [
  { key: "subject", label: "Ticket", primary: true, sortable: true },
  { key: "priority", label: "Priority", kind: "badge", sortable: true },
  { key: "channel", label: "Channel", kind: "badge" },
  { key: "owner", label: "Owner", kind: "text" },
  { key: "sla", label: "SLA", kind: "date", align: "end", sortable: true },
]

const SUPPORT_FACETS: readonly CollectionFilterFacet[] = [
  {
    key: "status",
    label: "Status",
    options: [
      { value: "Open", label: "Open" },
      { value: "Pending", label: "Pending" },
      { value: "Solved", label: "Solved" },
    ],
  },
  {
    key: "priority",
    label: "Priority",
    options: [
      { value: "Urgent", label: "Urgent" },
      { value: "High", label: "High" },
      { value: "Normal", label: "Normal" },
    ],
  },
  {
    key: "channel",
    label: "Channel",
    options: [
      { value: "Email", label: "Email" },
      { value: "Chat", label: "Chat" },
      { value: "API", label: "API" },
    ],
  },
  {
    key: "owner",
    label: "Owner",
    options: [
      { value: "Unassigned", label: "Unassigned" },
      { value: "Ava Patel", label: "Ava Patel" },
      { value: "Noah Kim", label: "Noah Kim" },
    ],
  },
]

const SEED_TICKETS: readonly CollectionItem[] = [
  [
    "SUP-401",
    "SSO SAML assertion fails for EU workspace",
    "acme-eu.com · Enterprise",
    "Open",
    "warning",
    "Urgent",
    "danger",
    "Email",
    "Unassigned",
    "12m left",
    1,
  ],
  [
    "SUP-402",
    "Webhook retries missing idempotency header",
    "fintech.dev · Team",
    "Open",
    "warning",
    "High",
    "warning",
    "API",
    "Ava Patel",
    "45m left",
    2,
  ],
  [
    "SUP-403",
    "Invoice PDF shows previous VAT ID",
    "nordicgrid.se · Enterprise",
    "Pending",
    "neutral",
    "Normal",
    "neutral",
    "Email",
    "Noah Kim",
    "3h left",
    3,
  ],
  [
    "SUP-404",
    "Live chat widget disconnects after idle timeout",
    "harborhq.com · Team",
    "Open",
    "warning",
    "High",
    "warning",
    "Chat",
    "Unassigned",
    "1h left",
    2,
  ],
  [
    "SUP-405",
    "Seat downgrade credit calculation question",
    "lumen.studio · Team",
    "Solved",
    "success",
    "Normal",
    "neutral",
    "Email",
    "Ava Patel",
    "Resolved",
    4,
  ],
  [
    "SUP-406",
    "Export CSV truncates UTF-8 customer names",
    "verbena.design · Team",
    "Open",
    "warning",
    "Urgent",
    "danger",
    "Chat",
    "Noah Kim",
    "20m left",
    1,
  ],
  [
    "SUP-407",
    "Audit log API pagination cursor expires early",
    "orbitlabs.co · Enterprise",
    "Pending",
    "neutral",
    "High",
    "warning",
    "API",
    "Ava Patel",
    "2h left",
    2,
  ],
].map(([code, subject, subtitle, status, sTone, priority, pTone, channel, owner, sla, rank]) => ({
  id: String(code),
  code: String(code),
  title: String(subject),
  subtitle: String(subtitle),
  status: { label: String(status), tone: sTone as "warning" | "neutral" | "success" },
  fields: {
    subject: String(subject),
    status: String(status),
    priority: {
      label: String(priority),
      tone: pTone as "danger" | "warning" | "neutral",
      sortValue: Number(rank),
    },
    channel: { label: String(channel) },
    owner: String(owner),
    sla: String(sla),
  },
  detail: {
    summary: `${code} · ${channel} · ${priority} priority`,
    description: `Customer reported "${subject}" (${subtitle}). Review attached diagnostics and reply before SLA (${sla}).`,
    properties: [
      { label: "Status", value: String(status), tone: sTone as "warning" | "neutral" | "success" },
      {
        label: "Priority",
        value: String(priority),
        tone: pTone as "danger" | "warning" | "neutral",
      },
      { label: "Channel", value: String(channel) },
      { label: "Owner", value: String(owner) },
      { label: "SLA target", value: String(sla) },
    ],
    activity: [
      {
        id: `${code}-1`,
        actor: "Customer",
        text: "opened ticket with diagnostic trace",
        time: "18m ago",
      },
      {
        id: `${code}-2`,
        actor: "Router",
        text: `tagged ${channel} / ${priority}`,
        time: "17m ago",
      },
    ],
  },
}))

export function useSupportInboxBindings(onLog?: (msg: string) => void): SupportInboxBindings {
  const [items, setItems] = useState<CollectionItem[]>([...SEED_TICKETS])

  return useCollectionBindings({
    items,
    fields: SUPPORT_FIELDS,
    facets: SUPPORT_FACETS,
    sortOptions: [
      { key: "priority", label: "Priority" },
      { key: "sla", label: "SLA" },
      { key: "subject", label: "Subject" },
    ],
    initialPageSize: 5,
    pageSizeOptions: [5, 10, 25],
    searchPlaceholder: "Search tickets or customer domain…",
    searchLabel: "Search support tickets",
    rowCommands: (item) => [
      {
        id: "assign-ava",
        label: "Assign to Ava",
        icon: UserPlus,
        onRun: () => {
          setItems((prev) =>
            prev.map((row) =>
              row.id === item.id ? { ...row, fields: { ...row.fields, owner: "Ava Patel" } } : row,
            ),
          )
          onLog?.(`Assigned ${item.id} to Ava Patel`)
        },
      },
      {
        id: "copy-id",
        label: "Copy ticket ID",
        icon: Copy,
        onRun: () => onLog?.(`Copied ${item.id}`),
      },
      {
        id: "close-ticket",
        label: "Close ticket",
        icon: Archive,
        destructive: true,
        confirm: {
          title: `Close ${item.id}?`,
          description: "This marks the support ticket as solved and notifies the customer.",
          actionLabel: "Close ticket",
        },
        onRun: () => {
          setItems((prev) =>
            prev.map((row) =>
              row.id === item.id
                ? {
                    ...row,
                    status: { label: "Solved", tone: "success" },
                    fields: { ...row.fields, status: "Solved" },
                  }
                : row,
            ),
          )
          onLog?.(`Closed ${item.id}`)
        },
      },
    ],
    batchCommands: [
      {
        id: "bulk-assign",
        label: "Assign to Ava",
        icon: UserPlus,
        onRun: (ids) => {
          const set = new Set(ids)
          setItems((prev) =>
            prev.map((row) =>
              set.has(row.id) ? { ...row, fields: { ...row.fields, owner: "Ava Patel" } } : row,
            ),
          )
          onLog?.(`Assigned ${ids.length} tickets`)
        },
      },
      {
        id: "bulk-close",
        label: "Close selected",
        icon: Archive,
        destructive: true,
        confirm: {
          title: "Close selected tickets?",
          description: (count) => `${count} support tickets will be marked as solved.`,
          actionLabel: "Close tickets",
        },
        onRun: (ids) => {
          const set = new Set(ids)
          setItems((prev) =>
            prev.map((row) =>
              set.has(row.id)
                ? {
                    ...row,
                    status: { label: "Solved", tone: "success" },
                    fields: { ...row.fields, status: "Solved" },
                  }
                : row,
            ),
          )
          onLog?.(`Closed ${ids.length} tickets`)
        },
      },
    ],
    detailActions: (item) => [
      {
        id: "assign-ava",
        label: "Assign to Ava",
        icon: UserPlus,
        primary: true,
        onRun: () => onLog?.(`Assigned ${item.id} from inspector`),
      },
    ],
    empty: {
      title: "Inbox clear",
      description: "No open support tickets.",
      filteredTitle: "No matching tickets",
      filteredDescription: "Try clearing a filter in the Filter menu.",
    },
  })
}
