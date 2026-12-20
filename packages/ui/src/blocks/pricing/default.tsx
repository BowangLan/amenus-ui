import { Check } from "@amenus/ui/lib/icons"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardMetric,
  CardMetrics,
  CardTitle,
} from "@amenus/ui/components/card"
import { ToggleGroup, ToggleGroupItem } from "@amenus/ui/components/toggle-group"

const plans = [
  {
    id: "starter",
    name: "Starter",
    description: "For individuals trying things out.",
    price: "$0",
    yearly: "Free forever",
    features: ["3 projects", "1 GB storage", "Community support"],
    action: "Get started",
  },
  {
    id: "team",
    name: "Team",
    description: "For small teams shipping together.",
    price: "$12",
    yearly: "$115 a year",
    features: ["Unlimited projects", "100 GB storage", "Shared libraries", "Email support"],
    action: "Start free trial",
    popular: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "For organizations with security reviews.",
    price: "$32",
    yearly: "$307 a year",
    features: ["Everything in Team", "SAML single sign-on", "Audit log", "Dedicated support"],
    action: "Contact sales",
  },
]

export default function Pricing() {
  return (
    <div className="@container grid w-full gap-(--ui-space-section)">
      <ToggleGroup
        variant="outline"
        defaultValue={["yearly"]}
        aria-label="Billing period"
        className="justify-self-center"
      >
        <ToggleGroupItem value="monthly">Monthly</ToggleGroupItem>
        <ToggleGroupItem value="yearly">Yearly · save 20%</ToggleGroupItem>
      </ToggleGroup>
      <div className="grid gap-(--ui-space-group) @3xl:grid-cols-3">
        {plans.map((plan) => (
          <Card key={plan.id}>
            <CardHeader>
              <CardTitle>{plan.name}</CardTitle>
              <CardDescription>{plan.description}</CardDescription>
              {plan.popular && (
                <CardAction>
                  <Badge>Popular</Badge>
                </CardAction>
              )}
            </CardHeader>
            <CardContent className="grid gap-(--ui-space-section)">
              <CardMetrics>
                <CardMetric label="Per seat, monthly">{plan.price}</CardMetric>
                <CardMetric label="Billed yearly">{plan.yearly}</CardMetric>
              </CardMetrics>
              <ul className="grid gap-(--ui-space-detail)">
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <CardDescription className="flex items-center gap-(--ui-space-inline)">
                      <Check />
                      {feature}
                    </CardDescription>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter plain className="mt-auto">
              <Button className="w-full" variant={plan.popular ? "default" : "outline"}>
                {plan.action}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  )
}
