import { Download, MoreHorizontal, Plus, Search, SlidersHorizontal } from "@amenus/ui/lib/icons"
import { Avatar, AvatarDetails, AvatarFallback } from "@amenus/ui/components/avatar"
import { Button } from "@amenus/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardMeta,
  CardTitle,
} from "@amenus/ui/components/card"
import { Checkbox } from "@amenus/ui/components/checkbox"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@amenus/ui/components/input-group"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@amenus/ui/components/pagination"
import { StatusBadge } from "@amenus/ui/components/status-badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableValue,
} from "@amenus/ui/components/table"

const tones = { Active: "success", Trial: "warning", Paused: "neutral" } as const

const customers = [
  {
    id: "mara",
    name: "Mara Okafor",
    email: "mara@northwind.io",
    plan: "Enterprise",
    status: "Active",
    seats: 48,
    revenue: "$4,800",
    selected: true,
  },
  {
    id: "leo",
    name: "Leo Park",
    email: "leo@fieldnotes.app",
    plan: "Team",
    status: "Trial",
    seats: 12,
    revenue: "$0",
  },
  {
    id: "ana",
    name: "Ana Souza",
    email: "ana@lumen.studio",
    plan: "Team",
    status: "Active",
    seats: 9,
    revenue: "$540",
    selected: true,
  },
  {
    id: "jonas",
    name: "Jonas Weber",
    email: "jonas@kettle.dev",
    plan: "Starter",
    status: "Paused",
    seats: 3,
    revenue: "$45",
  },
  {
    id: "priya",
    name: "Priya Raman",
    email: "priya@orbitlabs.co",
    plan: "Enterprise",
    status: "Active",
    seats: 120,
    revenue: "$11,200",
  },
] as const

export default function DataTable() {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Customers</CardTitle>
        <CardDescription>Accounts with an active or trial subscription.</CardDescription>
        <CardAction>
          <Button>
            <Plus />
            Add customer
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-(--ui-space-inline)">
        <InputGroup className="w-full sm:w-64">
          <InputGroupInput type="search" aria-label="Search customers" placeholder="Search" />
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
        </InputGroup>
        <Button variant="outline">
          <SlidersHorizontal />
          Filter
        </Button>
        <div aria-hidden className="flex-1" />
        <Button variant="ghost">
          <Download />
          Export
        </Button>
      </CardContent>
      <CardContent flush>
        <Table flush aria-label="Customers">
          <TableHeader>
            <TableRow>
              <TableHead>
                <Checkbox aria-label="Select all customers" indeterminate />
              </TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-end">Seats</TableHead>
              <TableHead className="text-end">Monthly revenue</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.map((customer, index) => {
              const selected = "selected" in customer
              return (
                <TableRow key={customer.id} data-state={selected ? "selected" : undefined}>
                  <TableCell>
                    <Checkbox aria-label={"Select " + customer.name} defaultChecked={selected} />
                  </TableCell>
                  <TableCell rowHeader>
                    <div className="flex items-center gap-(--ui-space-inline)">
                      <Avatar size="sm">
                        <AvatarFallback colorIndex={index}>
                          {customer.name
                            .split(" ")
                            .map((part) => part[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <AvatarDetails name={customer.name} description={customer.email} />
                    </div>
                  </TableCell>
                  <TableCell>{customer.plan}</TableCell>
                  <TableCell>
                    <StatusBadge tone={tones[customer.status]}>{customer.status}</StatusBadge>
                  </TableCell>
                  <TableCell className="text-end">
                    <TableValue>{customer.seats}</TableValue>
                  </TableCell>
                  <TableCell className="text-end">
                    <TableValue>{customer.revenue}</TableValue>
                  </TableCell>
                  <TableCell className="text-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      iconOnly
                      aria-label={"Actions for " + customer.name}
                      title="Actions"
                    >
                      <MoreHorizontal />
                    </Button>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter className="flex-wrap justify-between">
        <CardMeta>2 of 42 selected</CardMeta>
        <Pagination className="mx-0 w-auto">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious href="#" />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#" isActive>
                1
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#">2</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#">3</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext href="#" />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </CardFooter>
    </Card>
  )
}
