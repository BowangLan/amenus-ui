function Kbd(props: React.ComponentProps<"kbd">) {
  return <kbd data-slot="kbd" {...props} />
}
function KbdGroup(props: React.ComponentProps<"kbd">) {
  return <kbd data-slot="kbd-group" {...props} />
}
function KbdHint(props: React.ComponentProps<"p">) {
  return <p data-slot="kbd-hint" {...props} />
}
export { KbdHint, Kbd, KbdGroup }
