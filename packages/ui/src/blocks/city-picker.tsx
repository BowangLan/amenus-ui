"use client"

import {
  Timeline,
  TimelineItem,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@amenus/ui/components/item"

import { useState } from "react"
import { ArrowRight, MapPin } from "@amenus/ui/lib/icons"
import {
  CardMeta,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@amenus/ui/components/card"
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@amenus/ui/components/command"
import { KbdHint, Kbd } from "@amenus/ui/components/kbd"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@amenus/ui/components/drawer"
import { Button } from "@amenus/ui/components/button"

const cities = [
  {
    name: "Lisbon",
    country: "Portugal",
    flag: "🇵🇹",
    stops: [
      "Walk the riverfront at Praça do Comércio",
      "Climb the lanes of Alfama",
      "Watch sunset from Portas do Sol",
    ],
  },
  {
    name: "Kyoto",
    country: "Japan",
    flag: "🇯🇵",
    stops: [
      "Sample pickles at Nishiki Market",
      "Cross the Kamo River into Gion",
      "Follow the lanterns along Pontocho Alley",
    ],
  },
  {
    name: "Amsterdam",
    country: "Netherlands",
    flag: "🇳🇱",
    stops: [
      "See the Dutch masters at the Rijksmuseum",
      "Picnic in Vondelpark",
      "Walk the canals of the Jordaan",
    ],
  },
  {
    name: "Mexico City",
    country: "Mexico",
    flag: "🇲🇽",
    stops: [
      "Explore Chapultepec Park",
      "Visit the National Museum of Anthropology",
      "Stop for tacos in Condesa",
    ],
  },
  {
    name: "New York",
    country: "United States",
    flag: "🇺🇸",
    stops: [
      "Walk the High Line south",
      "Have lunch at Chelsea Market",
      "Catch the sunset at Little Island",
    ],
  },
  {
    name: "Paris",
    country: "France",
    flag: "🇫🇷",
    stops: [
      "Tour the Louvre",
      "Take a break in the Tuileries Garden",
      "Follow the Seine to Pont Alexandre III",
    ],
  },
  {
    name: "San Francisco",
    country: "United States",
    flag: "🇺🇸",
    stops: [
      "Grab coffee at the Ferry Building",
      "Browse the bookshops of North Beach",
      "Climb to Coit Tower for bay views",
    ],
  },
  {
    name: "Sydney",
    country: "Australia",
    flag: "🇦🇺",
    stops: [
      "Walk from Circular Quay to the Opera House",
      "Picnic in the Royal Botanic Garden",
      "Ride the ferry to Manly",
    ],
  },
] as const

const times = ["Morning", "Afternoon", "Evening"]

export default function CityPicker() {
  const [city, setCity] = useState<(typeof cities)[number]>(cities[0])
  const [query, setQuery] = useState("")

  return (
    <Card>
      <CardHeader>
        <CardTitle>Where to next?</CardTitle>
        <CardDescription>Pick a city for a one-day itinerary.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-(--ui-space-group)">
        <Command label="City search" loop inline>
          <CommandInput
            placeholder="Search city or country…"
            value={query}
            onValueChange={setQuery}
            onKeyDown={(event) => {
              if (event.key === "Escape" && query && !event.nativeEvent.isComposing) {
                event.stopPropagation()
                setQuery("")
              }
            }}
          />
          <CommandList label="Destinations" className="h-44">
            <CommandEmpty>
              <output>No cities found</output>
              <CardMeta>Try a country like Japan.</CardMeta>
            </CommandEmpty>
            {cities.map((destination) => (
              <CommandItem
                key={destination.name}
                value={destination.name}
                keywords={[destination.country]}
                onSelect={() => setCity(destination)}
                data-checked={destination === city}
              >
                {destination.flag && (
                  <ItemMedia aria-hidden="true" className="text-lg">
                    {destination.flag}
                  </ItemMedia>
                )}
                <ItemContent>
                  <ItemTitle>{destination.name}</ItemTitle>
                  {destination.country && (
                    <ItemDescription>{destination.country}</ItemDescription>
                  )}
                </ItemContent>
                {destination === city && <span className="sr-only">Chosen</span>}
              </CommandItem>
            ))}
          </CommandList>
        </Command>
        <KbdHint>
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd> Navigate <Kbd className="ms-2">Enter</Kbd> Select
        </KbdHint>
        <Drawer showSwipeHandle>
          <DrawerTrigger render={<Button size="lg" className="w-full" />}>
            <span aria-live="polite">Explore {city.name}</span>
            <ArrowRight aria-hidden="true" />
          </DrawerTrigger>
          <DrawerContent className="mx-auto max-w-md">
            <DrawerHeader>
              <DrawerTitle>One day in {city.name}</DrawerTitle>
              <DrawerDescription>{city.country} · Three stops</DrawerDescription>
            </DrawerHeader>
            <Timeline>
              {city.stops.map((stop, index) => (
                <TimelineItem key={stop}>
                  <MapPin aria-hidden="true" />
                  <div>
                    <CardMeta>{times[index]}</CardMeta>
                    <ItemTitle>{stop}</ItemTitle>
                  </div>
                </TimelineItem>
              ))}
            </Timeline>
            <DrawerFooter>
              <DrawerClose render={<Button variant="outline" size="lg" />}>Done</DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </CardContent>
    </Card>
  )
}
