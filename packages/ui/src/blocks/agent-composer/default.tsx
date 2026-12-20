import { useRef, useState, type ChangeEvent, type ComponentType } from "react"
import {
  ArrowUp,
  AtSign,
  Bot,
  Brain,
  ChevronDown,
  FileCode2,
  FileImage,
  FileText,
  Folder,
  FolderOpen,
  GitBranch,
  Lock,
  LockOpen,
  Paperclip,
  Plus,
  Server,
  Shield,
  Sparkles,
  X,
} from "@amenus/ui/lib/icons"
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from "@amenus/ui/components/attachment"
import { Button } from "@amenus/ui/components/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@amenus/ui/components/command"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuEmpty,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuList,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSearch,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@amenus/ui/components/dropdown-menu"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@amenus/ui/components/input-group"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemSeparator,
  ItemTitle,
} from "@amenus/ui/components/item"
import { Kbd, KbdHint } from "@amenus/ui/components/kbd"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@amenus/ui/components/popover"
import { ToggleGroup, ToggleGroupItem } from "@amenus/ui/components/toggle-group"

type Model = {
  id: string
  name: string
  description: string
  icon: ComponentType
  /** Whether the model accepts a reasoning effort. */
  reasoning: boolean
}

const modelGroups: { heading: string; models: Model[] }[] = [
  {
    heading: "Hosted",
    models: [
      {
        id: "atlas-large",
        name: "Atlas Large",
        description: "Best for complex, multi-step work",
        icon: Sparkles,
        reasoning: true,
      },
      {
        id: "atlas",
        name: "Atlas",
        description: "Balanced speed and quality",
        icon: Brain,
        reasoning: true,
      },
      {
        id: "atlas-mini",
        name: "Atlas Mini",
        description: "Fastest for quick edits",
        icon: Bot,
        reasoning: false,
      },
    ],
  },
  {
    heading: "Local",
    models: [
      {
        id: "local-coder",
        name: "Local Coder 32B",
        description: "Runs on this machine",
        icon: Server,
        reasoning: false,
      },
    ],
  },
]
const models = modelGroups.flatMap((group) => group.models)

const efforts = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
] as const
type Effort = (typeof efforts)[number]["value"]

const accessLevels = [
  {
    value: "read",
    label: "Read only",
    description: "Reads files and answers questions",
    icon: Lock,
  },
  {
    value: "ask",
    label: "Ask first",
    description: "Asks before edits and commands",
    icon: Shield,
  },
  {
    value: "full",
    label: "Full access",
    description: "Edits and runs commands freely",
    icon: LockOpen,
  },
] as const
type Access = (typeof accessLevels)[number]["value"]

const branches = ["main", "feat/agent-composer", "fix/popover-focus", "release/1.4", "docs/roadmap"]

type ContextItem = {
  id: string
  kind: "file" | "folder" | "image"
  name: string
  detail: string
}

const contextIcons = {
  file: FileCode2,
  folder: Folder,
  image: FileImage,
} as const

const sampleContext: ContextItem[] = [
  {
    id: "sample-folder",
    kind: "folder",
    name: "src/components",
    detail: "24 files",
  },
  { id: "sample-file", kind: "file", name: "composer.tsx", detail: "4.2 KB" },
  { id: "sample-image", kind: "image", name: "mockup.png", detail: "310 KB" },
]

function formatSize(bytes: number) {
  if (bytes < 1024) return bytes + " B"
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB"
  return (bytes / 1024 / 1024).toFixed(1) + " MB"
}

/** Turns a file picker selection into context items. A folder selection becomes one item. */
function toContext(files: FileList, folder: boolean): ContextItem[] {
  const list = Array.from(files)
  if (!list.length) return []
  if (folder) {
    const name = list[0]!.webkitRelativePath.split("/")[0] || "Folder"
    return [
      {
        id: "folder-" + name + "-" + Date.now(),
        kind: "folder",
        name,
        detail: list.length + (list.length === 1 ? " file" : " files"),
      },
    ]
  }
  return list.map((file) => ({
    id: "file-" + file.name + "-" + file.lastModified,
    kind: file.type.startsWith("image/") ? "image" : "file",
    name: file.name,
    detail: formatSize(file.size),
  }))
}

export default function AgentComposer() {
  const [draft, setDraft] = useState("")
  const [context, setContext] = useState(sampleContext)
  const [modelId, setModelId] = useState(models[0]!.id)
  const [effort, setEffort] = useState<Effort>("medium")
  const [modelOpen, setModelOpen] = useState(false)
  const [access, setAccess] = useState<Access>("ask")
  const [branch, setBranch] = useState(branches[1]!)
  const textarea = useRef<HTMLTextAreaElement>(null)
  const modelSearch = useRef<HTMLInputElement>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const folderInput = useRef<HTMLInputElement>(null)

  const model = models.find((m) => m.id === modelId)!
  const accessLevel = accessLevels.find((level) => level.value === access)!
  const effortLabel = efforts.find((e) => e.value === effort)!.label
  const AccessIcon = accessLevel.icon
  const canSend = draft.trim().length > 0

  const addFiles = (folder: boolean) => (event: ChangeEvent<HTMLInputElement>) => {
    const { files } = event.currentTarget
    if (files) {
      const added = toContext(files, folder)
      setContext((current) => [
        ...current,
        ...added.filter((item) => !current.some((c) => c.id === item.id)),
      ])
    }
    event.currentTarget.value = ""
    textarea.current?.focus()
  }

  const mention = () => {
    setDraft((current) => (current && !current.endsWith(" ") ? current + " @" : current + "@"))
    // Focus once the menu has closed and returned focus to its trigger.
    requestAnimationFrame(() => textarea.current?.focus())
  }

  return (
    <form
      className="@container mx-auto flex w-full max-w-2xl flex-col gap-(--ui-space-tight)"
      onSubmit={(event) => {
        event.preventDefault()
        if (!canSend) return
        setDraft("")
        textarea.current?.focus()
      }}
    >
      <input type="file" multiple hidden ref={fileInput} onChange={addFiles(false)} />
      <input
        type="file"
        hidden
        ref={(node) => {
          folderInput.current = node
          node?.setAttribute("webkitdirectory", "")
        }}
        onChange={addFiles(true)}
      />
      {/* A stacked composer: rows run top to bottom and the frame follows the card radius. */}
      <InputGroup
        variant="composer"
        className="flex-col items-stretch [--ui-composer-radius:var(--ui-panel-radius)]"
      >
        {context.length > 0 && (
          <InputGroupAddon align="block-start">
            <AttachmentGroup className="w-full min-w-0" aria-label="Context">
              {context.map((item) => {
                const Icon = contextIcons[item.kind]
                return (
                  <Attachment key={item.id} size="xs">
                    <AttachmentMedia>
                      <Icon />
                    </AttachmentMedia>
                    <AttachmentContent>
                      <AttachmentTitle>{item.name}</AttachmentTitle>
                      <AttachmentDescription>{item.detail}</AttachmentDescription>
                    </AttachmentContent>
                    <AttachmentActions>
                      <AttachmentAction
                        aria-label={"Remove " + item.name}
                        title="Remove"
                        onClick={() => {
                          setContext((current) => current.filter((c) => c.id !== item.id))
                          textarea.current?.focus()
                        }}
                      >
                        <X />
                      </AttachmentAction>
                    </AttachmentActions>
                  </Attachment>
                )
              })}
            </AttachmentGroup>
          </InputGroupAddon>
        )}
        <InputGroupTextarea
          ref={textarea}
          rows={2}
          className="field-sizing-content max-h-48"
          aria-label="Prompt"
          placeholder="Ask, plan or build. Type @ to mention a file."
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault()
              event.currentTarget.form?.requestSubmit()
            }
          }}
        />
        <InputGroupAddon align="block-end">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <InputGroupButton
                  iconOnly
                  size="default"
                  aria-label="Add context"
                  title="Add context"
                />
              }
            >
              <Plus />
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" className="w-56">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Add context</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => fileInput.current?.click()}>
                  <Paperclip />
                  Upload files
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => folderInput.current?.click()}>
                  <FolderOpen />
                  Add folder
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={mention}>
                <AtSign />
                Mention a file
                <DropdownMenuShortcut>@</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem disabled={!context.length} onClick={() => setContext([])}>
                <FileText />
                Clear context
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Popover open={modelOpen} onOpenChange={setModelOpen}>
            <PopoverTrigger
              render={<InputGroupButton size="default" aria-label={"Model: " + model.name} />}
            >
              <model.icon />
              {model.name}
              {model.reasoning && <span className="hidden @md:inline">· {effortLabel}</span>}
              <ChevronDown />
            </PopoverTrigger>
            <PopoverContent
              flush
              side="top"
              align="start"
              initialFocus={modelSearch}
              className="w-80"
            >
              <PopoverTitle className="sr-only">Model</PopoverTitle>
              <Command label="Search models" defaultValue={model.name}>
                <CommandInput
                  ref={modelSearch}
                  aria-label="Search models"
                  placeholder="Search models…"
                />
                <CommandList>
                  <CommandEmpty>No models found.</CommandEmpty>
                  {modelGroups.map((group) => (
                    <CommandGroup key={group.heading} heading={group.heading}>
                      {group.models.map((option) => (
                        <CommandItem
                          key={option.id}
                          value={option.name}
                          keywords={[option.description]}
                          data-checked={option.id === modelId}
                          onSelect={() => {
                            setModelId(option.id)
                            setModelOpen(false)
                          }}
                        >
                          <option.icon />
                          <ItemContent>
                            <ItemTitle>{option.name}</ItemTitle>
                            <ItemDescription>{option.description}</ItemDescription>
                          </ItemContent>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  ))}
                </CommandList>
              </Command>
              <ItemSeparator />
              <Item size="sm" className="[--ui-item-content-gap:0px]">
                <ItemContent>
                  <ItemTitle id="agent-composer-effort">Reasoning</ItemTitle>
                  <ItemDescription>
                    {model.reasoning
                      ? "Higher effort thinks longer"
                      : "Not supported by this model"}
                  </ItemDescription>
                </ItemContent>
                <ItemActions>
                  <ToggleGroup
                    variant="outline"
                    size="xs"
                    spacing={0}
                    aria-labelledby="agent-composer-effort"
                    disabled={!model.reasoning}
                    value={[effort]}
                    onValueChange={(value) => {
                      const next = value[0] as Effort | undefined
                      if (next) setEffort(next)
                    }}
                  >
                    {efforts.map((option) => (
                      <ToggleGroupItem key={option.value} value={option.value}>
                        {option.label}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                </ItemActions>
              </Item>
            </PopoverContent>
          </Popover>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <InputGroupButton size="default" aria-label={"Access: " + accessLevel.label} />
              }
            >
              <AccessIcon />
              <span className="hidden @sm:inline">{accessLevel.label}</span>
              <ChevronDown />
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" className="w-72">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Access</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={access}
                  onValueChange={(value) => setAccess(value as Access)}
                >
                  {accessLevels.map((level) => (
                    <DropdownMenuRadioItem key={level.value} value={level.value} closeOnClick>
                      <level.icon />
                      <ItemContent>
                        <ItemTitle>{level.label}</ItemTitle>
                        <ItemDescription>{level.description}</ItemDescription>
                      </ItemContent>
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <InputGroupButton
            type="submit"
            size="default"
            variant="solid"
            iconOnly
            // The disabled state paints every variant, ghost-faint; keep a secondary fill while empty.
            className="ms-auto disabled:bg-secondary"
            aria-label="Send"
            title="Send"
            disabled={!canSend}
          >
            <ArrowUp />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>

      <div className="flex min-w-0 items-center justify-between gap-(--ui-space-inline)">
        <DropdownMenu searchable>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="default"
                // Lines the icon up with the + icon: composer gutter + centered icon inset − own gutter.
                className="ms-[calc(var(--ui-composer-gutter)_+_(var(--control-height)_-_var(--control-icon))_/_2_-_var(--ui-control-gutter))]"
                aria-label={"Branch: " + branch}
              />
            }
          >
            <GitBranch />
            <span className="min-w-0 truncate">{branch}</span>
            <ChevronDown />
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" className="w-64">
            <DropdownMenuSearch placeholder="Switch branch…" aria-label="Find branch" />
            <DropdownMenuList>
              <DropdownMenuRadioGroup value={branch} onValueChange={setBranch}>
                {branches.map((name) => (
                  <DropdownMenuRadioItem key={name} value={name} closeOnClick>
                    <GitBranch />
                    <span className="min-w-0 truncate">{name}</span>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
              <DropdownMenuEmpty>No branches found</DropdownMenuEmpty>
            </DropdownMenuList>
          </DropdownMenuContent>
        </DropdownMenu>
        <KbdHint className="hidden @sm:flex">
          <Kbd>⏎</Kbd> to send · <Kbd>⇧</Kbd>
          <Kbd>⏎</Kbd> for a new line
        </KbdHint>
      </div>
    </form>
  )
}
