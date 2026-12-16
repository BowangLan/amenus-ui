import * as React from "react"
import { cn } from "@amenus/ui/lib/utils"
import { OTPInput, OTPInputContext } from "input-otp"
import { Minus as MinusIcon } from "@amenus/ui/lib/icons"

function InputOTP({
  className,
  containerClassName,
  expanded,
  ...props
}: React.ComponentProps<typeof OTPInput> & {
  expanded?: boolean
  containerClassName?: string
}) {
  return (
    <OTPInput
      data-slot="input-otp"
      containerClassName={cn(
        "cn-input-otp flex items-center has-disabled:opacity-50",
        expanded && "ui-otp-expanded w-full gap-2",
        containerClassName,
      )}
      spellCheck={false}
      className={cn("disabled:cursor-not-allowed", className)}
      {...props}
    />
  )
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-group"
      className={cn(
        "flex items-center in-[.ui-otp-expanded]:min-w-0 in-[.ui-otp-expanded]:flex-1 rounded-(--ui-field-radius) has-aria-invalid:border-destructive has-aria-invalid:ring-1 has-aria-invalid:ring-destructive/20 dark:has-aria-invalid:ring-destructive/40",
        className,
      )}
      {...props}
    />
  )
}

function InputOTPSlot({
  index,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  index: number
}) {
  const inputOTPContext = React.useContext(OTPInputContext)
  const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {}

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive}
      className={cn(
        "relative flex in-[.ui-otp-expanded]:min-h-11 in-[.ui-otp-expanded]:min-w-0 in-[.ui-otp-expanded]:flex-1 in-[.ui-otp-expanded]:text-lg in-[.ui-otp-expanded]:font-medium h-(--ui-control-lg) w-(--ui-control) bg-background tabular-nums items-center justify-center border-y border-e border-input text-sm transition-colors outline-none first:rounded-s-(--ui-field-radius) first:border-s last:rounded-e-(--ui-field-radius) aria-invalid:border-destructive data-[active=true]:z-10 data-[active=true]:border-ring data-[active=true]:ring-1 data-[active=true]:ring-ring/50 data-[active=true]:aria-invalid:border-destructive data-[active=true]:aria-invalid:ring-destructive/20 dark:data-[active=true]:aria-invalid:ring-destructive/40",
        className,
      )}
      {...props}
    >
      {char}
      {hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-4 w-px animate-caret-blink bg-foreground duration-1000" />
        </div>
      )}
    </div>
  )
}

function InputOTPSeparator({ ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-separator"
      className="flex items-center in-[.ui-otp-expanded]:text-muted-foreground [&_svg:not([class*='size-'])]:size-3.5"
      role="separator"
      {...props}
    >
      <MinusIcon />
    </div>
  )
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator }
