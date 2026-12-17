let preHydrationScrolled = false

export function markPreHydrationScroll(scrolled: boolean) {
  preHydrationScrolled = scrolled
}

export function consumePreHydrationScroll(): boolean {
  const value = preHydrationScrolled
  preHydrationScrolled = false
  return value
}
