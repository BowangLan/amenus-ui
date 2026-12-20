import {
  CircleCheck,
  FileImage,
  FileSpreadsheet,
  FileText,
  RotateCw,
  Upload,
  X,
} from "@amenus/ui/lib/icons"
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@amenus/ui/components/attachment"
import { Button } from "@amenus/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardStatus,
  CardTitle,
} from "@amenus/ui/components/card"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@amenus/ui/components/empty"
import { Progress, ProgressLabel, ProgressValue } from "@amenus/ui/components/progress"

export default function FileUpload() {
  return (
    <Card className="mx-auto w-full max-w-lg">
      <CardHeader>
        <CardTitle>Upload files</CardTitle>
        <CardDescription>Add research notes to the Brand refresh project.</CardDescription>
      </CardHeader>
      <CardContent>
        <Card size="sm">
          <Empty compact>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Upload />
              </EmptyMedia>
              <EmptyTitle>Drop files here</EmptyTitle>
              <EmptyDescription>PDF, PNG or CSV, up to 25 MB each.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" size="sm">
                Choose files
              </Button>
            </EmptyContent>
          </Empty>
        </Card>
      </CardContent>
      <CardContent className="grid gap-(--ui-space-inline)">
        <Attachment>
          <AttachmentMedia variant="document">
            <FileText />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>interview-notes.pdf</AttachmentTitle>
            <AttachmentDescription>4.2 MB · Uploaded</AttachmentDescription>
          </AttachmentContent>
          <AttachmentActions>
            <AttachmentAction aria-label="Remove interview-notes.pdf" title="Remove">
              <X />
            </AttachmentAction>
          </AttachmentActions>
        </Attachment>
        <Attachment>
          <AttachmentMedia variant="document">
            <FileImage />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>moodboard.png</AttachmentTitle>
            <Progress value={64} aria-label="Uploading moodboard.png">
              <ProgressLabel>8.1 of 12.6 MB</ProgressLabel>
              <ProgressValue />
            </Progress>
          </AttachmentContent>
          <AttachmentActions>
            <AttachmentAction aria-label="Cancel moodboard.png" title="Cancel">
              <X />
            </AttachmentAction>
          </AttachmentActions>
        </Attachment>
        <Attachment>
          <AttachmentMedia variant="document">
            <FileSpreadsheet />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>survey-results.csv</AttachmentTitle>
            <AttachmentDescription>Upload failed. Check your connection.</AttachmentDescription>
          </AttachmentContent>
          <AttachmentActions>
            <AttachmentAction aria-label="Retry survey-results.csv" title="Retry">
              <RotateCw />
            </AttachmentAction>
            <AttachmentAction aria-label="Remove survey-results.csv" title="Remove">
              <X />
            </AttachmentAction>
          </AttachmentActions>
        </Attachment>
      </CardContent>
      <CardFooter>
        <CardStatus>
          <CircleCheck />1 of 3 uploaded
        </CardStatus>
        <div aria-hidden className="flex-1" />
        <Button variant="outline">Cancel</Button>
        <Button>Done</Button>
      </CardFooter>
    </Card>
  )
}
