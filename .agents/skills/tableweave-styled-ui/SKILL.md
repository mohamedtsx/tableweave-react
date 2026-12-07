---
name: tableweave-styled-ui
description: Implement or review styled Tableweave controls and layout against the reviewed Figma design using HeroUI v3, including pickers, value editor popovers, table recovery, keyboard interaction, focus, and narrow layouts.
---

# Carry the reviewed design into the styled entry

1. Select the exact specimen and state in the [design handoff](../../../docs/design.md). Use the Figma design-to-code skill when reading design context, and the Figma plugin skill when using its editing API. A design-to-code task does not authorize changing the design file.
2. Read the [behavior contract](../../../docs/behavior.md) for what opens, when edits commit, and what changes on dismissal. Inspect existing project controls first. Load the `heroui-react` skill and check official HeroUI v3 React docs for the installed component and tokens before composing; do not use v2 or React Native examples.
3. Follow the [source layout](../../../docs/architecture.md#source-layout). Reuse the shared ComboBox, value editor Popover, and typed Icon where they fit. Let the primitives own expected keyboard and focus behavior. Keep editor content and accepted query state with their respective owners; don't put fetching or query commits inside a generic picker or overlay shell.
4. Check named controls, open/active states independently of color, keyboard navigation, Escape and focus return, and covered controls in the tab order. Compare the retained desktop state with the reference and check a narrow viewport separately. If functionality and visuals disagree with the contract, record the deviation, don't silently change the behavior.

Use the [verification skill](../tableweave-verification/SKILL.md) to choose browser and accessibility checks. No new renderer, private component clone, or consumer patch to fix a visual mismatch.
