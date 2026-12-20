import { MonitorSmartphone, Moon, Sun } from "@amenus/ui/lib/icons"
import { Button } from "@amenus/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardMeta,
  CardTitle,
} from "@amenus/ui/components/card"
import { Checkbox } from "@amenus/ui/components/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@amenus/ui/components/field"
import { Input } from "@amenus/ui/components/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@amenus/ui/components/input-group"
import { NativeSelect, NativeSelectOption } from "@amenus/ui/components/native-select"
import { RadioGroup, RadioGroupItem } from "@amenus/ui/components/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@amenus/ui/components/select"
import { Slider } from "@amenus/ui/components/slider"
import { Switch } from "@amenus/ui/components/switch"
import { Textarea } from "@amenus/ui/components/textarea"
import { ToggleGroup, ToggleGroupItem } from "@amenus/ui/components/toggle-group"

const timeZones = [
  "Pacific Time (UTC−8)",
  "Eastern Time (UTC−5)",
  "London (UTC+0)",
  "Tokyo (UTC+9)",
]

const visibility = [
  { value: "private", label: "Only me" },
  { value: "members", label: "Workspace members" },
  { value: "public", label: "Anyone with the link" },
]

const notifications = [
  { id: "mentions", label: "Mentions and replies", checked: true },
  { id: "comments", label: "Comments on my pages", checked: true },
  { id: "digest", label: "Weekly digest", checked: false },
]

export default function SettingsCard() {
  return (
    <Card className="mx-auto w-full max-w-xl">
      <CardHeader>
        <CardTitle>Workspace settings</CardTitle>
        <CardDescription>Update how your workspace looks and who can find it.</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          id="workspace-settings"
          className="@container"
          onSubmit={(event) => event.preventDefault()}
        >
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="workspace-name">Workspace name</FieldLabel>
              <Input id="workspace-name" defaultValue="Northwind Labs" />
            </Field>
            <Field>
              <FieldLabel htmlFor="workspace-url">Workspace URL</FieldLabel>
              <InputGroup>
                <InputGroupAddon>
                  <InputGroupText>amenus.app/</InputGroupText>
                </InputGroupAddon>
                <InputGroupInput
                  id="workspace-url"
                  defaultValue="northwind"
                  aria-describedby="workspace-url-hint"
                />
              </InputGroup>
              <FieldDescription id="workspace-url-hint">
                Changing the URL breaks existing links.
              </FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="workspace-description">Description</FieldLabel>
              <Textarea
                id="workspace-description"
                defaultValue="Product, design and research for the Northwind apps."
              />
            </Field>
            <div className="grid gap-(--ui-space-group) @md:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="workspace-time-zone">Time zone</FieldLabel>
                <Select defaultValue={timeZones[0]}>
                  <SelectTrigger id="workspace-time-zone">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {timeZones.map((zone) => (
                      <SelectItem key={zone} value={zone}>
                        {zone}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="workspace-language">Language</FieldLabel>
                <NativeSelect id="workspace-language" defaultValue="en">
                  <NativeSelectOption value="en">English</NativeSelectOption>
                  <NativeSelectOption value="de">Deutsch</NativeSelectOption>
                  <NativeSelectOption value="ja">日本語</NativeSelectOption>
                  <NativeSelectOption value="pt">Português</NativeSelectOption>
                </NativeSelect>
              </Field>
            </div>
            <FieldSeparator />
            <FieldSet>
              <FieldLegend variant="label">Default page visibility</FieldLegend>
              <RadioGroup defaultValue="members">
                {visibility.map(({ value, label }) => (
                  <Field key={value} orientation="horizontal">
                    <RadioGroupItem id={"visibility-" + value} value={value} />
                    <FieldLabel htmlFor={"visibility-" + value}>{label}</FieldLabel>
                  </Field>
                ))}
              </RadioGroup>
            </FieldSet>
            <FieldSet>
              <FieldLegend variant="label">Email me about</FieldLegend>
              <FieldGroup data-slot="checkbox-group">
                {notifications.map(({ id, label, checked }) => (
                  <Field key={id} orientation="horizontal">
                    <Checkbox id={"notify-" + id} defaultChecked={checked} />
                    <FieldLabel htmlFor={"notify-" + id}>{label}</FieldLabel>
                  </Field>
                ))}
              </FieldGroup>
            </FieldSet>
            <FieldSeparator />
            <Field orientation="horizontal">
              <FieldContent>
                <FieldLabel htmlFor="workspace-two-factor">Require two-factor sign-in</FieldLabel>
                <FieldDescription>Members without it are asked to set it up.</FieldDescription>
              </FieldContent>
              <Switch id="workspace-two-factor" defaultChecked />
            </Field>
            <Field>
              <FieldLabel id="workspace-timeout-label">Session timeout</FieldLabel>
              <Slider
                defaultValue={30}
                min={5}
                max={120}
                step={5}
                aria-labelledby="workspace-timeout-label"
              />
              <FieldDescription>Sign members out after a period without activity.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel id="workspace-theme-label">Theme</FieldLabel>
              <ToggleGroup
                variant="outline"
                defaultValue={["system"]}
                aria-labelledby="workspace-theme-label"
              >
                <ToggleGroupItem value="light">
                  <Sun />
                  Light
                </ToggleGroupItem>
                <ToggleGroupItem value="dark">
                  <Moon />
                  Dark
                </ToggleGroupItem>
                <ToggleGroupItem value="system">
                  <MonitorSmartphone />
                  System
                </ToggleGroupItem>
              </ToggleGroup>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <CardMeta>Saved 2 minutes ago</CardMeta>
        <div aria-hidden className="flex-1" />
        <Button variant="outline" type="reset" form="workspace-settings">
          Reset
        </Button>
        <Button type="submit" form="workspace-settings">
          Save changes
        </Button>
      </CardFooter>
    </Card>
  )
}
