import { Loader2 as Loader2Icon } from "@amenus/ui/lib/icons"

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <Loader2Icon
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      className={className}
      {...props}
    />
  )
}

export { Spinner }
