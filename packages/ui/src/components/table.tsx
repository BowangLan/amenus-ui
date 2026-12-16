import * as React from "react"
import { cn } from "@amenus/ui/lib/utils"

function Table({
  className,
  flush,
  ...props
}: React.ComponentProps<"table"> & { flush?: boolean }) {
  return (
    <div
      data-slot="table-container"
      className="relative w-full overflow-x-auto overscroll-x-contain"
    >
      <table
        data-slot="table"
        className={cn(
          "w-full border-separate border-spacing-0 caption-bottom text-sm",
          flush && "ui-flush-table [&_th]:rounded-none [&_thead]:text-xs",
          className,
        )}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={className} {...props} />
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn(
        "[&_tr:not(:last-child)>:is(td,th)]:border-b-(length:--ui-content-border-width) [&_tr:not(:last-child)>:is(td,th)]:border-b-(color:--ui-content-border)",
        className,
      )}
      {...props}
    />
  )
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "bg-muted/50 font-medium [&_td]:border-t-(length:--ui-content-border-width) [&_td]:border-t-(color:--ui-content-border)",
        className,
      )}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "ui-interactive-row has-aria-expanded:bg-(--ui-row-hover) data-[state=selected]:bg-selected",
        className,
      )}
      {...props}
    />
  )
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-(--ui-section-height) text-start align-middle whitespace-nowrap in-[.ui-flush-table]:first:ps-(--card-spacing) in-[.ui-flush-table]:last:pe-(--card-spacing) [&:has([role=checkbox])]:pr-0",
        className,
      )}
      {...props}
    />
  )
}

function TableCell({
  className,
  rowHeader,
  ...props
}: React.ComponentProps<"td"> & { rowHeader?: boolean }) {
  const Cell = rowHeader ? "th" : "td"
  return (
    <Cell
      scope={rowHeader ? "row" : undefined}
      data-slot="table-cell"
      className={cn(
        "h-(--ui-row-height) py-(--ui-space-detail) [&:is(th)]:text-start [&:is(th)]:font-normal has-[[data-slot=table-cell-description]]:py-(--ui-space-row) align-middle whitespace-nowrap in-[.ui-flush-table]:first:ps-(--card-spacing) in-[.ui-flush-table]:last:pe-(--card-spacing) [&:has([role=checkbox])]:pr-0",
        className,
      )}
      {...props}
    />
  )
}

function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("mt-4 text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function TableCellDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="table-cell-description"
      className={cn("text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

function TableValue({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="table-value"
      className={cn("font-medium tabular-nums", className)}
      {...props}
    />
  )
}

export {
  TableCellDescription,
  TableValue,
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}
