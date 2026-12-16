"use client"

import { useId, useState } from "react"
import {
  AlignLeft,
  AlignRight,
  Bold,
  ChevronDown,
  MoreHorizontal as Ellipsis,
  Italic,
  Minus,
  NotebookPen,
  Plus,
  Underline,
} from "@amenus/ui/lib/icons"
import { Card, CardContent, CardStatus } from "@amenus/ui/components/card"
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "@amenus/ui/components/menubar"
import { Badge } from "@amenus/ui/components/badge"
import { ToggleGroup, ToggleGroupItem } from "@amenus/ui/components/toggle-group"
import { Toggle } from "@amenus/ui/components/toggle"
import { ButtonGroup } from "@amenus/ui/components/button-group"
import { Button } from "@amenus/ui/components/button"
import { DirectionProvider } from "@amenus/ui/components/direction"
import { Textarea } from "@amenus/ui/components/textarea"
import { Label } from "@amenus/ui/components/label"
import { Separator } from "@amenus/ui/components/separator"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@amenus/ui/components/popover"
import { Slider } from "@amenus/ui/components/slider"

const defaultFontSize = 14
const sample = "Take the ferry before sunrise. Bring the 35mm lens and a spare roll of film."
const styles = [
  { value: "bold", label: "Bold", key: "B", Icon: Bold },
  { value: "italic", label: "Italic", key: "I", Icon: Italic },
  { value: "underline", label: "Underline", key: "U", Icon: Underline },
]

export default function NoteEditor() {
  const noteId = useId()
  const sizeLabelId = useId()
  const [note, setNote] = useState(sample)
  const [size, setSize] = useState(defaultFontSize)
  const [format, setFormat] = useState<string[]>([])
  const [rtl, setRtl] = useState(false)
  const direction = rtl ? "rtl" : "ltr"
  const words = note.match(/\S+/g)?.length ?? 0

  return (
    <Card size="sm">
      <CardContent className="grid grid-cols-1 gap-(--ui-space-inline)">
        <div className="flex items-center justify-between gap-(--ui-space-inline)">
          <Label htmlFor={noteId} variant="heading">
            <NotebookPen aria-hidden="true" />
            Field notes
          </Label>
          <Badge variant="secondary">
            {words} {words === 1 ? "word" : "words"}
          </Badge>
        </div>
        <div className="grid grid-cols-1 gap-(--ui-space-tight)">
          <div className="flex flex-wrap items-center gap-(--ui-space-detail)">
            <ToggleGroup
              multiple
              value={format}
              onValueChange={setFormat}
              spacing={1}
              size="sm"
              iconOnly
              aria-label="Text style"
            >
              {styles.map(({ value, label, key, Icon }) => (
                <ToggleGroupItem
                  key={value}
                  value={value}
                  aria-label={label}
                  title={label}
                  aria-keyshortcuts={`Control+${key} Meta+${key}`}
                >
                  <Icon aria-hidden="true" />
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <Separator orientation="vertical" />
            <Toggle
              size="sm"
              iconOnly
              aria-label="Right to left"
              title="Right to left"
              pressed={rtl}
              onPressedChange={setRtl}
            >
              {rtl ? <AlignRight aria-hidden="true" /> : <AlignLeft aria-hidden="true" />}
            </Toggle>
            <div className="ms-auto flex items-center gap-(--ui-space-detail)">
              <Popover>
                <PopoverTrigger
                  aria-label={`Font size, ${size} pixels`}
                  render={<Button variant="ghost" size="sm" />}
                >
                  {size}px <ChevronDown data-icon="inline-end" />
                </PopoverTrigger>
                <PopoverContent align="end" className="w-60">
                  <div className="flex items-center justify-between">
                    <PopoverTitle id={sizeLabelId}>Font size</PopoverTitle>
                    <CardStatus aria-labelledby={sizeLabelId}>{size}px</CardStatus>
                  </div>
                  <div className="flex items-center gap-(--ui-space-group)">
                    <Slider
                      aria-labelledby={sizeLabelId}
                      className="min-w-0 flex-1"
                      min={12}
                      max={28}
                      value={[size]}
                      onValueChange={(value) => setSize(Array.isArray(value) ? value[0] : value)}
                    />

                    <ButtonGroup aria-label="Adjust font size">
                      <Button
                        size="sm"
                        variant="outline"
                        iconOnly
                        disabled={size <= 12}
                        onClick={() => setSize(size - 1)}
                        aria-label="Smaller text"
                      >
                        <Minus aria-hidden="true" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        iconOnly
                        disabled={size >= 28}
                        onClick={() => setSize(size + 1)}
                        aria-label="Larger text"
                      >
                        <Plus aria-hidden="true" />
                      </Button>
                    </ButtonGroup>
                  </div>
                </PopoverContent>
              </Popover>
              <Menubar aria-label="Note actions">
                <MenubarMenu>
                  <MenubarTrigger size="sm" iconOnly aria-label="Edit" title="Edit">
                    <Ellipsis aria-hidden="true" />
                  </MenubarTrigger>
                  <MenubarContent align="end">
                    <MenubarItem
                      onClick={() => {
                        setSize(defaultFontSize)
                        setFormat([])
                        setRtl(false)
                      }}
                    >
                      Reset formatting
                    </MenubarItem>
                    <MenubarItem onClick={() => setNote(sample)}>Restore original</MenubarItem>
                    <MenubarItem disabled={!note} onClick={() => setNote("")}>
                      Clear text
                    </MenubarItem>
                  </MenubarContent>
                </MenubarMenu>
              </Menubar>
            </div>
          </div>
          <DirectionProvider direction={direction}>
            <Textarea
              id={noteId}
              dir={direction}
              placeholder="Start writing…"
              variant="editor"
              style={{
                fontSize: size,
                fontWeight: format.includes("bold") ? 700 : 400,
                fontStyle: format.includes("italic") ? "italic" : "normal",
                textDecoration: format.includes("underline") ? "underline" : "none",
              }}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              onKeyDown={(event) => {
                if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return
                const style = styles.find(({ key }) => key === event.key.toUpperCase())
                if (!style) return
                event.preventDefault()
                if (!event.repeat) {
                  setFormat((current) =>
                    current.includes(style.value)
                      ? current.filter((value) => value !== style.value)
                      : [...current, style.value],
                  )
                }
              }}
            />
          </DirectionProvider>
        </div>
      </CardContent>
    </Card>
  )
}
