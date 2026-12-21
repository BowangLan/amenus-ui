import * as React from "react"

function Table({
  className,
  flush,
  sticky,
  compact,
  ...props
}: React.ComponentProps<"table"> & { flush?: boolean; sticky?: boolean; compact?: boolean }) {
  return (
    <div data-slot="table-container" data-sticky={sticky || undefined}>
      <table
        data-slot="table"
        data-flush={flush}
        data-compact={compact || undefined}
        className={className}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={className} {...props} />
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={className} {...props} />
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return <tfoot data-slot="table-footer" className={className} {...props} />
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={["ui-interactive-row", className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return <th data-slot="table-head" className={className} {...props} />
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
      className={className}
      {...props}
    />
  )
}

function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return <caption data-slot="table-caption" className={className} {...props} />
}

function TableCellDescription({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="table-cell-description" className={className} {...props} />
}

function TableValue({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="table-value" className={className} {...props} />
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
