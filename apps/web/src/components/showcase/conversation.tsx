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

const SAMPLE_SNIPPET = `import { Button } from "@amenus/ui/components/button"

export function Example() {
  return <Button>Hello Amenus</Button>
}`

export const conversationItems: ShowcaseItem[] = [
  {
    id: "attachment",
    title: "Attachment",
    category: "conversation",
    render: () => (
      <AttachmentGroup>
        <Attachment>
          <AttachmentMedia>PDF</AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>design-tokens.pdf</AttachmentTitle>
            <AttachmentDescription>240 KB</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      </AttachmentGroup>
    ),
  },
  {
    id: "bubble",
    title: "Bubble",
    category: "conversation",
    render: () => (
      <BubbleGroup>
        <Bubble variant="muted">
          <BubbleContent>Can you clone all shadcn components?</BubbleContent>
        </Bubble>
        <Bubble variant="default" align="end">
          <BubbleContent>Done — 63 components added to packages/ui.</BubbleContent>
        </Bubble>
      </BubbleGroup>
    ),
  },
  {
    id: "code-block",
    title: "Code Block",
    category: "conversation",
    wide: true,
    render: () => (
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>example.tsx</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={SAMPLE_SNIPPET} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent lineNumbers>{SAMPLE_SNIPPET}</CodeBlockContent>
      </CodeBlock>
    ),
  },
  {
    id: "marker",
    title: "Marker",
    category: "conversation",
    render: () => (
      <div className="space-y-3">
        <Marker variant="separator">
          <MarkerContent>Today</MarkerContent>
        </Marker>
        <Marker variant="border">
          <MarkerContent>Registry synced</MarkerContent>
        </Marker>
      </div>
    ),
  },
  {
    id: "message",
    title: "Message",
    category: "conversation",
    render: () => (
      <MessageGroup>
        <Message>
          <MessageAvatar>
            <Avatar className="size-8">
              <AvatarFallback>AI</AvatarFallback>
            </Avatar>
          </MessageAvatar>
          <MessageContent>
            <MessageHeader>Assistant</MessageHeader>
            <Bubble variant="muted">
              <BubbleContent>All base-nova components are live in the preview.</BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>
      </MessageGroup>
    ),
  },
  {
    id: "message-scroller",
    title: "Message Scroller",
    category: "conversation",
    render: () => (
      <MessageScrollerProvider>
        <MessageScroller className="h-36 rounded-lg border">
          <MessageScrollerViewport className="p-3">
            <MessageScrollerContent className="gap-2">
              {["Bootstrapping workspace", "Importing base-nova", "Building docs preview"].map(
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
          <QuestionnaireDescription>Used by packages/ui/components.json.</QuestionnaireDescription>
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
    render: () => (
      <Trace>
        <TraceCollapsible defaultOpen>
          <TraceCollapsibleTrigger>
            <TraceLine>
              <TraceTitle>Installed 63 shadcn components</TraceTitle>
              <TraceDescription>1.2s</TraceDescription>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            <div className="text-muted-foreground text-xs">
              Verified formatting, typecheck, and Vite production build.
            </div>
          </TraceCollapsibleContent>
        </TraceCollapsible>
      </Trace>
    ),
  },
]
