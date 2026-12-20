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
// Base UI treats undefined as its default container and null as pending.
const Portal = React.createContext<HTMLElement | null | undefined>(undefined)

export function useDesignSystem() {
  return React.useContext(System)
}
export function useDesignSystemPortalContainer() {
  return React.useContext(Portal)
}

/** A body-level popup container that mirrors a scope's profile, scheme and direction. */
function usePortalHost() {
  const [host, setHost] = React.useState<HTMLDivElement | null>(null)
  // A body sibling escapes transformed/clipped ancestors. Mirror only the
  // provider boundary and inherited direction, never its layout classes.
  const attach = React.useCallback((provider: HTMLDivElement | null) => {
    if (!provider) return
    const doc = provider.ownerDocument
    const container = doc.createElement("div")
    container.dataset.designSystemPortal = ""
    const sync = () => {
      container.dataset.designSystem = provider.dataset.designSystem
      const scheme = provider.closest('.light, .dark, .system, [data-color-scheme="system"]')
      container.className = !scheme
        ? ""
        : scheme.matches(".light")
          ? "light"
          : scheme.matches(".dark")
            ? "dark"
            : "system"
      container.dir = getComputedStyle(provider).direction
    }
    sync()
    doc.body.append(container)
    const observer = new MutationObserver(sync)
    for (let node: Element | null = provider; node; node = node.parentElement) {
      observer.observe(node, {
        attributeFilter: ["class", "data-design-system", "data-color-scheme", "dir"],
      })
    }
    setHost(container)
    return () => {
      observer.disconnect()
      container.remove()
      setHost(null)
    }
  }, [])
  return [host, attach] as const
}

export interface DesignSystemScopeProps {
  /** An installed profile id, matched by its static `[data-design-system]` CSS. */
  readonly system: string
  readonly className?: string
  readonly children: React.ReactNode
}

/**
 * Applies an installed profile to a subtree, including the popups it opens
 * (menus, popovers, dialogs), which portal into a matching container.
 */
export function DesignSystemScope({
  system,
  className,
  children,
}: DesignSystemScopeProps): React.ReactElement {
  const [host, attach] = usePortalHost()
  return (
    <Portal value={host}>
      <div ref={attach} data-design-system={system} className={className}>
        {children}
      </div>
    </Portal>
  )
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
  const [host, attach] = usePortalHost()
  const context = React.useMemo(() => ({ profile, scopeId: scope }), [profile, scope])
  // React retains hoisted styles by href across updates and unmounts.
  // A local sheet follows the provider, even when the same scope returns
  // to an earlier profile. React escapes its text during server rendering.
  const css = React.useMemo(() => translateProfile(profile, { scope }), [profile, scope])
  return (
    <System value={context}>
      <style>{css}</style>
      <Portal value={root ? undefined : host}>
        {root ? (
          children
        ) : (
          <div ref={attach} data-design-system={scope} className={className}>
            {children}
          </div>
        )}
      </Portal>
    </System>
  )
}
