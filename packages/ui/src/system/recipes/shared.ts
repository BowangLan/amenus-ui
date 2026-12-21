import type { RuleTree } from "#system/recipes/define"

export const contentGeometry = [
  {
    selector: ".ui-content-frame",
    declarations: [["border", "var(--ui-content-border-width) solid var(--ui-content-border)"]],
  },
  {
    selector: ".ui-content-divider",
    declarations: [
      ["border-bottom", "var(--ui-content-border-width) solid var(--ui-content-border)"],
    ],
  },
  {
    selector: '.ui-steps [data-slot="trace-collapsible-trigger"], .ui-compact-row',
    declarations: [
      ["min-height", "var(--ui-menu-row)"],
      ["padding-inline", "var(--ui-space-inline)"],
    ],
    children: [
      {
        condition: "@media (pointer: coarse)",
        rules: [],
      },
    ],
  },
  {
    selector:
      '.ui-item:where(a[href], button, [role="button"], [role="link"]), .ui-steps [data-slot="trace-collapsible-trigger"], .ui-interactive-row',
    declarations: [
      ["transition", "background-color var(--ui-row-hover-duration) var(--ui-ease-feedback)"],
    ],
    children: [
      {
        selector: '&:not(:disabled, [aria-disabled="true"])',
        declarations: [],
        children: [
          {
            condition: "@media (hover: hover)",
            rules: [
              {
                selector: "&:hover",
                declarations: [["background-color", "var(--ui-row-hover)"]],
              },
            ],
          },
          {
            selector: "&:active",
            declarations: [["background-color", "var(--ui-row-hover)"]],
          },
        ],
      },
    ],
  },
] satisfies readonly RuleTree[]

export const controlGeometry = [
  {
    selector: ".ui-toolbar",
    declarations: [
      ["display", "flex"],
      ["align-items", "center"],
    ],
  },
  {
    selector: ".ui-picker-value",
    declarations: [
      ["display", "flex"],
      ["width", "fit-content"],
      ["align-items", "center"],
      ["justify-content", "space-between"],
      ["white-space", "nowrap"],
      ["user-select", "none"],
    ],
    children: [
      { selector: "&:disabled", declarations: [["cursor", "not-allowed"]] },
      { selector: "&[data-placeholder]", declarations: [["color", "var(--muted-foreground)"]] },
      {
        selector: "& svg",
        declarations: [
          ["pointer-events", "none"],
          ["flex-shrink", "0"],
        ],
      },
      {
        selector: '& svg:not([class*="size-"],.ui-picker-caret)',
        declarations: [
          ["width", "var(--ui-field-icon)"],
          ["height", "var(--ui-field-icon)"],
        ],
      },
    ],
  },
  {
    selector: ".ui-overlay",
    declarations: [
      ["color", "var(--popover-foreground)"],
      ["--tw-ring-color", "var(--ui-overlay-border)"],
      [
        "--tw-ring-shadow",
        "var(--tw-ring-inset,) 0 0 0 calc(var(--ui-popup-ring) + var(--tw-ring-offset-width, 0px)) var(--tw-ring-color, currentColor)",
      ],
      [
        "box-shadow",
        "var(--tw-inset-shadow, 0 0 transparent), var(--tw-inset-ring-shadow, 0 0 transparent), var(--tw-ring-offset-shadow, 0 0 transparent), var(--tw-ring-shadow), var(--tw-shadow, 0 0 transparent)",
      ],
    ],
  },

  {
    selector: ".ui-toolbar",
    declarations: [
      ["--control-size", "var(--ui-control)"],
      ["--toolbar-control-height", "var(--control-size)"],
      ["--ui-focus-offset", "calc(-1 * var(--ui-focus-width))"],
    ],
    children: [
      {
        selector: "& .ui-field",
        declarations: [["--tw-ring-inset", "inset"]],
        children: [
          {
            selector: "&:focus-visible",
            declarations: [
              ["box-shadow", "inset 0 0 0 var(--ui-field-ring) var(--ui-field-focus)"],
            ],
          },
        ],
      },
    ],
  },
  {
    selector:
      '.ui-toolbar-item, [data-slot="navigation-menu-item"] > [data-slot="navigation-menu-link"], [data-slot="button-group-text"], .ui-button, .ui-toggle, .ui-tab, .ui-field, .ui-composer',
    declarations: [
      ["--control-size", "var(--ui-control)"],
      ["--control-height", "var(--toolbar-control-height, var(--control-size))"],
      ["--control-icon", "var(--ui-icon)"],
      ["height", "var(--control-height)"],
    ],
  },
  {
    selector:
      '.ui-toolbar-item, [data-slot="navigation-menu-item"] > [data-slot="navigation-menu-link"], [data-slot="button-group-text"], .ui-button, .ui-toggle, .ui-tab',
    declarations: [
      ["padding-inline", "var(--ui-control-gutter)"],
      ["gap", "var(--ui-control-gap)"],
      ["border-radius", "var(--control-radius)"],
      ["font-size", "var(--ui-control-text)"],
      [
        "transition",
        "scale var(--ui-feedback-duration) var(--ui-ease-feedback),\n      color var(--ui-feedback-duration) var(--ui-ease-feedback),\n      background-color var(--ui-feedback-duration) var(--ui-ease-feedback),\n      border-color var(--ui-feedback-duration) var(--ui-ease-feedback)",
      ],
    ],
    children: [
      {
        selector: "&:focus-visible",
        declarations: [
          ["outline", "var(--ui-focus-width) solid var(--ring)"],
          ["outline-offset", "var(--ui-focus-offset)"],
        ],
      },
      {
        selector: '& svg:where(:not([class*="size-"]))',
        declarations: [
          ["width", "var(--control-icon)"],
          ["height", "var(--control-icon)"],
        ],
      },
    ],
  },
  {
    selector: ".ui-button",
    declarations: [["--control-radius", "var(--ui-action-radius)"]],
  },
  {
    selector:
      '.ui-toolbar-item, [data-slot="navigation-menu-item"] > [data-slot="navigation-menu-link"], .ui-button:where( [data-slot="pagination-link"], [data-slot="calendar"] nav *, .ui-toolbar :not(.ui-solid) )',
    declarations: [["--control-radius", "var(--ui-navigation-radius)"]],
  },
  {
    selector: ".ui-tab",
    declarations: [
      ["--control-radius", "var(--ui-tab-radius)"],
      ["font-weight", "var(--ui-medium)"],
    ],
  },
  {
    selector: ".ui-toggle, .ui-button:where([aria-pressed])",
    declarations: [["--control-radius", "var(--ui-toggle-radius)"]],
  },
  {
    selector: '[data-slot="button-group-text"], :where(.ui-button-group) > .ui-button',
    declarations: [["--control-radius", "var(--ui-button-group-radius)"]],
  },
  {
    selector:
      '[data-slot="dropdown-menu-trigger"], [data-slot="popover-trigger"], .ui-button:where([aria-haspopup="menu"])',
    declarations: [
      ["--control-radius", "var(--ui-popup-trigger-radius)"],
      ["border-radius", "var(--control-radius)"],
    ],
  },
  {
    selector: '.ui-button:where([data-slot="combobox-trigger"], [aria-haspopup="listbox"])',
    declarations: [["--control-radius", "var(--ui-picker-radius)"]],
  },
  {
    selector: ":where(.ui-field-group) .ui-button",
    declarations: [["--control-radius", "var(--ui-field-radius)"]],
  },
  {
    selector: ".ui-button.ui-radius-action",
    declarations: [["--control-radius", "var(--ui-action-radius)"]],
  },
  {
    selector: ".ui-button.ui-radius-picker",
    declarations: [["--control-radius", "var(--ui-picker-radius)"]],
  },
  {
    selector: '[data-slot="navigation-menu-item"] > [data-slot="navigation-menu-link"]',
    declarations: [["font-weight", "var(--ui-medium)"]],
  },
  {
    selector: '[data-slot="navigation-menu-content"] [data-slot="navigation-menu-link"]',
    declarations: [
      ["gap", "var(--ui-space-inline)"],
      ["border-radius", "var(--ui-radius-md)"],
      ["padding", "var(--ui-space-inline)"],
      ["font-size", "var(--ui-text)"],
      ["line-height", "var(--ui-leading)"],
      [
        "transition-property",
        "color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to",
      ],
      ["transition-timing-function", "var(--tw-ease, var(--default-transition-timing-function))"],
      ["transition-duration", "var(--tw-duration, var(--default-transition-duration))"],
      ["outline-style", "none"],
    ],
    children: [
      {
        selector: "&:focus-visible",
        declarations: [
          [
            "--tw-ring-shadow",
            "var(--tw-ring-inset,) 0 0 0 calc(1px + var(--tw-ring-offset-width, 0px)) var(--tw-ring-color, currentColor)",
          ],
          ["--tw-ring-color", "var(--ring)"],
          [
            "box-shadow",
            "var(--tw-inset-shadow, 0 0 transparent), var(--tw-inset-ring-shadow, 0 0 transparent), var(--tw-ring-offset-shadow, 0 0 transparent), var(--tw-ring-shadow), var(--tw-shadow, 0 0 transparent)",
          ],
        ],
      },
      {
        selector: '& svg:where(:not([class*="size-"]))',
        declarations: [
          ["width", "calc(var(--spacing) * 4)"],
          ["height", "calc(var(--spacing) * 4)"],
        ],
      },
    ],
  },
  {
    selector: ".ui-control-xs",
    declarations: [
      ["--ui-control-text", "var(--ui-text-xs)"],
      ["--ui-field-text", "var(--ui-control-text)"],
      ["--ui-picker-text", "var(--ui-control-text)"],
      ["--control-size", "var(--ui-control-xs)"],
      ["--control-icon", "var(--ui-icon-sm)"],
    ],
  },
  {
    selector: ".ui-control-sm",
    declarations: [["--control-size", "var(--ui-control-sm)"]],
  },
  {
    selector: ".ui-control-lg",
    declarations: [
      ["--control-size", "var(--ui-control-lg)"],
      ["--control-icon", "var(--ui-icon-lg)"],
    ],
  },
  {
    selector:
      '.ui-control-default:where( .ui-entry:not(.ui-field > *), .ui-field-group:not(:has(> textarea, > [data-align^="block"])) )',
    declarations: [
      ["--ui-field-gutter", "var(--ui-control-gutter)"],
      ["--ui-field-gap", "var(--ui-control-gap)"],
    ],
  },
  {
    selector: '.ui-control-default:where(.ui-picker, [data-slot="native-select-wrapper"])',
    declarations: [
      ["--ui-picker-gutter", "var(--ui-control-gutter)"],
      ["--ui-picker-gap", "var(--ui-control-gap)"],
      ["--ui-picker-text", "var(--ui-control-text)"],
    ],
  },
  {
    selector: ":where(.ui-button, .ui-toggle).ui-control-xs",
    declarations: [
      ["--ui-control-gutter", "6px"],
      ["--ui-control-gap", "4px"],
    ],
  },
  {
    selector: ":where(.ui-button, .ui-toggle).ui-control-sm",
    declarations: [
      ["--ui-control-gutter", "8px"],
      ["--ui-control-gap", "4px"],
    ],
  },
  {
    selector: ":where(.ui-button, .ui-toggle).ui-control-lg",
    declarations: [
      ["--ui-control-gutter", "12px"],
      ["--ui-control-text", "var(--ui-text)"],
    ],
  },
  {
    selector: ".ui-control-icon",
    declarations: [
      ["width", "var(--control-height)"],
      ["padding-inline", "0"],
    ],
  },
  {
    selector: '[data-slot="button-group-text"]',
    declarations: [["border-width", "1px"]],
  },
  {
    selector: '.ui-button-group[data-orientation="horizontal"] > [data-slot="button-group-text"]',
    declarations: [["height", "auto"]],
  },
  {
    selector:
      ':where( .ui-button-group, [data-slot="toggle-group"][data-spacing="0"] )[data-orientation="vertical"] > :is(.ui-button, .ui-toggle, [data-slot="button-group-text"])',
    declarations: [["border-radius", "min(var(--control-radius), var(--control-height) / 2)"]],
  },
] satisfies readonly RuleTree[]

export const intentPaint = [
  {
    selector: ":where(.ui-button, .ui-badge, .ui-alert, .ui-toggle, .ui-tab, .ui-picker)",
    declarations: [
      ["--intent", "initial"],
      ["--intent-ink", "initial"],
      ["--on-intent", "initial"],
      ["--intent-hover", "initial"],
      ["--intent-pressed", "initial"],
      ["--intent-tint", "color-mix(in oklab, var(--intent-ink) 12%, transparent)"],
      ["--intent-highlight", "color-mix(in oklab, var(--intent-ink) 20%, transparent)"],
      ["--intent-border", "color-mix(in oklab, var(--intent-ink) 38%, transparent)"],
    ],
  },
  {
    selector: ".ui-neutral",
    declarations: [
      ["--intent", "var(--foreground)"],
      ["--intent-ink", "var(--foreground)"],
      ["--on-intent", "var(--background)"],
      ["--intent-hover", "color-mix(in oklab, var(--intent) 85%, var(--background))"],
      ["--intent-pressed", "color-mix(in oklab, var(--intent) 72%, var(--background))"],
    ],
  },
  {
    selector: ".ui-accent",
    declarations: [
      ["--intent", "var(--primary)"],
      ["--intent-ink", "var(--ui-link)"],
      ["--on-intent", "var(--primary-foreground)"],
      ["--intent-hover", "var(--primary-hover)"],
      ["--intent-pressed", "var(--primary-active)"],
    ],
  },
  {
    selector: ".ui-success",
    declarations: [
      ["--intent", "var(--success-solid)"],
      ["--intent-ink", "var(--success)"],
      ["--on-intent", "var(--success-foreground)"],
      ["--intent-hover", "var(--success-hover)"],
      ["--intent-pressed", "var(--success-pressed)"],
      ["--intent-tint", "var(--success-tint)"],
      ["--intent-highlight", "var(--success-highlight)"],
      ["--intent-border", "var(--success-border)"],
    ],
  },
  {
    selector: ".ui-warning",
    declarations: [
      ["--intent", "var(--warning-solid)"],
      ["--intent-ink", "var(--warning)"],
      ["--on-intent", "var(--warning-foreground)"],
      ["--intent-hover", "var(--warning-hover)"],
      ["--intent-pressed", "var(--warning-pressed)"],
      ["--intent-tint", "var(--warning-tint)"],
      ["--intent-highlight", "var(--warning-highlight)"],
      ["--intent-border", "var(--warning-border)"],
    ],
  },
  {
    selector: ".ui-danger",
    declarations: [
      ["--intent", "var(--danger-solid)"],
      ["--intent-ink", "var(--destructive)"],
      ["--on-intent", "var(--danger-foreground)"],
      ["--intent-hover", "var(--danger-hover)"],
      ["--intent-pressed", "var(--danger-pressed)"],
      ["--intent-tint", "var(--danger-tint)"],
      ["--intent-highlight", "var(--danger-highlight)"],
      ["--intent-border", "var(--danger-border)"],
    ],
  },
  {
    selector: ".ui-button, .ui-badge",
    declarations: [
      ["border", "1px solid transparent"],
      ["background-clip", "padding-box"],
    ],
  },
  {
    selector: ".ui-solid",
    declarations: [
      ["color", "var(--on-intent, var(--ui-action-fg))"],
      ["background-color", "var(--intent, var(--ui-action))"],
    ],
    children: [
      {
        selector: '&:is(.ui-button, a):is(:hover, [aria-expanded="true"])',
        declarations: [["background-color", "var(--intent-hover, var(--ui-action-hover))"]],
      },
      {
        selector: "&:is(.ui-button, a):active",
        declarations: [["background-color", "var(--intent-pressed, var(--ui-action-active))"]],
      },
    ],
  },
  {
    selector: ".ui-button:is(.ui-solid, .ui-soft)",
    declarations: [["box-shadow", "var(--control-shadow)"]],
  },
  {
    selector: ".ui-outline",
    declarations: [
      ["border-color", "var(--intent-border, var(--input))"],
      ["color", "var(--intent-ink, var(--foreground))"],
    ],
    children: [
      {
        selector: '&:is(.ui-button, a):is(:hover, [aria-expanded="true"])',
        declarations: [["background-color", "var(--intent-tint, var(--accent))"]],
      },
    ],
  },
  {
    selector: ".ui-soft",
    declarations: [
      ["border-color", "var(--ui-control-border)"],
      ["background-color", "var(--intent-tint, var(--secondary))"],
      ["color", "var(--intent-ink, var(--secondary-foreground))"],
    ],
    children: [
      {
        selector: "&:is(.ui-success, .ui-warning, .ui-danger)",
        declarations: [["border-color", "var(--intent-border)"]],
      },
      {
        selector: '&:is(.ui-button, a):is(:hover, [aria-expanded="true"])',
        declarations: [["background-color", "var(--intent-highlight, var(--control-hover))"]],
      },
    ],
  },
  {
    selector: ".ui-button.ui-soft.ui-danger",
    declarations: [["box-shadow", "none"]],
  },
  {
    selector: ".ui-ghost",
    declarations: [["color", "var(--intent-ink, var(--ui-ghost-fg))"]],
    children: [
      {
        selector: '&:is(.ui-button, a):is(:hover, [aria-expanded="true"])',
        declarations: [
          ["background-color", "var(--intent-tint, var(--accent))"],
          ["color", "var(--intent-ink, var(--accent-foreground))"],
        ],
      },
    ],
  },
  {
    selector: ".ui-link",
    declarations: [
      ["color", "var(--intent-ink, var(--ui-link))"],
      ["text-underline-offset", "3px"],
      ["text-decoration-color", "color-mix(in oklab, currentColor 40%, transparent)"],
    ],
    children: [
      {
        selector: "&:is(.ui-button, a):hover",
        declarations: [["text-decoration", "underline currentColor"]],
      },
    ],
  },
  {
    selector: ".ui-toggle",
    declarations: [["min-width", "var(--control-height)"]],
    children: [
      {
        selector: "&.ui-toggle-outline",
        declarations: [["border", "1px solid var(--input)"]],
      },
    ],
  },
  {
    selector: ".ui-tab, .ui-toggle",
    declarations: [],
    children: [
      {
        selector: "&:hover",
        declarations: [
          ["background-color", "var(--accent)"],
          ["color", "var(--accent-foreground)"],
        ],
      },
      {
        selector: '&:is([aria-pressed="true"], [data-active])',
        declarations: [
          ["color", "var(--intent-ink, var(--foreground))"],
          ["background-color", "var(--intent-tint, var(--secondary))"],
        ],
        children: [
          {
            selector: "&:not(.ui-toggle-outline)",
            declarations: [["box-shadow", "inset 0 0 0 1px var(--ui-control-border)"]],
          },
        ],
      },
    ],
  },
] satisfies readonly RuleTree[]

export const fieldChrome = [
  {
    selector: ".ui-field-group, .ui-entry, .ui-picker",
    declarations: [
      ["border", "1px solid var(--input)"],
      ["border-radius", "var(--ui-field-radius)"],
      ["outline", "none"],
      [
        "transition",
        "border-color var(--ui-feedback-duration) var(--ui-ease-feedback),\n      background-color var(--ui-feedback-duration) var(--ui-ease-feedback)",
      ],
    ],
    children: [
      {
        selector: "&:focus-visible",
        declarations: [
          ["border-color", "var(--ui-field-focus)"],
          ["box-shadow", "0 0 0 var(--ui-field-ring) var(--ui-field-focus)"],
        ],
      },
    ],
  },
  {
    selector: ".ui-picker",
    declarations: [
      ["border-radius", "var(--ui-picker-radius)"],
      ["padding-inline", "var(--ui-picker-gutter)"],
      ["gap", "var(--ui-picker-gap)"],
      ["font-size", "var(--ui-picker-text, var(--ui-text))"],
      ["background-color", "var(--secondary)"],
    ],
    children: [
      {
        selector: "&.ui-control-default",
        declarations: [["font-weight", "var(--ui-medium)"]],
      },
      {
        selector: '&:not(:focus-visible, [aria-invalid="true"])',
        declarations: [["box-shadow", "var(--control-shadow)"]],
      },
      {
        selector: "&:hover",
        declarations: [["background-color", "var(--control-hover)"]],
      },
    ],
  },
  {
    selector: "select.ui-picker",
    declarations: [
      [
        "padding-inline-end",
        "calc(var(--ui-picker-gutter) + var(--ui-field-icon) + var(--ui-picker-gap))",
      ],
    ],
  },
  {
    selector: ".ui-picker-caret",
    declarations: [
      ["pointer-events", "none"],
      ["width", "var(--ui-field-icon)"],
      ["height", "var(--ui-field-icon)"],
      ["color", "var(--muted-foreground)"],
      ["inset-inline-end", "var(--ui-picker-gutter)"],
    ],
  },
  {
    selector: ".ui-field-group",
    declarations: [["background-color", "var(--ui-field)"]],
    children: [
      {
        selector: '&:hover:not(:has([data-slot="input-group-control"]:focus-visible))',
        declarations: [["border-color", "var(--ui-field-hover)"]],
      },
      {
        selector:
          '&:has([data-slot="input-group-control"]:focus-visible):not( :has([popover] [data-slot="input-group-control"]:focus-visible) )',
        declarations: [
          ["border-color", "var(--ui-field-focus)"],
          ["box-shadow", "0 0 0 var(--ui-field-ring) var(--ui-field-focus)"],
        ],
      },
      {
        selector:
          '&:has([data-slot][aria-invalid="true"]):not(:has([popover] [data-slot][aria-invalid="true"]))',
        declarations: [
          ["border-color", "var(--destructive)"],
          ["box-shadow", "0 0 0 var(--ui-field-ring) var(--ui-invalid-ring)"],
        ],
      },
    ],
  },
  {
    selector:
      '.ui-toolbar .ui-field-group:has([data-slot="input-group-control"]:focus-visible):not( :has([popover] [data-slot="input-group-control"]:focus-visible) )',
    declarations: [["box-shadow", "inset 0 0 0 var(--ui-field-ring) var(--ui-field-focus)"]],
  },
  {
    selector: '[data-slot="combobox-content"] > [data-slot="input-group"]',
    declarations: [
      ["border-color", "var(--ui-combobox-search-border)"],
      ["background-color", "var(--ui-field)"],
    ],
  },
  {
    selector: ".ui-entry",
    declarations: [
      ["padding-inline", "var(--ui-field-gutter)"],
      ["background-color", "var(--ui-field)"],
    ],
    children: [
      {
        selector: '&:hover:not(:focus-visible, :disabled, [aria-invalid="true"])',
        declarations: [["border-color", "var(--ui-field-hover)"]],
      },
      {
        selector: "&::placeholder",
        declarations: [["color", "var(--ui-placeholder)"]],
      },
    ],
  },
  {
    selector: ".ui-entry, .ui-picker",
    declarations: [],
    children: [
      {
        selector: '&[aria-invalid="true"]',
        declarations: [
          ["border-color", "var(--destructive)"],
          ["box-shadow", "0 0 0 var(--ui-field-ring) var(--ui-invalid-ring)"],
        ],
      },
    ],
  },
  {
    selector:
      ':is(.ui-entry, .ui-picker)[aria-invalid="true"]:not( [data-slot="input-group-control"] ):focus-visible, .ui-field-group:has(> [data-slot="input-group-control"][aria-invalid="true"]:focus-visible)',
    declarations: [
      ["outline", "var(--ui-focus-width) solid var(--ui-field-focus)"],
      ["outline-offset", "var(--ui-focus-offset)"],
    ],
  },
  {
    selector: ".ui-field > .ui-field",
    declarations: [["height", "100%"]],
  },
  {
    selector: '.ui-field:has(> [data-align="inline-start"]) > input',
    declarations: [["padding-inline-start", "var(--ui-field-gap)"]],
  },
  {
    selector: '.ui-field:has(> [data-align="inline-end"]) > input',
    declarations: [["padding-inline-end", "var(--ui-field-gap)"]],
  },
  {
    selector: '[data-slot="input-group-addon"], .ui-composer',
    declarations: [["--toolbar-control-height", "initial"]],
  },
  {
    selector: ".ui-field-text",
    declarations: [["font-size", "var(--ui-field-text, var(--ui-text))"]],
  },
  {
    condition: "@media (pointer: coarse) and (hover: none)",
    rules: [
      {
        selector: ":is(input, textarea).ui-field-text:read-write",
        declarations: [["font-size", "max(1rem, var(--ui-field-text, var(--ui-text)))"]],
      },
      {
        selector: "input.ui-entry:read-write, .ui-field-group:has(> input:read-write)",
        declarations: [["min-height", "2rem"]],
      },
    ],
  },
  {
    selector: ".ui-composer",
    declarations: [
      ["height", "auto"],
      ["display", "flex"],
      ["min-width", "0"],
      ["align-items", "center"],
      ["gap", "var(--ui-space-inline)"],
      ["background", "var(--ui-composer-surface)"],
      ["border-radius", "var(--ui-composer-radius)"],
      ["padding", "var(--ui-composer-gutter)"],
      ["box-shadow", "inset 0 0 0 var(--ui-content-border-width) var(--input)"],
    ],
    children: [
      {
        selector:
          "& > :where(.ui-button, .ui-field):not(.ui-control-xs, .ui-control-sm, .ui-control-lg)",
        declarations: [["--control-height", "inherit"]],
      },
      {
        selector: "& .ui-field-text",
        declarations: [["font-size", "var(--ui-chat-text)"]],
      },
      {
        selector: "&:focus-within",
        declarations: [["box-shadow", "inset 0 0 0 var(--ui-focus-width) var(--ring)"]],
      },
      {
        selector: '& .ui-button[type="submit"]',
        declarations: [
          ["--ui-action", "var(--primary)"],
          ["--ui-action-fg", "var(--primary-foreground)"],
          ["--ui-action-hover", "var(--primary-hover)"],
          ["--ui-action-active", "var(--primary-active)"],
        ],
      },
    ],
  },
] satisfies readonly RuleTree[]

export const componentTransitions = [
  {
    condition: "@media (prefers-reduced-motion: no-preference)",
    rules: [
      {
        selector: ".ui-menu:not(.ui-submenu)",
        declarations: [
          [
            "transition",
            "opacity var(--ui-overlay-duration) var(--ui-ease-overlay), scale var(--ui-overlay-duration) var(--ui-ease-overlay)",
          ],
        ],
        children: [
          {
            selector: "&:is([data-starting-style], [data-ending-style])",
            declarations: [
              ["opacity", "0"],
              ["scale", "0.98"],
            ],
          },
        ],
      },
    ],
  },
  {
    selector: ".ui-switch",
    declarations: [
      ["--_switch-track", "18px"],
      ["--_switch-inset", "1px"],
      ["--_switch-width", "32px"],
      ["--_switch-travel", "calc(var(--_switch-width) - var(--_switch-track))"],
      ["width", "var(--_switch-width)"],
      ["height", "var(--_switch-track)"],
      [
        "background-color",
        "light-dark(\n      var(--input),\n      color-mix(in oklab, var(--foreground) 25%, transparent)\n    )",
      ],
      ["transition", "background-color var(--ui-feedback-duration) var(--ui-ease-feedback)"],
    ],
    children: [
      {
        selector: '&[data-size="sm"]',
        declarations: [
          ["--_switch-track", "14px"],
          ["--_switch-width", "24px"],
        ],
      },
      {
        selector: "&[data-checked]",
        declarations: [["background-color", "var(--primary)"]],
      },
      {
        selector: "&[data-disabled]",
        declarations: [["opacity", "0.5"]],
      },
      {
        selector: '& [data-slot="switch-thumb"]',
        declarations: [
          ["position", "absolute"],
          ["inset-inline-start", "var(--_switch-inset)"],
          ["height", "calc(var(--_switch-track) - 2 * var(--_switch-inset))"],
          ["aspect-ratio", "1"],
          ["background-color", "var(--ui-switch-thumb, #fff)"],
          ["box-shadow", "var(--control-shadow)"],
          ["transition", "translate var(--ui-feedback-duration) var(--ui-ease-feedback)"],
        ],
      },
      {
        selector: '&[data-checked] [data-slot="switch-thumb"]',
        declarations: [
          ["translate", "var(--_switch-travel)"],
          ["background-color", "var(--ui-switch-thumb-checked, var(--ui-switch-thumb, #fff))"],
        ],
        children: [
          {
            selector: "&:dir(rtl)",
            declarations: [["translate", "calc(-1 * var(--_switch-travel))"]],
          },
        ],
      },
    ],
  },
] satisfies readonly RuleTree[]

export const disabledControlStates = [
  {
    selector:
      ':is(.ui-entry, .ui-picker, .ui-button, .ui-tab):is( :disabled, [aria-disabled="true"], [data-disabled] ), .ui-field-group:has(> [data-slot="input-group-control"]:disabled)',
    declarations: [["color", "var(--ui-disabled-fg)"]],
    children: [
      {
        selector:
          '&:not( .ui-link, .ui-ghost, .ui-tab, [data-active], [aria-pressed="true"], [data-slot="input-group-control"] )',
        declarations: [["background-color", "var(--ui-disabled-bg)"]],
        children: [
          {
            selector: '&:not([aria-invalid="true"], :has(> [aria-invalid="true"]))',
            declarations: [
              ["border-color", "var(--ui-disabled-border)"],
              ["box-shadow", "none"],
            ],
          },
        ],
      },
    ],
  },
  {
    selector:
      ':is(.ui-picker:disabled, [data-slot="native-select-wrapper"]:has(> :disabled))::after',
    declarations: [["box-shadow", "none"]],
  },
] satisfies readonly RuleTree[]

const itemPair =
  '[data-slot="item-content"]:has(> [data-slot="item-title"] + [data-slot="item-description"]) > :is([data-slot="item-title"], [data-slot="item-description"])'

export const controlTypography = [
  {
    selector:
      ':where( .ui-button, .ui-toolbar-item, .ui-toggle, .ui-tab, .ui-field, .ui-field-text, .ui-badge, .ui-menu, .ui-menu-item, .ui-compact-row, button[data-slot], input[data-slot], label[data-slot], [role="button"][data-slot], [data-slot="button-group-text"], [data-slot="field-label"], [data-slot="label"], [data-slot="navigation-menu-link"], [data-slot="pagination-ellipsis"], [data-slot="breadcrumb-item"], [data-slot="sidebar-group-label"], [data-slot="sidebar-menu-badge"], [data-sidebar="menu-item"], [data-sidebar="menu-button"], [data-sidebar="menu-sub-button"], [data-slot="combobox-chips"], [data-slot="input-otp-slot"], [data-slot="questionnaire-choice"], [cmdk-group-heading] )',
    declarations: [],
    children: [
      {
        // A title/description pair keeps the item recipe's tighter leading inside control rows.
        selector: `&, & *:not(${itemPair}, ${itemPair} *)`,
        declarations: [
          ["--tw-leading", "var(--leading-normal)"],
          ["line-height", "var(--leading-normal)"],
        ],
      },
    ],
  },
  {
    selector:
      ':is(label.ui-compact-row, [data-slot="field-label"]) :is([data-slot="checkbox"], [data-slot="radio-group-item"], [data-slot="switch"])::after',
    declarations: [["inset", "0"]],
  },
] satisfies readonly RuleTree[]
