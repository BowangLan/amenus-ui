import { ArrowUp, CheckCheck, FileText, Paperclip, Phone, Video } from "@amenus/ui/lib/icons"
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@amenus/ui/components/attachment"
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@amenus/ui/components/avatar"
import { Bubble, BubbleContent } from "@amenus/ui/components/bubble"
import { Button } from "@amenus/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@amenus/ui/components/card"
import { InputGroup, InputGroupButton, InputGroupInput } from "@amenus/ui/components/input-group"
import { Marker, MarkerContent } from "@amenus/ui/components/marker"
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
} from "@amenus/ui/components/message"

export default function Chat() {
  return (
    <Card className="mx-auto w-full max-w-xl">
      <CardHeader>
        <CardTitle>Launch planning</CardTitle>
        <CardDescription>4 members · 2 online</CardDescription>
        <CardAction className="flex items-center gap-(--ui-space-inline)">
          <AvatarGroup>
            <Avatar size="sm">
              <AvatarImage src="https://avatar.vercel.sh/amy" alt="" />
              <AvatarFallback>AC</AvatarFallback>
            </Avatar>
            <Avatar size="sm">
              <AvatarImage src="https://avatar.vercel.sh/leo" alt="" />
              <AvatarFallback>LP</AvatarFallback>
            </Avatar>
            <AvatarGroupCount>+2</AvatarGroupCount>
          </AvatarGroup>
          <Button variant="ghost" iconOnly aria-label="Start a call" title="Call">
            <Phone />
          </Button>
          <Button variant="ghost" iconOnly aria-label="Start a video call" title="Video">
            <Video />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <MessageGroup className="gap-(--ui-space-section)">
          <Marker variant="separator">
            <MarkerContent>Today</MarkerContent>
          </Marker>
          <Message>
            <MessageAvatar>
              <Avatar size="sm">
                <AvatarImage src="https://avatar.vercel.sh/amy" alt="" />
                <AvatarFallback>AC</AvatarFallback>
              </Avatar>
            </MessageAvatar>
            <MessageContent grouped>
              <MessageHeader>Amy Chen</MessageHeader>
              <Bubble variant="incoming">
                <BubbleContent>Morning! The launch brief is ready for review.</BubbleContent>
              </Bubble>
              <Attachment size="sm">
                <AttachmentMedia variant="document">
                  <FileText />
                </AttachmentMedia>
                <AttachmentContent>
                  <AttachmentTitle>launch-brief.pdf</AttachmentTitle>
                  <AttachmentDescription>2.4 MB</AttachmentDescription>
                </AttachmentContent>
              </Attachment>
              <MessageFooter>9:41</MessageFooter>
            </MessageContent>
          </Message>
          <Message align="end">
            <MessageContent grouped>
              <Bubble variant="outgoing">
                <BubbleContent>Thanks, reading it now.</BubbleContent>
              </Bubble>
              <Bubble variant="outgoing">
                <BubbleContent>Can we move the press embargo to Thursday morning?</BubbleContent>
              </Bubble>
              <MessageFooter>
                9:44 <CheckCheck aria-label="Read" />
              </MessageFooter>
            </MessageContent>
          </Message>
          <Message>
            <MessageAvatar>
              <Avatar size="sm">
                <AvatarImage src="https://avatar.vercel.sh/leo" alt="" />
                <AvatarFallback>LP</AvatarFallback>
              </Avatar>
            </MessageAvatar>
            <MessageContent>
              <MessageHeader>Leo Park</MessageHeader>
              <Bubble variant="incoming">
                <BubbleContent>
                  Thursday works for us. I'll update the schedule and let the partners know.
                </BubbleContent>
              </Bubble>
              <MessageFooter>9:46</MessageFooter>
            </MessageContent>
          </Message>
        </MessageGroup>
      </CardContent>
      <CardFooter plain>
        <form className="w-full" onSubmit={(event) => event.preventDefault()}>
          <InputGroup variant="composer">
            <InputGroupButton
              type="button"
              size="default"
              iconOnly
              aria-label="Attach a file"
              title="Attach"
            >
              <Paperclip />
            </InputGroupButton>
            <InputGroupInput aria-label="Message" placeholder="Message Launch planning" />
            <InputGroupButton
              type="submit"
              size="default"
              variant="solid"
              iconOnly
              aria-label="Send message"
            >
              <ArrowUp />
            </InputGroupButton>
          </InputGroup>
        </form>
      </CardFooter>
    </Card>
  )
}
