"use client"

import { useEffect, useState } from "react"
import { Copy, Heart } from "@amenus/ui/lib/icons"
import { AspectRatio } from "@amenus/ui/components/aspect-ratio"
import { SwatchButton, Button } from "@amenus/ui/components/button"
import { CardMeta, Card, CardContent, CardTitle } from "@amenus/ui/components/card"
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@amenus/ui/components/carousel"
import { toast } from "@amenus/ui/components/toast"
import { Toggle } from "@amenus/ui/components/toggle"
import { Tooltip, TooltipContent, TooltipTrigger } from "@amenus/ui/components/tooltip"

const palettes = [
  { name: "Coastal dusk", colors: ["#19334D", "#356C85", "#91C3C8", "#FFE0AF", "#FF896D"] },
  { name: "Olive grove", colors: ["#263D34", "#596C42", "#B3C57A", "#F4EDC5", "#EBA855"] },
  { name: "Alpine mist", colors: ["#292744", "#575288", "#A8A1D5", "#D9D7F4", "#A5D9E7"] },
  { name: "Blood orange", colors: ["#501D36", "#AF3646", "#FF7952", "#FFB557", "#FFF0B7"] },
  { name: "Tidal pool", colors: ["#0B3541", "#086E73", "#4CC5AE", "#AAE9C6", "#EEF6CC"] },
]

async function copyColors(colors: string[]) {
  const value = colors.join(", ")
  try {
    await navigator.clipboard.writeText(value)
    toast.add({
      type: "success",
      title: colors.length === 1 ? "Copied " + value : "Palette copied",
    })
  } catch {
    toast.add({ type: "error", title: "Copy unavailable", description: value })
  }
}

export default function PaletteBrowser() {
  const [api, setApi] = useState<CarouselApi>()
  const [index, setIndex] = useState(0)
  const [favorites, setFavorites] = useState<Record<string, boolean>>({})
  const palette = palettes[index]!

  useEffect(() => {
    if (!api) return
    const sync = () => setIndex(api.selectedScrollSnap())
    api.on("select", sync).on("reInit", sync)
    return () => {
      api.off("select", sync).off("reInit", sync)
    }
  }, [api])

  return (
    <Card>
      <CardContent>
        <Carousel
          aria-label="Color palettes"
          setApi={setApi}
          opts={{
            loop: true,
            breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
          }}
          className="grid min-w-0 gap-(--ui-space-group)"
        >
          <div className="flex items-center justify-between">
            <CardTitle aria-live="polite">{palette.name}</CardTitle>
            <Toggle
              iconOnly
              aria-label={"Favorite " + palette.name}
              pressed={favorites[palette.name] ?? false}
              onPressedChange={(pressed) => setFavorites({ ...favorites, [palette.name]: pressed })}
              variant="favorite"
            >
              <Heart />
            </Toggle>
          </div>
          <CarouselContent>
            {palettes.map(({ name, colors }, slide) => (
              <CarouselItem key={name} aria-label={name} inert={slide !== index}>
                <AspectRatio
                  ratio={1.85}
                  className="flex min-h-36 w-full touch-pan-y overflow-hidden"
                >
                  {colors.map((color) => (
                    <Tooltip key={color}>
                      <TooltipTrigger
                        render={
                          <SwatchButton
                            color={color}
                            aria-label={"Copy " + color}
                            onClick={() => copyColors([color])}
                          />
                        }
                      >
                        <Copy />
                      </TooltipTrigger>
                      <TooltipContent>Copy {color}</TooltipContent>
                    </Tooltip>
                  ))}
                </AspectRatio>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="flex items-center gap-(--ui-space-inline)">
            <Button
              variant="outline"
              size="sm"
              className="mr-auto"
              onClick={() => copyColors(palette.colors)}
            >
              <Copy />
              Copy palette
            </Button>
            <CarouselPrevious className="static" variant="ghost" aria-label="Previous palette" />
            <CardMeta>
              {index + 1} / {palettes.length}
            </CardMeta>
            <CarouselNext className="static" variant="ghost" aria-label="Next palette" />
          </div>
        </Carousel>
      </CardContent>
    </Card>
  )
}
