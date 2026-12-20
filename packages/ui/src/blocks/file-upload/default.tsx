import { CircleCheck, FileSpreadsheet, FileText, RotateCw, Upload, X } from "@amenus/ui/lib/icons"
import {
  Attachment,
  AttachmentAction,
  AttachmentGroup,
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
import { Spinner } from "@amenus/ui/components/spinner"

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
      <CardContent>
        <AttachmentGroup aria-label="Files">
          <Attachment>
            <FileText />
            <AttachmentTitle>interview-notes.pdf</AttachmentTitle>
            <AttachmentAction aria-label="Remove interview-notes.pdf" title="Remove">
              <X />
            </AttachmentAction>
          </Attachment>
          <Attachment>
            <Spinner aria-label="Uploading moodboard.png" />
            <AttachmentTitle>moodboard.png</AttachmentTitle>
            <AttachmentAction aria-label="Cancel moodboard.png" title="Cancel">
              <X />
            </AttachmentAction>
          </Attachment>
          <Attachment intent="danger" title="Upload failed. Check your connection.">
            <FileSpreadsheet />
            <AttachmentTitle>survey-results.csv</AttachmentTitle>
            <AttachmentAction aria-label="Retry survey-results.csv" title="Retry">
              <RotateCw />
            </AttachmentAction>
            <AttachmentAction aria-label="Remove survey-results.csv" title="Remove">
              <X />
            </AttachmentAction>
          </Attachment>
        </AttachmentGroup>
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
