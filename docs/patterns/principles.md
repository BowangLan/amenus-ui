# Design principles for collection interfaces

Shared principles cited alongside pattern IDs in `*.decisions.json` records. A principle never substitutes for a required pattern choice at a decision site; it explains the tradeoff that favored one documented approach over another.

## Indexed principles

| Principle ID                       | Principle                                                                                                                                    | What to check                                                                                        |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `principle.discoverability`        | Make essential operations visible without requiring hidden gestures or prior training.                                                       | Can a first-time or occasional user locate filtering, sorting, and row commands without guessing?    |
| `principle.input-parity`           | Every supported input method (pointer, keyboard, touch) must have a working path to every supported action.                                  | Does removing a visible control leave touch or keyboard users stranded?                              |
| `principle.spatial-stability`      | Avoid layout shift on hover, focus, selection, or loading.                                                                                   | Do titles, columns, and row heights stay put when hovering, selecting rows, or revealing controls?   |
| `principle.context-preservation`   | Let users inspect or act on items without losing scroll position, filters, or surrounding comparison context when comparison matters.        | Does opening one item force the user to re-find their place in the collection?                       |
| `principle.progressive-disclosure` | Surface primary identifiers and frequent controls inline; defer secondary metadata and infrequent actions to menus, panels, or detail views. | Is every always-visible control earning its horizontal and vertical budget?                          |
| `principle.proportional-density`   | Match row height, spacing, and visual chrome to task frequency and scanning volume.                                                          | Does a high-volume triage queue stay scannable while a browsing catalog gives media room to breathe? |
| `principle.reversible-safety`      | Separate destructive or batch-wide actions visually and make their target scope unmistakable before execution.                               | Can a user tell how many items a batch delete affects, and can they cancel cleanly?                  |

## When to cite a principle

Cite a principle in `references` alongside the chosen pattern ID when the principle resolves a genuine tension in the product requirements:

- Cite `principle.input-parity` when touch support forces a visible trigger even though desktop users have a context menu.
- Cite `principle.context-preservation` when an adjacent inspector or sheet is chosen over a full detail view so reviewers can compare items sequentially.
- Cite `principle.reversible-safety` when batch actions sit in a dedicated selection toolbar with an explicit item count and destructive separation.

Do not cite a principle alone at a decision site that maps a JSX prop to a pattern ID; the [composition checker](../composition-checks.md) requires the matching pattern ID in `references`.
