import { useRef, useState } from "react"
import { ArrowUp, Plus } from "@amenus/ui/lib/icons"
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
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from "@amenus/ui/components/attachment"
import { Avatar, AvatarFallback } from "@amenus/ui/components/avatar"
import { Bubble, BubbleContent, BubbleGroup } from "@amenus/ui/components/bubble"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@amenus/ui/components/code-block"
import { Marker, MarkerContent } from "@amenus/ui/components/marker"
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageGroup,
  MessageHeader,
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
  TraceTitle,
} from "@amenus/ui/components/trace"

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
