import { useState } from "react"
import { CircleCheck, FileCode2, FileText, GitBranch, Terminal } from "@amenus/ui/lib/icons"
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@amenus/ui/components/attachment"
import { Avatar, AvatarFallback } from "@amenus/ui/components/avatar"
import { Bubble, BubbleContent } from "@amenus/ui/components/bubble"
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
  QuestionnaireItem,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@amenus/ui/components/questionnaire"
import {
  Trace,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@amenus/ui/components/trace"

import type { ComponentGuide } from "./types"

function QuestionnaireExample() {
  const [submitted, setSubmitted] = useState(false)
  return (
    <div className="w-full max-w-sm">
      <Questionnaire
        onSubmit={(e) => {
          e.preventDefault()
          setSubmitted(true)
        }}
      >
        <QuestionnaireItem name="starter">
          <QuestionnaireTitle>Preferred starter template</QuestionnaireTitle>
          <QuestionnaireChoices>
            <QuestionnaireChoice value="ts">Vite + TypeScript</QuestionnaireChoice>
            <QuestionnaireChoice value="next">Next.js App Router</QuestionnaireChoice>
          </QuestionnaireChoices>
        </QuestionnaireItem>
        <QuestionnaireActions>
          <QuestionnaireSubmit>{submitted ? "Saved" : "Continue"}</QuestionnaireSubmit>
        </QuestionnaireActions>
      </Questionnaire>
    </div>
  )
}

export const conversationGuides: Record<string, ComponentGuide> = {
  attachment: {
    summary:
      "File and media attachment card for chat messages and composers with document icons, metadata, and optional actions.",
    useCases: [
      {
        title: "Document attachment in a thread",
        description: "Show file type, title, and size cleanly inside a conversation message.",
        preview: () => (
          <Attachment className="w-full max-w-xs">
            <AttachmentMedia variant="icon">
              <FileText />
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>Q4-architecture-spec.pdf</AttachmentTitle>
              <AttachmentDescription>PDF · 1.8 MB</AttachmentDescription>
            </AttachmentContent>
          </Attachment>
        ),
        code: `import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@amenus/ui/components/attachment"
import { FileText } from "@amenus/ui/lib/icons"

export function SpecAttachment() {
  return (
    <Attachment>
      <AttachmentMedia variant="icon"><FileText /></AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>Q4-architecture-spec.pdf</AttachmentTitle>
        <AttachmentDescription>PDF · 1.8 MB</AttachmentDescription>
      </AttachmentContent>
    </Attachment>
  )
}`,
      },
    ],
  },
  bubble: {
    summary:
      "Incoming and outgoing chat speech bubbles with grouped corner joining and safe wrapping for long unbroken strings.",
    useCases: [
      {
        title: "Incoming and outgoing reply pair",
        description:
          "Use align and variant to distinguish assistant or teammate replies from user messages.",
        preview: () => (
          <div className="grid w-full max-w-sm gap-2">
            <Bubble align="start" variant="incoming">
              <BubbleContent>Ready to ship the updated token contract?</BubbleContent>
            </Bubble>
            <Bubble align="end" variant="outgoing">
              <BubbleContent>Yes — all profile checks and screenshots are green.</BubbleContent>
            </Bubble>
          </div>
        ),
        code: `import { Bubble, BubbleContent } from "@amenus/ui/components/bubble"

export function ReplyPair() {
  return (
    <div className="grid gap-2">
      <Bubble align="start" variant="incoming">
        <BubbleContent>Ready to ship the updated token contract?</BubbleContent>
      </Bubble>
      <Bubble align="end" variant="outgoing">
        <BubbleContent>Yes — all profile checks are green.</BubbleContent>
      </Bubble>
    </div>
  )
}`,
      },
    ],
  },
  "code-block": {
    summary:
      "Structured code viewer with header title, one-click copy button, optional line numbers, diff line variants, and wrapping.",
    useCases: [
      {
        title: "Copyable CLI installation snippet",
        description:
          "Pair CodeBlockHeader and CodeBlockCopyButton for frictionless developer docs.",
        preview: () => {
          const cmd = "pnpm dlx shadcn@latest add @amenus/status-badge"
          return (
            <CodeBlock size="sm" className="w-full max-w-md">
              <CodeBlockHeader>
                <CodeBlockTitle>
                  <FileCode2 className="text-muted-foreground" />
                  Terminal
                </CodeBlockTitle>
                <CodeBlockActions>
                  <CodeBlockCopyButton value={cmd} />
                </CodeBlockActions>
              </CodeBlockHeader>
              <CodeBlockContent>
                <CodeBlockLine>{cmd}</CodeBlockLine>
              </CodeBlockContent>
            </CodeBlock>
          )
        },
        code: `import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@amenus/ui/components/code-block"

const cmd = "pnpm dlx shadcn@latest add @amenus/status-badge"

export function InstallSnippet() {
  return (
    <CodeBlock size="sm">
      <CodeBlockHeader>
        <CodeBlockTitle>Terminal</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={cmd} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent>
        <CodeBlockLine>{cmd}</CodeBlockLine>
      </CodeBlockContent>
    </CodeBlock>
  )
}`,
      },
    ],
  },
  marker: {
    summary:
      "Timeline and conversation divider badge marking dates, unread boundaries, or system events inside a feed.",
    useCases: [
      {
        title: "Conversation date separator",
        description: "Break long chat histories into scannable day sections.",
        preview: () => (
          <div className="w-full max-w-sm">
            <Marker variant="separator">
              <MarkerContent>Today · 10:24 AM</MarkerContent>
            </Marker>
          </div>
        ),
        code: `import { Marker, MarkerContent } from "@amenus/ui/components/marker"

export function DayMarker() {
  return (
    <Marker variant="separator">
      <MarkerContent>Today · 10:24 AM</MarkerContent>
    </Marker>
  )
}`,
      },
    ],
  },
  message: {
    summary:
      "Composable conversation turn layout combining sender avatars, headers, grouped bubbles, attachments, and action footers.",
    useCases: [
      {
        title: "Teammate message with avatar and timestamp",
        description:
          "Compose MessageAvatar, MessageHeader, and BubbleContent for structured threads.",
        preview: () => (
          <Message align="start" className="w-full max-w-sm">
            <MessageAvatar>
              <Avatar size="sm">
                <AvatarFallback colorIndex={1}>MK</AvatarFallback>
              </Avatar>
            </MessageAvatar>
            <MessageContent>
              <MessageHeader>Maya · 2m ago</MessageHeader>
              <Bubble variant="incoming">
                <BubbleContent>
                  I pushed the updated profile tokens. Ready for a visual pass.
                </BubbleContent>
              </Bubble>
            </MessageContent>
          </Message>
        ),
        code: `import { Avatar, AvatarFallback } from "@amenus/ui/components/avatar"
import { Bubble, BubbleContent } from "@amenus/ui/components/bubble"
import { Message, MessageAvatar, MessageContent, MessageHeader } from "@amenus/ui/components/message"

export function ChatTurn() {
  return (
    <Message align="start">
      <MessageAvatar>
        <Avatar size="sm"><AvatarFallback colorIndex={1}>MK</AvatarFallback></Avatar>
      </MessageAvatar>
      <MessageContent>
        <MessageHeader>Maya · 2m ago</MessageHeader>
        <Bubble variant="incoming">
          <BubbleContent>I pushed the updated profile tokens.</BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  )
}`,
      },
    ],
  },
  "message-scroller": {
    summary:
      "Auto-sticking chat viewport with scroll-to-bottom floating button and hooks for tracking scroll visibility.",
    useCases: [
      {
        title: "Scrollable message feed with jump-to-latest",
        description:
          "Keep streaming conversations pinned to the bottom while allowing users to scroll up.",
        preview: () => (
          <MessageScrollerProvider>
            <MessageScroller className="h-40 w-full max-w-sm rounded-lg border">
              <MessageScrollerViewport className="p-3">
                <MessageScrollerContent className="gap-2">
                  {["Build started", "Typecheck passed", "Assets bundled", "Deployed to edge"].map(
                    (text) => (
                      <MessageScrollerItem key={text}>
                        <Bubble variant="incoming">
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
        code: `import { Bubble, BubbleContent } from "@amenus/ui/components/bubble"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@amenus/ui/components/message-scroller"

export function LiveFeed({ items }: { items: string[] }) {
  return (
    <MessageScrollerProvider>
      <MessageScroller className="h-40 rounded-lg border">
        <MessageScrollerViewport className="p-3">
          <MessageScrollerContent className="gap-2">
            {items.map((text) => (
              <MessageScrollerItem key={text}>
                <Bubble variant="incoming"><BubbleContent>{text}</BubbleContent></Bubble>
              </MessageScrollerItem>
            ))}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton />
      </MessageScroller>
    </MessageScrollerProvider>
  )
}`,
      },
    ],
  },
  questionnaire: {
    summary:
      "Interactive multi-choice prompt flow for AI clarifications and onboarding steps with mobile-friendly touch targets.",
    useCases: [
      {
        title: "Onboarding starter picker",
        description:
          "Collect structured user intent directly inside a conversation or setup wizard.",
        preview: () => <QuestionnaireExample />,
        code: `import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireItem,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@amenus/ui/components/questionnaire"

export function StarterQuestion() {
  return (
    <Questionnaire onSubmit={(e) => e.preventDefault()}>
      <QuestionnaireItem name="starter">
        <QuestionnaireTitle>Preferred starter template</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="ts">Vite + TypeScript</QuestionnaireChoice>
          <QuestionnaireChoice value="next">Next.js App Router</QuestionnaireChoice>
        </QuestionnaireChoices>
      </QuestionnaireItem>
      <QuestionnaireActions>
        <QuestionnaireSubmit>Continue</QuestionnaireSubmit>
      </QuestionnaireActions>
    </Questionnaire>
  )
}`,
      },
    ],
  },
  trace: {
    summary:
      "Compact step-by-step execution trace for AI tool calls, build pipelines, and expandable diagnostic logs.",
    useCases: [
      {
        title: "Agent tool-call execution steps",
        description:
          "Show completed, active, and pending pipeline steps with aligned duration labels.",
        preview: () => (
          <Trace variant="steps" className="w-full max-w-sm">
            <TraceLine status="success">
              <TraceIcon>
                <GitBranch />
              </TraceIcon>
              <TraceTitle>Checked out main branch</TraceTitle>
              <TraceDescription>0.4s</TraceDescription>
            </TraceLine>
            <TraceLine status="success">
              <TraceIcon>
                <Terminal />
              </TraceIcon>
              <TraceTitle>Ran architecture checks</TraceTitle>
              <TraceDescription>1.2s</TraceDescription>
            </TraceLine>
            <TraceLine status="success">
              <TraceIcon>
                <CircleCheck />
              </TraceIcon>
              <TraceTitle>Published registry bundle</TraceTitle>
              <TraceDescription>0.8s</TraceDescription>
            </TraceLine>
          </Trace>
        ),
        code: `import { Trace, TraceDescription, TraceIcon, TraceLine, TraceTitle } from "@amenus/ui/components/trace"
import { CircleCheck, GitBranch, Terminal } from "@amenus/ui/lib/icons"

export function BuildTrace() {
  return (
    <Trace variant="steps">
      <TraceLine status="success">
        <TraceIcon><GitBranch /></TraceIcon>
        <TraceTitle>Checked out main branch</TraceTitle>
        <TraceDescription>0.4s</TraceDescription>
      </TraceLine>
      <TraceLine status="success">
        <TraceIcon><Terminal /></TraceIcon>
        <TraceTitle>Ran architecture checks</TraceTitle>
        <TraceDescription>1.2s</TraceDescription>
      </TraceLine>
      <TraceLine status="success">
        <TraceIcon><CircleCheck /></TraceIcon>
        <TraceTitle>Published registry bundle</TraceTitle>
        <TraceDescription>0.8s</TraceDescription>
      </TraceLine>
    </Trace>
  )
}`,
      },
    ],
  },
}
