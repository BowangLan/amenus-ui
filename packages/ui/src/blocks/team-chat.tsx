"use client"

import { useRef, useState } from "react"
import { ArrowUp, Check, CheckCheck, FileText } from "@amenus/ui/lib/icons"
import { Avatar, AvatarBadge, AvatarFallback } from "@amenus/ui/components/avatar"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@amenus/ui/components/card"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
  useMessageScroller,
} from "@amenus/ui/components/message-scroller"
import { Marker, MarkerContent } from "@amenus/ui/components/marker"
import { MessageFooter, Message, MessageContent } from "@amenus/ui/components/message"
import { Bubble, BubbleContent } from "@amenus/ui/components/bubble"
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@amenus/ui/components/attachment"
import { InputGroup, InputGroupButton, InputGroupInput } from "@amenus/ui/components/input-group"

const initialReplies = [
  { id: 1, text: "Much clearer!" },
  { id: 2, text: "Love the icons." },
]

export default function TeamChat() {
  const [replies, setReplies] = useState(initialReplies)
  const seen = replies.length === initialReplies.length

  return (
    <Card>
      <CardHeader className="grid-cols-[auto_1fr] items-center gap-x-(--ui-space-row)">
        <Avatar size="lg" className="row-span-2" aria-hidden="true">
          <AvatarFallback colorIndex={0}>MC</AvatarFallback>
          <AvatarBadge online />
        </Avatar>
        <CardTitle>
          Maya Chen<span className="sr-only">, online</span>
        </CardTitle>
        <CardDescription size="sm">Design feedback</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-(--ui-space-group)">
        <MessageScrollerProvider autoScroll>
          <MessageScroller className="h-auto">
            <MessageScrollerViewport className="h-auto max-h-64" aria-label="Messages with Maya">
              <MessageScrollerContent className="gap-(--ui-space-group)">
                <MessageScrollerItem>
                  <Marker variant="separator">
                    <MarkerContent>Today, 10:42 AM</MarkerContent>
                  </Marker>
                </MessageScrollerItem>
                <MessageScrollerItem>
                  <Message>
                    <MessageContent grouped>
                      <span className="sr-only">Maya, </span>
                      <Bubble variant="incoming">
                        <BubbleContent>How’s the menu?</BubbleContent>
                      </Bubble>
                      <Attachment size="sm" className="w-44">
                        <AttachmentMedia variant="document">
                          <FileText />
                        </AttachmentMedia>
                        <AttachmentContent>
                          <AttachmentTitle>menu-v3.pdf</AttachmentTitle>
                          <AttachmentDescription>PDF · 2.4 MB</AttachmentDescription>
                        </AttachmentContent>
                      </Attachment>
                    </MessageContent>
                  </Message>
                </MessageScrollerItem>
                <MessageScrollerItem>
                  <Message align="end">
                    <MessageContent grouped>
                      {replies.map(({ id, text }) => (
                        <Bubble key={id} variant="outgoing">
                          <BubbleContent dir="auto">
                            <span dir="ltr" className="sr-only">
                              You,{" "}
                            </span>
                            {text}
                          </BubbleContent>
                        </Bubble>
                      ))}
                      <MessageFooter>
                        {seen ? <CheckCheck /> : <Check />}
                        {seen ? "Seen" : "Sent"}
                      </MessageFooter>
                    </MessageContent>
                  </Message>
                </MessageScrollerItem>
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
          <ReplyComposer
            onSend={(text) =>
              setReplies((current) => [...current, { id: current.length + 1, text }])
            }
          />
        </MessageScrollerProvider>
      </CardContent>
    </Card>
  )
}

function ReplyComposer({ onSend }: { onSend: (text: string) => void }) {
  const [draft, setDraft] = useState("")
  const input = useRef<HTMLInputElement>(null)
  const { scrollToEnd } = useMessageScroller()
  const text = draft.trim()

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (!text) return
        onSend(text)
        setDraft("")
        input.current?.focus({ preventScroll: true })
        requestAnimationFrame(() => scrollToEnd())
      }}
    >
      <InputGroup variant="composer">
        <InputGroupInput
          ref={input}
          placeholder="Reply to Maya…"
          aria-label="Reply to Maya"
          enterKeyHint="send"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <InputGroupButton
          size="icon-sm"
          type="submit"
          variant="solid"
          aria-label="Send reply"
          disabled={!text}
        >
          <ArrowUp />
        </InputGroupButton>
      </InputGroup>
    </form>
  )
}
