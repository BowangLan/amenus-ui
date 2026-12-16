"use client"

import * as React from "react"
import { translateProfile } from "#system/translate"
import type { Profile } from "./types.js"

export interface DesignSystemProps {
  readonly profile: Profile
  readonly root?: boolean
  readonly scopeId?: string
  readonly className?: string
  readonly children: React.ReactNode
}

const System = React.createContext<{ profile: Profile; scopeId: string } | null>(null)
const Portal = React.createContext<HTMLElement | null>(null)

export function useDesignSystem() {
  return React.useContext(System)
}
export function useDesignSystemPortalContainer() {
  return React.useContext(Portal)
}

// React deduplicates hoisted styles by href, including across SSR hydration.
function styleKey(css: string) {
  let hash = 2166136261
  for (let i = 0; i < css.length; i++) hash = Math.imul(hash ^ css.charCodeAt(i), 16777619)
  return (hash >>> 0).toString(36)
}

export function DesignSystem({
  profile,
  root = false,
  scopeId,
  className,
  children,
}: DesignSystemProps): React.ReactElement {
  const suffix = React.useId()
  const scope = root ? "root" : (scopeId ?? profile.id + "-" + suffix)
  if (!root && scope === "root") throw new Error('Scope "root" is reserved for root mode')
  const [host, setHost] = React.useState<HTMLDivElement | null>(null)
  const context = React.useMemo(() => ({ profile, scopeId: scope }), [profile, scope])
  const style = React.useMemo(() => {
    const css = translateProfile(profile, { scope })
    return (
      <style href={`amenus-ds-${styleKey(css)}`} precedence="amenus">
        {css}
      </style>
    )
  }, [profile, scope])
  return (
    <System value={context}>
      {style}
      <Portal value={root ? null : host}>
        {root ? (
          children
        ) : (
          <div data-design-system={scope} className={className}>
            {children}
            <div ref={setHost} data-design-system-portal="" />
          </div>
        )}
      </Portal>
    </System>
  )
}
