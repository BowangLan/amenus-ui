"use client"

import { useId, useRef, useState } from "react"
import { Check, MonitorSmartphone } from "@amenus/ui/lib/icons"
import { CardMeta, Card, CardDescription, CardHeader, CardTitle } from "@amenus/ui/components/card"
import { InlineButton, Button } from "@amenus/ui/components/button"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@amenus/ui/components/input-otp"

const demoCode = "482910"

function DeviceSignal({ paired }: { paired: boolean }) {
  return (
    <div aria-hidden="true">
      <svg
        viewBox="0 0 144 60"
        className="h-15"
        fill="none"
        color={paired ? "var(--success)" : "var(--ring)"}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <path d="M16 6a42 42 0 0 0 0 48M128 6a42 42 0 0 1 0 48" opacity=".15" />
        <path d="M25 12a32 32 0 0 0 0 36M119 12a32 32 0 0 1 0 36" opacity=".35" />
        <path d="M34 19a21 21 0 0 0 0 22M110 19a21 21 0 0 1 0 22" opacity=".7" />
        <MonitorSmartphone x="48" y="6" size={48} strokeWidth={1.25} />
        {paired && <Check x="55" y="15" size={14} strokeWidth={3} />}
      </svg>
    </div>
  )
}

function DigitGroup({ start, error }: { start: number; error: boolean }) {
  return (
    <InputOTPGroup>
      {[start, start + 1, start + 2].map((index) => (
        <InputOTPSlot key={index} index={index} aria-invalid={error} />
      ))}
    </InputOTPGroup>
  )
}

export default function DevicePairing() {
  const [code, setCode] = useState("")
  const [paired, setPaired] = useState(false)
  const [error, setError] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const action = useRef<HTMLButtonElement>(null)
  const hint = useId()

  function updateCode(value: string) {
    setCode(value)
    setError(false)
  }

  return (
    <Card variant="centered">
      <DeviceSignal paired={paired} />
      <CardHeader aria-live="polite">
        <CardTitle>{paired ? "Device connected" : "Connect a device"}</CardTitle>
        <CardDescription>
          {paired
            ? "Your demo session is active."
            : "Enter the six-digit code shown on your other device."}
        </CardDescription>
      </CardHeader>
      <form
        className="flex w-full max-w-72 flex-col gap-(--ui-space-section)"
        onSubmit={(event) => {
          event.preventDefault()
          if (paired) {
            setPaired(false)
            updateCode("")
            requestAnimationFrame(() => input.current?.focus())
          } else if (code === demoCode) {
            setPaired(true)
            action.current?.focus()
          } else {
            setError(true)
            input.current?.focus()
            input.current?.select()
          }
        }}
      >
        {!paired && (
          <>
            <InputOTP
              ref={input}
              aria-label="Pairing code"
              aria-describedby={hint}
              aria-invalid={error}
              expanded
              value={code}
              onChange={updateCode}
              pattern="[0-9]*"
              maxLength={demoCode.length}
              pasteTransformer={(text) => text.replace(/[\s-]/g, "")}
            >
              <DigitGroup start={0} error={error} />
              <InputOTPSeparator aria-hidden="true" />
              <DigitGroup start={3} error={error} />
            </InputOTP>
            <CardMeta id={hint}>
              {error && <span role="alert">Incorrect code. </span>}
              <InlineButton
                onClick={() => {
                  updateCode(demoCode)
                  requestAnimationFrame(() => action.current?.focus())
                }}
              >
                Use demo code <strong>{demoCode}</strong>
              </InlineButton>
            </CardMeta>
          </>
        )}
        <Button
          ref={action}
          type="submit"
          size="lg"
          variant={paired ? "outline" : "default"}
          disabled={code.length !== demoCode.length}
        >
          {paired ? "Disconnect" : "Connect"}
        </Button>
      </form>
    </Card>
  )
}
