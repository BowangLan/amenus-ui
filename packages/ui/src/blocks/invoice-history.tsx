"use client"

import { useState } from "react"
import {
  CardMeta,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@amenus/ui/components/card"
import {
  TableValue,
  TableCellDescription,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@amenus/ui/components/table"
import { StatusBadge } from "@amenus/ui/components/status-badge"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from "@amenus/ui/components/pagination"

const invoices = [
  { id: "INV-1042", issued: "Jun 1, 2026", status: "Due", total: "$49.00" },
  { id: "INV-1041", issued: "May 1, 2026", status: "Paid", total: "$49.00" },
  { id: "INV-1040", issued: "Apr 1, 2026", status: "Paid", total: "$49.00" },
  { id: "INV-1039", issued: "Mar 1, 2026", status: "Paid", total: "$49.00" },
  { id: "INV-1038", issued: "Feb 1, 2026", status: "Paid", total: "$49.00" },
  { id: "INV-1037", issued: "Jan 1, 2026", status: "Paid", total: "$49.00" },
]
const pageSize = 3
const pages = Array.from({ length: Math.ceil(invoices.length / pageSize) }, (_, i) => i + 1)

export default function InvoiceHistory() {
  const [page, setPage] = useState(1)
  const start = (page - 1) * pageSize
  const visibleInvoices = invoices.slice(start, start + pageSize)

  return (
    <Card variant="flush">
      <CardHeader className="gap-y-0.5">
        <CardTitle>Invoice history</CardTitle>
        <CardDescription size="sm">Studio plan · Monthly billing</CardDescription>
      </CardHeader>
      <CardContent flush>
        <Table flush aria-label="Studio plan invoices" className="table-fixed">
          <TableHeader>
            <TableRow>
              <TableHead className="w-2/5">Invoice</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-end">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleInvoices.map(({ id, issued, status, total }) => (
              <TableRow key={id}>
                <TableCell>
                  <TableValue>{id}</TableValue>
                  <TableCellDescription>{issued}</TableCellDescription>
                </TableCell>
                <TableCell className="text-center">
                  <StatusBadge tone={status === "Paid" ? "success" : "warning"}>
                    {status}
                  </StatusBadge>
                </TableCell>
                <TableCell className="text-end">
                  <TableValue>{total}</TableValue>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter plain className="justify-between">
        <CardMeta aria-live="polite">
          {start + 1}–{start + visibleInvoices.length} of {invoices.length} invoices
        </CardMeta>
        <Pagination aria-label="Invoice pages" className="mx-0 w-auto">
          <PaginationContent>
            {pages.map((n) => (
              <PaginationItem key={n}>
                <PaginationLink
                  href={"?page=" + n}
                  aria-label={"Page " + n}
                  size="icon-sm"
                  isActive={page === n}
                  onClick={(event) => {
                    event.preventDefault()
                    setPage(n)
                  }}
                >
                  {n}
                </PaginationLink>
              </PaginationItem>
            ))}
          </PaginationContent>
        </Pagination>
      </CardFooter>
    </Card>
  )
}
