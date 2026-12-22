# How should a full detail page be structured?

**Problem** `page.detail` · **Status** Implemented constrained JSX pattern.

## Scope and inherited context

When a user opens a single record at full page width — either on a standalone route or from [`collection.detail-opening.detail-view`](detail-opening.md) — the page must present identity, structured metadata, primary content, activity, and actions without forcing unnecessary tabs or burying critical properties below the fold.

`DetailPage` is a page-level use case (`root: true`) that can also be hosted directly inside `<CollectionDetail presentation="detail-view" detail={bindings.detail}>`. When hosted by `CollectionDetail`, Amenus supplies the active item, Escape/Back focus restoration, and item actions automatically through host context. Density (`default` or `compact`) is inherited from the typed context file (`app.context.json` / `<Name>.context.json`).

## Context to inspect

- **Metadata volume vs. reading length:** Does the object have a handful of summary attributes alongside moderate content, or long prose/discussion that users read while continuously checking structured properties (status, assignee, priority, dates)?
- **Facet independence:** Does the object span multiple large, weakly correlated workstreams (such as Conversation, Commits, Checks, and Files on a pull request) that would create an unwieldy single scroll?
- **Sequential workflow stages:** Does reviewing or publishing the object move through explicit ordered steps (for example, Draft → Review → Approval → Release)?
- **Module correlation (under `basic`):** Are sections tightly coupled parts of one document, or distinct operational modules (such as approval history vs. line items) that benefit from card boundaries?

## Default

Start with `basic` (`page.detail.basic`) when an object has modest structured properties and one cohesive reading stream. Keep fields flat and directly visible without introducing tabs, extra columns, or step chrome.

Displace `basic` with:

- `two-column` when users read or discuss long primary content while keeping structured properties continuously visible in a persistent side rail (for example, Linear issue detail or GitHub issue detail).
- `tabbed` when the object contains multiple heavy or weakly correlated facets that would overwhelm one vertical scroll (for example, GitHub Pull Request Conversation / Commits / Checks / Files, or Ant Design Advanced Detail).
- `stepped` when the page guides users through explicit ordered stages of an approval, onboarding, or publish workflow (for example, Ant Design Publish Process).

## Approaches

| Approach   | Pattern ID               | Structure and interaction                                                                                              | When to use it                                                                                       | What can go wrong                                                                                                      |
| ---------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Basic      | `page.detail.basic`      | Single-column header, structured properties, and stacked sections inside one unified reading axis.                     | Flat records, Notion-style database pages, simple order or account summaries without heavy metadata. | Long prose pushes properties far from view; dense operational records with 4+ distinct tables turn into a long scroll. |
| Two-column | `page.detail.two-column` | Primary reading column (prose, nested items, activity) beside a sticky trailing properties rail (`DetailAside`).       | Issues, tickets, tasks, and documents where users read/discuss while referencing or updating fields. | Wastes horizontal space if there are only 1–2 metadata fields; rail stacks automatically on narrow viewports.          |
| Tabbed     | `page.detail.tabbed`     | Persistent header and summary strip above top-level `Tabs` (`DetailTabs`) switching across distinct workstream panels. | Pull requests, complex customer accounts, or multi-facet records with independent logs and tables.   | Hides information behind extra clicks when only a few sections exist; users lose sight of values across tabs.          |
| Stepped    | `page.detail.stepped`    | Persistent header above numbered progress steps (`DetailSteps`) with previous/next navigation and per-stage sections.  | Ordered approval, release, compliance, or publishing workflows where sequence matters.               | Feels rigid when users inspect information out of order or compare multiple sections simultaneously.                   |

## Child use case: section separation

**Problem** `detail.section-separation` · **Parent** `page.detail.basic` · **Default** `dividers` (`detail.section-separation.dividers`)

This question exists only under `layout="basic"` (because `two-column`, `tabbed`, and `stepped` already establish their primary structural boundaries via columns, tabs, or steps).

- **Default (`detail.section-separation.dividers`, `sectionSeparation="dividers"` or omitted):** Renders all sections inside one unified surface separated by full-width horizontal rules. Best when sections belong to one cohesive record (for example, Notion page detail or Ant Design Basic Detail).
- **Departure (`detail.section-separation.cards`, `sectionSeparation="cards"` with `separationDecisionId`):** Wraps each top-level section in its own `Card`. Best when sections represent weakly correlated modules (for example, approval decision vs. line items vs. audit log in Ant Design Document Detail).

## Decision record

Linear-style issue detail page (`two-column`):

```tsx
import {
  DetailAside,
  DetailHeader,
  DetailPage,
  DetailSection,
} from "@amenus/ui/patterns/detail-page"

export function IssueDetailPage({ bindings }: { bindings: Record<string, unknown> }) {
  return (
    <DetailPage
      decisionId="issue-detail.layout"
      layout="two-column"
      item={bindings.item}
      backAction={bindings.backAction}
      actions={bindings.actions}
    >
      <DetailHeader />
      <DetailSection title="Description" description={bindings.description} />
      <DetailSection title="Activity" activity={bindings.activity} />
      <DetailAside title="Properties" properties={bindings.properties} />
    </DetailPage>
  )
}
```

```json
[
  {
    "id": "issue-detail.layout",
    "problem": "page.detail",
    "context": [
      "Engineers read long issue descriptions and comment timelines while checking status, assignee, priority, and labels"
    ],
    "references": ["page.detail.two-column", "principle.context-preservation"],
    "reason": "A persistent trailing properties rail keeps issue metadata visible alongside the main reading column without adding tab switches."
  }
]
```

Hosted inside a collection view (`collection.detail-opening.detail-view`):

```tsx
<CollectionDetail decisionId="issues.detail" presentation="detail-view" detail={bindings.detail}>
  <DetailPage decisionId="issues.detail-page" layout="two-column">
    <DetailHeader />
    <DetailSection title="Description" />
    <DetailSection title="Activity" />
    <DetailAside title="Properties" />
  </DetailPage>
</CollectionDetail>
```

## Executable contract

Registered exports from `@amenus/ui/patterns/detail-page`: `DetailPage`, `DetailHeader`, `DetailProperties`, `DetailSection`, `DetailAside`, `DetailTabs`, `DetailSteps`.

| JSX `layout` prop | Pattern ID               | Allowed layout-specific slots / props       | Required slots | Behavior owned by Amenus                                                                                                             |
| ----------------- | ------------------------ | ------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `"basic"`         | `page.detail.basic`      | `sectionSeparation`, `separationDecisionId` | none           | Single-column stack in one card with full-width dividers (or separate cards when `sectionSeparation="cards"`).                       |
| `"two-column"`    | `page.detail.two-column` | `DetailAside`                               | none           | Primary reading column beside a sticky trailing `DetailAside` rail (`>= 56rem`), stacking cleanly on narrow viewports.               |
| `"tabbed"`        | `page.detail.tabbed`     | `DetailTabs`                                | `DetailTabs`   | Persistent header + optional summary above `Tabs` switching between structured tab panels with counts.                               |
| `"stepped"`       | `page.detail.stepped`    | `DetailSteps`                               | `DetailSteps`  | Persistent header above numbered step navigation (`completed` / `current` / `upcoming`), per-step panel, and Previous/Next controls. |

Built-in behaviors (no separate ID or record):

- Destructive commands in `actions` prompt via `CommandConfirmDialog` automatically when `confirm` metadata is supplied.
- When `backAction` is present (or hosted inside `CollectionDetail`), focus moves to the Back button on open and `Escape` closes back to the triggering row.
- Separated lists (`activity` and `items`) draw full-width horizontal separators while row content aligns to the container inset.

## Verification

1. Verify `page.detail.basic` renders cleanly with `dividers` (default) and `cards` (`sectionSeparation="cards"`), and confirm `pnpm check:compositions` rejects `sectionSeparation="cards"` without `separationDecisionId` or under non-`basic` layouts.
2. Verify `page.detail.two-column` keeps `DetailAside` sticky beside long content at desktop width and stacks below `56rem`; confirm `DetailAside` is rejected under `basic`, `tabbed`, and `stepped`.
3. Verify `page.detail.tabbed` and `page.detail.stepped` require `DetailTabs` and `DetailSteps` respectively and reject them under other layouts.
4. Confirm `<DetailPage>` nested inside `<CollectionDetail>` is accepted only when `presentation="detail-view"`.

## Sources and limits

- [Linear · Issues](https://linear.app/docs/issues) pairs a primary description, sub-issue, and activity column with a persistent right-hand properties rail (`two-column`).
- [GitHub · Pull requests & issues](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/about-pull-request-reviews) uses a two-column split for issues and top-level `tabbed` facets (Conversation, Commits, Checks, Files) for pull requests.
- [Notion · Database properties](https://www.notion.com/help/database-properties) presents structured page properties flat above the document body in a single reading column (`basic`).
- [Ant Design · Detail Page](https://ant.design/docs/spec/detail-page) compares flat basic detail, card-separated document detail, tabbed advanced detail, and stepped publish detail.
- Current limit: interactive inline property editors inside `DetailAside` or `DetailProperties` are deferred to the inline-editing pass; mutations currently run through `actions` commands.
- When nothing fits: choose the nearest supported approach and record a `"gap"` string on its decision record describing the unmet requirement (see [Pattern index](README.md#when-no-approach-fits-recording-a-gap)).
