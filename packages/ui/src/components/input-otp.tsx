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
      containerClassName={cn("cn-input-otp", expanded && "ui-otp-expanded", containerClassName)}
      spellCheck={false}
      className={className}
      {...props}
    />
  )
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="input-otp-group" className={className} {...props} />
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
    <div data-slot="input-otp-slot" data-active={isActive} className={className} {...props}>
      {char}
      {hasFakeCaret && (
        <div data-slot="input-otp-caret-wrapper">
          <div data-slot="input-otp-caret" />
        </div>
      )}
    </div>
  )
}

function InputOTPSeparator({ ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="input-otp-separator" role="separator" {...props}>
      <MinusIcon />
    </div>
  )
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator }
