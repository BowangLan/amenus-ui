"use client"

import { useState } from "react"
import { Check } from "@amenus/ui/lib/icons"
import { Card, CardContent, CardTitle } from "@amenus/ui/components/card"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@amenus/ui/components/navigation-menu"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@amenus/ui/components/accordion"

const questions = [
  {
    topic: "Team access",
    title: "How do I invite someone?",
    answer:
      "In Team access, select Add member. Find your teammate in the directory, then choose Add to project.",
  },
  {
    topic: "Team access",
    title: "How do I change a role?",
    answer:
      "Open the role menu next to a teammate’s name and choose Viewer, Editor or Admin. New members start as viewers.",
  },
  {
    topic: "Billing",
    title: "Which invoices are unpaid?",
    answer:
      "In Invoice history, look for Due in the Status column. The Total column shows how much you owe for that invoice.",
  },
  {
    topic: "Billing",
    title: "Where are older invoices?",
    answer:
      "Use the page numbers below Invoice history to see earlier months. The newest invoice appears first on page 1.",
  },
]

const allTopics = "All topics"
const topics = [allTopics, ...new Set(questions.map(({ topic }) => topic))]

export default function HelpCenter() {
  const [selected, setSelected] = useState(allTopics)
  const visible = questions.filter(({ topic }) => selected === allTopics || topic === selected)

  return (
    <Card>
      <CardContent>
        <div className="flex items-center justify-between gap-(--ui-space-inline)">
          <CardTitle>Help center</CardTitle>
          <NavigationMenu align="end" aria-label="Help topics">
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuTrigger>{selected}</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="grid w-40">
                    {topics.map((topic) => (
                      <NavigationMenuLink
                        key={topic}
                        render={<button type="button" aria-label={topic} />}
                        active={selected === topic}
                        aria-current={selected === topic}
                        closeOnClick
                        onClick={() => setSelected(topic)}
                      >
                        {topic}
                        {selected === topic && <Check aria-hidden="true" className="ms-auto" />}
                      </NavigationMenuLink>
                    ))}
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </div>
        <Accordion
          compact
          key={selected}
          multiple
          defaultValue={[visible[0]!.title]}
          className="mt-2"
        >
          {visible.map(({ title, answer }) => (
            <AccordionItem key={title} value={title}>
              <AccordionTrigger>{title}</AccordionTrigger>
              <AccordionContent>{answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  )
}
