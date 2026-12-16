# GitHub Issues

Use `gh` in this checkout to track issues and specs in `BowangLan/amenus-ui`.
Before creating the first issue in a session, run `gh repo view --json nameWithOwner`.
If the target differs, confirm it with the user before filing anything.

## Working with issues

- Publish a ticket or spec with `gh issue create --title "..." --body-file -` and pass the body on stdin.
- Fetch a ticket with `gh issue view <n> --json number,title,body,labels,comments`.
- List open issues with `gh issue list --state open`. Filter with `--label` as needed.
- Comment with `gh issue comment <n> --body "..."`.
- Change labels with `gh issue edit <n> --add-label "..."` or `--remove-label "..."`.
- Post the resolution as a comment before running `gh issue close <n>` so the explanation survives even if the issue is already closed.

## Relationships

- Create a sub-issue with `gh issue create --parent <parent>` or link an existing one with `gh issue edit <parent> --add-sub-issue <child>`.
- Record blockers with `gh issue edit <child> --add-blocked-by <blocker>`.
- Count open blockers with `gh api repos/{owner}/{repo}/issues/<n> --jq .issue_dependencies_summary.blocked_by`. Work can start when all blockers are closed.
- If native relationships are unavailable, add `Part of #<parent>` and `Blocked by: #<n>` as applicable at the top of the child issue. Track children in the parent's task list.

## Pull requests

**PRs as a request surface: no.**

Issues and pull requests share numbers. Check which kind a bare reference identifies before acting.

## Wayfinding

Use one `wayfinder:map` issue for notes, decisions and open questions.
Link child issues in map order and label each `wayfinder:research`, `wayfinder:prototype`, `wayfinder:grilling` or `wayfinder:task`.
Claim the first open, unassigned child with no open blockers using `gh issue edit <n> --add-assignee @me`.
Comment with the result, close the child and link the result under `## Decisions so far` in the map.
