import { useRef, useState } from "react"
import {
  Timer,
  ArrowUp,
  ArrowDown,
  Plus,
  FileText,
  CheckCheck,
  MessageCircle,
  CircleCheck,
  CircleDashed,
  Loader2,
  TriangleAlert,
  Heart,
  CalendarDays,
  Pin,
  CodeXml,
  UserRound,
  UsersRound,
  ArrowRight,
  ArrowLeft,
  Check,
} from "@amenus/ui/lib/icons"
import { Button } from "@amenus/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@amenus/ui/components/dropdown-menu"
import { InputGroup, InputGroupButton, InputGroupInput } from "@amenus/ui/components/input-group"
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentTrigger,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from "@amenus/ui/components/attachment"
import { Avatar, AvatarFallback } from "@amenus/ui/components/avatar"
import { Bubble, BubbleContent, BubbleGroup, BubbleReactions } from "@amenus/ui/components/bubble"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockFooter,
  CodeBlockLine,
  CodeBlockTitle,
} from "@amenus/ui/components/code-block"
import { Marker, MarkerContent, MarkerIcon } from "@amenus/ui/components/marker"
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageGroup,
  MessageHeader,
  MessageFooter,
} from "@amenus/ui/components/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@amenus/ui/components/message-scroller"
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireInput,
  QuestionnairePrevious,
  QuestionnaireSkip,
  QuestionnaireNext,
  QuestionnaireError,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireItem,
  QuestionnaireProgress,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@amenus/ui/components/questionnaire"
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceLine,
  TraceIcon,
  TraceRow,
  TraceTitle,
} from "@amenus/ui/components/trace"

import { PreviewGrid, PreviewCell, PreviewOptions } from "./preview-matrix"
import { controlSizes, surfaceVariants } from "@amenus/ui/system/recipes/hooks"
import type { ShowcaseItem } from "./showcase-card"

const SAMPLE_SNIPPET = `export function Example() {
  return <Button>Hello</Button>
}`

function ConversationPreview() {
  const [draft, setDraft] = useState("")
  const [messages, setMessages] = useState<{ id: string; text: string }[]>([])
  const input = useRef<HTMLInputElement>(null)

  return (
    <div className="mx-auto max-w-(--ui-reading-width)">
      <MessageGroup className="gap-6">
        <Message align="end">
          <MessageContent>
            <Bubble variant="outgoing">
              <BubbleContent>How can I make this page easier to scan?</BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>
        <Message>
          <MessageContent>
            <Bubble variant="incoming">
              <BubbleContent>
                Start with the first screen. Give the main action a clear label, group related links
                together, and move secondary details below the introduction.
              </BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>
        {messages.map(({ id, text }) => (
          <Message key={id} align="end">
            <MessageContent>
              <Bubble variant="outgoing">
                <BubbleContent>{text}</BubbleContent>
              </Bubble>
            </MessageContent>
          </Message>
        ))}
      </MessageGroup>
      <form
        className="mt-8"
        onSubmit={(event) => {
          event.preventDefault()
          const text = draft.trim()
          if (!text) return
          setMessages([...messages, { id: crypto.randomUUID(), text }])
          setDraft("")
          input.current?.focus()
        }}
      >
        <InputGroup variant="composer">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  iconOnly
                  type="button"
                  aria-label="Insert a sample prompt"
                />
              }
            >
              <Plus />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {["Suggest a shorter headline.", "Show me a mobile layout."].map((prompt) => (
                <DropdownMenuItem key={prompt} onClick={() => setDraft(prompt)}>
                  {prompt}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <InputGroupInput
            ref={input}
            aria-label="Preview message"
            placeholder="Ask anything"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <InputGroupButton
            type="submit"
            size="default"
            variant="solid"
            iconOnly
            aria-label="Add preview message"
            disabled={!draft.trim()}
          >
            <ArrowUp />
          </InputGroupButton>
        </InputGroup>
      </form>
    </div>
  )
}

export const conversationItems: ShowcaseItem[] = [
  {
    id: "attachment",
    combinations: () => <AttachmentMatrix />,
    title: "Attachment",
    category: "conversation",
    variants: [
      {
        label: "States",
        render: () => (
          <AttachmentGroup>
            {(["done", "idle", "uploading", "error"] as const).map((state) => (
              <Attachment key={state} state={state}>
                <AttachmentMedia>PDF</AttachmentMedia>
                <AttachmentContent>
                  <AttachmentTitle>tokens-{state}.pdf</AttachmentTitle>
                  <AttachmentDescription>{state}</AttachmentDescription>
                </AttachmentContent>
              </Attachment>
            ))}
          </AttachmentGroup>
        ),
      },
      {
        label: "Sizes",
        render: () => (
          <AttachmentGroup>
            {(["default", "sm", "xs"] as const).map((size) => (
              <Attachment key={size} size={size}>
                <AttachmentMedia>IMG</AttachmentMedia>
                <AttachmentContent>
                  <AttachmentTitle>preview-{size}.png</AttachmentTitle>
                  <AttachmentDescription>{size}</AttachmentDescription>
                </AttachmentContent>
              </Attachment>
            ))}
          </AttachmentGroup>
        ),
      },
      {
        label: "Vertical",
        render: () => (
          <AttachmentGroup>
            <Attachment orientation="vertical">
              <AttachmentMedia>FIG</AttachmentMedia>
              <AttachmentContent>
                <AttachmentTitle>system.fig</AttachmentTitle>
                <AttachmentDescription>1.4 MB</AttachmentDescription>
              </AttachmentContent>
            </Attachment>
          </AttachmentGroup>
        ),
      },
    ],
  },
  {
    id: "bubble",
    combinations: () => <BubbleMatrix />,
    title: "Bubble",
    category: "conversation",
    variants: [
      {
        label: "Variants",
        render: () => (
          <BubbleGroup>
            {(
              [
                "default",
                "secondary",
                "muted",
                "tinted",
                "outline",
                "ghost",
                "destructive",
              ] as const
            ).map((variant) => (
              <Bubble key={variant} variant={variant}>
                <BubbleContent>Variant: {variant}</BubbleContent>
              </Bubble>
            ))}
          </BubbleGroup>
        ),
      },
      {
        label: "Alignment",
        render: () => (
          <BubbleGroup>
            <Bubble variant="incoming" align="start">
              <BubbleContent>Aligned start (incoming)</BubbleContent>
            </Bubble>
            <Bubble variant="outgoing" align="end">
              <BubbleContent>Aligned end (outgoing)</BubbleContent>
            </Bubble>
          </BubbleGroup>
        ),
      },
    ],
  },
  {
    id: "code-block",
    combinations: () => <CodeBlockMatrix />,
    title: "Code Block",
    category: "conversation",
    variants: [
      {
        label: "Default & Diff lines",
        render: () => (
          <CodeBlock>
            <CodeBlockHeader>
              <CodeBlockTitle>example.tsx</CodeBlockTitle>
              <CodeBlockActions>
                <CodeBlockCopyButton value={SAMPLE_SNIPPET} />
              </CodeBlockActions>
            </CodeBlockHeader>
            <CodeBlockContent lineNumbers>
              <CodeBlockLine>export function Example() &#123;</CodeBlockLine>
              <CodeBlockLine variant="removed">
                {" "}
                return &lt;button&gt;Old&lt;/button&gt;
              </CodeBlockLine>
              <CodeBlockLine variant="added">
                {" "}
                return &lt;Button&gt;New&lt;/Button&gt;
              </CodeBlockLine>
              <CodeBlockLine variant="highlighted">&#125;</CodeBlockLine>
            </CodeBlockContent>
          </CodeBlock>
        ),
      },
      {
        label: "Destructive & Small",
        render: () => (
          <CodeBlock variant="destructive" size="sm">
            <CodeBlockHeader>
              <CodeBlockTitle>error.log</CodeBlockTitle>
            </CodeBlockHeader>
            <CodeBlockContent>TypeError: Cannot read properties of undefined</CodeBlockContent>
          </CodeBlock>
        ),
      },
    ],
  },
  {
    id: "marker",
    combinations: () => <MarkerMatrix />,
    title: "Marker",
    category: "conversation",
    variants: [
      {
        label: "Variants",
        render: () => (
          <div className="space-y-4">
            <Marker variant="default">
              <MarkerContent>Default marker</MarkerContent>
            </Marker>
            <Marker variant="separator">
              <MarkerContent>Separator marker</MarkerContent>
            </Marker>
            <Marker variant="border">
              <MarkerContent>Border marker</MarkerContent>
            </Marker>
          </div>
        ),
      },
    ],
  },
  {
    id: "message",
    combinations: () => <MessageMatrix />,
    title: "Message",
    category: "conversation",
    variants: [
      {
        label: "Conversation · local preview",
        render: () => <ConversationPreview />,
      },
      {
        label: "Start & End",
        render: () => (
          <MessageGroup className="gap-4">
            <Message align="start">
              <MessageAvatar>
                <Avatar className="size-8">
                  <AvatarFallback>AI</AvatarFallback>
                </Avatar>
              </MessageAvatar>
              <MessageContent>
                <MessageHeader>Assistant</MessageHeader>
                <Bubble variant="muted">
                  <BubbleContent>How can I help with this component?</BubbleContent>
                </Bubble>
              </MessageContent>
            </Message>
            <Message align="end">
              <MessageAvatar>
                <Avatar className="size-8">
                  <AvatarFallback>YO</AvatarFallback>
                </Avatar>
              </MessageAvatar>
              <MessageContent>
                <MessageHeader>You</MessageHeader>
                <Bubble variant="default">
                  <BubbleContent>Show every variant side by side.</BubbleContent>
                </Bubble>
              </MessageContent>
            </Message>
          </MessageGroup>
        ),
      },
    ],
  },
  {
    id: "message-scroller",
    combinations: () => <MessageScrollerMatrix />,
    title: "Message Scroller",
    category: "conversation",
    render: () => (
      <MessageScrollerProvider>
        <MessageScroller className="h-40 rounded-lg border">
          <MessageScrollerViewport className="p-3">
            <MessageScrollerContent className="gap-2">
              {["First message", "Second message", "Third message", "Fourth message"].map(
                (text) => (
                  <MessageScrollerItem key={text}>
                    <Bubble variant="secondary">
                      <BubbleContent>{text}</BubbleContent>
                    </Bubble>
                  </MessageScrollerItem>
                ),
              )}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>
    ),
  },
  {
    id: "questionnaire",
    combinations: () => <QuestionnaireMatrix />,
    title: "Questionnaire",
    category: "conversation",
    render: () => (
      <Questionnaire>
        <QuestionnaireProgress />
        <QuestionnaireItem name="preset">
          <QuestionnaireTitle>Which preset do you prefer?</QuestionnaireTitle>
          <QuestionnaireDescription>Select one option to continue.</QuestionnaireDescription>
          <QuestionnaireChoices>
            <QuestionnaireChoice value="base-nova">Base Nova</QuestionnaireChoice>
            <QuestionnaireChoice value="base-vega">Base Vega</QuestionnaireChoice>
          </QuestionnaireChoices>
        </QuestionnaireItem>
        <QuestionnaireActions>
          <QuestionnaireSubmit size="sm">Confirm</QuestionnaireSubmit>
        </QuestionnaireActions>
      </Questionnaire>
    ),
  },
  {
    id: "trace",
    combinations: () => <TraceMatrix />,
    title: "Trace",
    category: "conversation",
    variants: [
      {
        label: "Statuses",
        render: () => (
          <Trace>
            <TraceCollapsible defaultOpen>
              <TraceCollapsibleTrigger>
                <TraceLine>
                  <TraceTitle>Completed step</TraceTitle>
                  <TraceDescription>0.8s</TraceDescription>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <div className="text-muted-foreground text-xs">Step output details.</div>
              </TraceCollapsibleContent>
            </TraceCollapsible>
            <TraceLine status="running">
              <TraceTitle>Running step...</TraceTitle>
            </TraceLine>
            <TraceLine status="pending">
              <TraceTitle>Pending step</TraceTitle>
            </TraceLine>
            <TraceLine status="error">
              <TraceTitle>Failed step</TraceTitle>
            </TraceLine>
          </Trace>
        ),
      },
    ],
  },
]

const sizes = Object.keys(controlSizes) as (keyof typeof controlSizes)[]
const variants = Object.keys(surfaceVariants.variant) as (keyof typeof surfaceVariants.variant)[]
const iconSizes = { xs: "icon-xs", sm: "icon-sm", default: "icon", lg: "icon-lg" } as const
const alignments = ["start", "end"] as const
const contentOptions = ["Text", "Icon + text", "Icon"] as const
const bubbleStyles = [
  "incoming",
  "outgoing",
  "default",
  "secondary",
  "muted",
  "tinted",
  "outline",
  "ghost",
  "destructive",
] as const

function ActionOptions({
  children,
  iconOnly = false,
}: {
  iconOnly?: boolean
  children: (
    props: {
      size: (typeof sizes)[number] | (typeof iconSizes)[keyof typeof iconSizes]
      variant: (typeof variants)[number]
    },
    content: (typeof contentOptions)[number],
  ) => React.ReactNode
}) {
  return (
    <PreviewOptions label="Action variant" options={variants}>
      {(variant) => (
        <PreviewOptions label="Action size" options={sizes}>
          {(size) =>
            iconOnly ? (
              children({ size: iconSizes[size], variant }, "Icon")
            ) : (
              <PreviewOptions label="Action content" options={contentOptions}>
                {(content) =>
                  children({ variant, size: content === "Icon" ? iconSizes[size] : size }, content)
                }
              </PreviewOptions>
            )
          }
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}

function AttachmentMatrix() {
  return (
    <PreviewOptions label="Media" options={["icon", "document", "image", "none"]}>
      {(media) => (
        <PreviewOptions
          label="Caption"
          options={
            media === "none"
              ? ["Title and description", "Title"]
              : ["Title and description", "Title", "None"]
          }
        >
          {(caption) => (
            <PreviewOptions label="Actions" options={["None", "Pin"]}>
              {(action) => {
                function examples(
                  props?: React.ComponentProps<typeof AttachmentAction>,
                  content: (typeof contentOptions)[number] = "Icon",
                ) {
                  return (
                    <PreviewGrid min="14rem">
                      {(["horizontal", "vertical"] as const).flatMap((orientation) =>
                        (["default", "sm", "xs"] as const).map((size) => (
                          <PreviewCell key={orientation + size} label={orientation + " · " + size}>
                            <div className="grid gap-4">
                              {(["idle", "uploading", "processing", "error", "done"] as const).map(
                                (state) => (
                                  <div key={state} className="grid gap-1">
                                    <span className="text-xs text-muted-foreground">{state}</span>
                                    <Attachment state={state} size={size} orientation={orientation}>
                                      {media !== "none" && (
                                        <AttachmentMedia variant={media}>
                                          {media === "image" ? (
                                            <div className="size-full bg-linear-to-br from-chart-1 via-chart-2 to-chart-3" />
                                          ) : (
                                            <FileText />
                                          )}
                                        </AttachmentMedia>
                                      )}
                                      {caption !== "None" && (
                                        <AttachmentContent>
                                          <AttachmentTitle>
                                            {media === "image" ? "Sky.png" : "Notes.pdf"}
                                          </AttachmentTitle>
                                          {caption === "Title and description" && (
                                            <AttachmentDescription>
                                              {state === "done" ? "1.2 MB" : state}
                                            </AttachmentDescription>
                                          )}
                                        </AttachmentContent>
                                      )}
                                      {props && <FileActions button={props} content={content} />}
                                    </Attachment>
                                  </div>
                                ),
                              )}
                            </div>
                          </PreviewCell>
                        )),
                      )}
                    </PreviewGrid>
                  )
                }
                return action === "None" ? examples() : <ActionOptions>{examples}</ActionOptions>
              }}
            </PreviewOptions>
          )}
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}

function FileActions({
  button,
  content,
}: {
  button: React.ComponentProps<typeof AttachmentAction>
  content: (typeof contentOptions)[number]
}) {
  const [pinned, setPinned] = useState(false)
  const [details, setDetails] = useState(false)
  return (
    <>
      <AttachmentTrigger
        aria-label="File details"
        aria-expanded={details}
        onClick={() => setDetails(!details)}
      />
      <AttachmentActions>
        <AttachmentAction
          {...button}
          aria-pressed={pinned}
          aria-label="Pin file"
          onClick={() => setPinned(!pinned)}
        >
          {content !== "Text" && <Pin />}
          {content !== "Icon" && "Pin"}
        </AttachmentAction>
      </AttachmentActions>
      {details && <span className="basis-full text-xs">Added today</span>}
    </>
  )
}

function BubbleMatrix() {
  return (
    <PreviewOptions label="Content" options={contentOptions}>
      {(content) => (
        <PreviewOptions
          label="Reaction"
          options={["None", "Top start", "Top end", "Bottom start", "Bottom end"]}
        >
          {(reaction) => (
            <PreviewGrid min="16rem">
              {bubbleStyles.map((variant) => (
                <PreviewCell key={variant} label={variant}>
                  <BubbleGroup className={reaction === "None" ? "gap-3" : "gap-8 py-5"}>
                    {alignments.map((align) => (
                      <Bubble key={align} variant={variant} align={align}>
                        <BubbleContent className="flex items-center gap-1">
                          {content !== "Text" && <MessageCircle className="size-4" />}
                          <span className={content === "Icon" ? "sr-only" : undefined}>
                            Message · {align}
                          </span>
                        </BubbleContent>
                        {reaction !== "None" && (
                          <BubbleReactions
                            side={reaction.startsWith("Top") ? "top" : "bottom"}
                            align={reaction.endsWith("start") ? "start" : "end"}
                          >
                            <Heart className="size-3" />
                            <span className="sr-only">Likes</span>2
                          </BubbleReactions>
                        )}
                      </Bubble>
                    ))}
                  </BubbleGroup>
                </PreviewCell>
              ))}
            </PreviewGrid>
          )}
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}

const exampleLines = [
  ["default", "function greeting() {"],
  ["removed", "  return 'Good morning'"],
  ["added", "  return 'Welcome to your new workspace'"],
  ["highlighted", "}"],
] as const

function CodeBlockMatrix() {
  return (
    <PreviewOptions label="Header" options={["Text", "Icon + text", "Icon", "None"]}>
      {(header) => (
        <PreviewOptions label="Footer" options={["None", "Language"]}>
          {(footer) => (
            <PreviewOptions label="Lines" options={["Diff", "Plain"]}>
              {(lines) => (
                <ActionOptions iconOnly>
                  {(button) => {
                    const value =
                      lines === "Plain"
                        ? SAMPLE_SNIPPET
                        : exampleLines.map(([, text]) => text).join("\n")
                    return (
                      <PreviewGrid min="20rem">
                        {(["default", "destructive"] as const).flatMap((variant) =>
                          (["default", "sm"] as const).flatMap((size) =>
                            [true, false].flatMap((wrap) =>
                              [true, false].map((numbered) => {
                                const label = [
                                  variant,
                                  size,
                                  wrap ? "Wrap" : "Scroll",
                                  numbered ? "Numbered" : "Unnumbered",
                                ].join(" · ")
                                const actions = (
                                  <CodeBlockActions>
                                    <CodeBlockCopyButton value={value} {...button} />
                                  </CodeBlockActions>
                                )
                                return (
                                  <PreviewCell key={label} label={label}>
                                    <CodeBlock variant={variant} size={size}>
                                      {header === "None" ? (
                                        actions
                                      ) : (
                                        <CodeBlockHeader>
                                          <CodeBlockTitle>
                                            {header !== "Text" && <CodeXml />}
                                            <span
                                              className={header === "Icon" ? "sr-only" : undefined}
                                            >
                                              example.tsx
                                            </span>
                                          </CodeBlockTitle>
                                          {actions}
                                        </CodeBlockHeader>
                                      )}
                                      <CodeBlockContent wrap={wrap} lineNumbers={numbered}>
                                        {lines === "Plain"
                                          ? value
                                          : exampleLines.map(([style, text]) => (
                                              <CodeBlockLine key={style} variant={style}>
                                                {text}
                                              </CodeBlockLine>
                                            ))}
                                      </CodeBlockContent>
                                      {footer === "Language" && (
                                        <CodeBlockFooter>TypeScript</CodeBlockFooter>
                                      )}
                                    </CodeBlock>
                                  </PreviewCell>
                                )
                              }),
                            ),
                          ),
                        )}
                      </PreviewGrid>
                    )
                  }}
                </ActionOptions>
              )}
            </PreviewOptions>
          )}
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}

function MarkerMatrix() {
  return (
    <PreviewGrid>
      {(["default", "separator", "border"] as const).flatMap((variant) =>
        contentOptions.map((content) => (
          <PreviewCell key={variant + content} label={variant + " · " + content}>
            <Marker variant={variant}>
              {content !== "Text" && (
                <MarkerIcon>
                  <CalendarDays />
                </MarkerIcon>
              )}
              <MarkerContent className={content === "Icon" ? "sr-only" : undefined}>
                Today
              </MarkerContent>
            </Marker>
          </PreviewCell>
        )),
      )}
    </PreviewGrid>
  )
}

function MessageMatrix() {
  return (
    <PreviewOptions label="Bubble" options={bubbleStyles}>
      {(variant) => (
        <PreviewOptions
          label="Metadata"
          options={["Header and footer", "Header", "Footer", "None"]}
        >
          {(meta) => (
            <PreviewOptions
              label="Content"
              options={["Bubbles", "Attachment first", "Attachment last", "Attachments"]}
            >
              {(body) => (
                <PreviewGrid min="19rem">
                  {alignments.flatMap((align) =>
                    [true, false].flatMap((grouped) =>
                      [true, false].map((avatar) => {
                        const label = [
                          align,
                          grouped ? "Grouped" : "Separate",
                          avatar ? "Avatar" : "No avatar",
                        ].join(" · ")
                        return (
                          <PreviewCell key={label} label={label}>
                            <Message align={align}>
                              {avatar && (
                                <MessageAvatar>
                                  <Avatar size="sm">
                                    <AvatarFallback>
                                      {align === "start" ? "AM" : "YO"}
                                    </AvatarFallback>
                                  </Avatar>
                                </MessageAvatar>
                              )}
                              <MessageContent grouped={grouped}>
                                {(meta === "Header" || meta === "Header and footer") && (
                                  <MessageHeader>{align === "start" ? "Amy" : "You"}</MessageHeader>
                                )}
                                {["Notes", "Plan"].map((title, index) =>
                                  body === "Attachments" ||
                                  body ===
                                    (index === 0 ? "Attachment first" : "Attachment last") ? (
                                    <Attachment key={title} size="sm">
                                      <AttachmentMedia variant="document">
                                        <FileText />
                                      </AttachmentMedia>
                                      <AttachmentContent>
                                        <AttachmentTitle>{title}.pdf</AttachmentTitle>
                                      </AttachmentContent>
                                    </Attachment>
                                  ) : (
                                    <Bubble key={title} variant={variant} align={align}>
                                      <BubbleContent>
                                        {index === 0
                                          ? "Here are the notes."
                                          : "And the updated plan."}
                                      </BubbleContent>
                                    </Bubble>
                                  ),
                                )}
                                {(meta === "Footer" || meta === "Header and footer") && (
                                  <MessageFooter>
                                    10:24 <CheckCheck aria-label="Read" />
                                  </MessageFooter>
                                )}
                              </MessageContent>
                            </Message>
                          </PreviewCell>
                        )
                      }),
                    ),
                  )}
                </PreviewGrid>
              )}
            </PreviewOptions>
          )}
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}

function MessageScrollerMatrix() {
  const [count, setCount] = useState(12)
  return (
    <PreviewOptions label="Auto scroll" options={["Enabled", "Disabled"]}>
      {(auto) => (
        <PreviewOptions label="Anchor" options={["Middle", "None"]}>
          {(anchor) => (
            <ActionOptions>
              {(button, content) => (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => setCount(count + 1)}>
                      Add message
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setCount(1)}>
                      Clear history
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setCount(12)}>
                      Restore history
                    </Button>
                  </div>
                  <PreviewGrid>
                    {(["start", "end", "last-anchor"] as const).map((position) => (
                      <PreviewCell
                        label={"Initial position · " + position}
                        key={position + anchor + auto}
                      >
                        <MessageScrollerProvider
                          autoScroll={auto === "Enabled"}
                          defaultScrollPosition={position}
                        >
                          <MessageScroller className="h-56 rounded-lg border">
                            <MessageScrollerViewport
                              aria-label={position + " message history"}
                              className="p-3"
                            >
                              <MessageScrollerContent className="gap-3">
                                {Array.from({ length: count }, (_, index) => (
                                  <MessageScrollerItem
                                    key={index}
                                    messageId={String(index)}
                                    scrollAnchor={anchor === "Middle" && index === 5}
                                  >
                                    <BubbleGroup>
                                      <Bubble variant={index % 2 ? "outgoing" : "incoming"}>
                                        <BubbleContent>Message {index + 1}</BubbleContent>
                                      </Bubble>
                                    </BubbleGroup>
                                  </MessageScrollerItem>
                                ))}
                              </MessageScrollerContent>
                            </MessageScrollerViewport>
                            {alignments.map((direction) => (
                              <MessageScrollerButton
                                key={direction}
                                direction={direction}
                                {...button}
                                aria-label={"Scroll to " + direction}
                              >
                                {content !== "Text" && <ArrowDown />}
                                {content !== "Icon" && direction}
                              </MessageScrollerButton>
                            ))}
                          </MessageScroller>
                        </MessageScrollerProvider>
                      </PreviewCell>
                    ))}
                  </PreviewGrid>
                </div>
              )}
            </ActionOptions>
          )}
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}

function QuestionnaireMatrix() {
  return (
    <PreviewOptions label="Shortcuts" options={["None", "letters", "numbers"]}>
      {(shortcuts) => (
        <PreviewOptions label="State" options={["Optional", "Required", "Invalid", "Disabled"]}>
          {(state) => (
            <PreviewOptions label="Descriptions" options={["Visible", "Hidden"]}>
              {(descriptions) => (
                <ActionOptions>
                  {(button, content) => (
                    <PreviewGrid min="22rem">
                      {[false, true].flatMap((multiple) =>
                        [false, true].map((icons) => {
                          const label =
                            (multiple ? "Multiple" : "Single") +
                            " · " +
                            (icons ? "Icon + text" : "Text")
                          return (
                            <PreviewCell key={label + state + shortcuts} label={label}>
                              <QuestionnaireExample
                                shortcuts={shortcuts === "None" ? undefined : shortcuts}
                                multiple={multiple}
                                icons={icons}
                                descriptions={descriptions === "Visible"}
                                state={state}
                                button={button}
                                content={content}
                              />
                            </PreviewCell>
                          )
                        }),
                      )}
                    </PreviewGrid>
                  )}
                </ActionOptions>
              )}
            </PreviewOptions>
          )}
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}

function QuestionnaireExample({
  multiple,
  icons,
  descriptions,
  state,
  shortcuts,
  button,
  content,
}: {
  multiple: boolean
  icons: boolean
  descriptions: boolean
  state: string
  shortcuts?: "letters" | "numbers"
  button: Pick<React.ComponentProps<typeof Button>, "size" | "variant">
  content: (typeof contentOptions)[number]
}) {
  const [submitted, setSubmitted] = useState(false)
  const [invalid, setInvalid] = useState(state === "Invalid")
  const showIcon = content !== "Text"
  const showText = content !== "Icon"
  return (
    <Questionnaire
      shortcuts={shortcuts}
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
      }}
      onChange={() => {
        setInvalid(false)
        setSubmitted(false)
      }}
    >
      <QuestionnaireProgress />
      <QuestionnaireItem
        name="access"
        multiple={multiple}
        required={state === "Required"}
        disabled={state === "Disabled"}
        invalid={invalid || undefined}
      >
        <QuestionnaireTitle>Who needs access?</QuestionnaireTitle>
        <QuestionnaireDescription>
          {multiple ? "Select all that apply." : "Select one group."}
        </QuestionnaireDescription>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="team" icon={icons ? <UsersRound /> : undefined}>
            Team
            {descriptions && (
              <QuestionnaireChoiceDescription>Current members</QuestionnaireChoiceDescription>
            )}
          </QuestionnaireChoice>
          <QuestionnaireChoice value="guests" icon={icons ? <UserRound /> : undefined}>
            Guests
            {descriptions && (
              <QuestionnaireChoiceDescription>Invited reviewers</QuestionnaireChoiceDescription>
            )}
          </QuestionnaireChoice>
          <QuestionnaireChoice value="public" disabled icon={icons ? <UsersRound /> : undefined}>
            Public
          </QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError>Choose a group to continue.</QuestionnaireError>
      </QuestionnaireItem>
      <QuestionnaireItem name="name">
        <QuestionnaireTitle>What’s the project name?</QuestionnaireTitle>
        <QuestionnaireInput aria-label="Project name" placeholder="New project" />
      </QuestionnaireItem>
      <QuestionnaireActions className="flex flex-wrap">
        <QuestionnairePrevious {...button} aria-label="Back">
          {showIcon && <ArrowLeft />}
          {showText && "Back"}
        </QuestionnairePrevious>
        <QuestionnaireSkip {...button} aria-label="Skip">
          {showIcon && <ArrowRight />}
          {showText && "Skip"}
        </QuestionnaireSkip>
        <QuestionnaireNext {...button} aria-label="Next">
          {showIcon && <ArrowRight />}
          {showText && "Next"}
        </QuestionnaireNext>
        <QuestionnaireSubmit {...button} aria-label="Save">
          {showIcon && <Check />}
          {showText && "Save"}
        </QuestionnaireSubmit>
      </QuestionnaireActions>
      {submitted && <output className="text-sm">Saved locally</output>}
    </Questionnaire>
  )
}

const traceLines = [
  [undefined, "Queued", Timer],
  ["pending", "Waiting", CircleDashed],
  ["running", "Building", Loader2],
  ["success", "Completed", CircleCheck],
  ["error", "Failed", TriangleAlert],
] as const

function TraceMatrix() {
  return (
    <PreviewOptions label="Content" options={["Icon + text", "Text", "Icon"]}>
      {(content) => (
        <PreviewOptions label="Duration" options={["Visible", "Hidden"]}>
          {(duration) => (
            <PreviewGrid>
              {(["default", "steps"] as const).flatMap((variant) =>
                [
                  "Static",
                  "Initially collapsed",
                  "Initially expanded",
                  "Disabled closed",
                  "Disabled open",
                ].map((mode) => (
                  <PreviewCell key={variant + mode} label={variant + " · " + mode}>
                    <div className="px-3">
                      <Trace variant={variant}>
                        {traceLines.map(([status, title, Icon]) => {
                          const line = (
                            <TraceLine status={status}>
                              {content !== "Text" && (
                                <TraceIcon>
                                  <Icon />
                                </TraceIcon>
                              )}
                              <TraceTitle className={content === "Icon" ? "sr-only" : undefined}>
                                {title}
                              </TraceTitle>
                              {duration === "Visible" && (
                                <TraceDescription>
                                  {status === "pending" || !status ? "—" : "2.4s"}
                                </TraceDescription>
                              )}
                            </TraceLine>
                          )
                          return mode === "Static" ? (
                            <TraceRow key={title}>{line}</TraceRow>
                          ) : (
                            <TraceCollapsible
                              key={title}
                              defaultOpen={
                                mode === "Initially expanded" || mode === "Disabled open"
                              }
                              disabled={mode.startsWith("Disabled")}
                            >
                              <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
                              <TraceCollapsibleContent>
                                {title} · Build #128
                              </TraceCollapsibleContent>
                            </TraceCollapsible>
                          )
                        })}
                      </Trace>
                    </div>
                  </PreviewCell>
                )),
              )}
            </PreviewGrid>
          )}
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}
