import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { defaults } from "./config.js";
import type { Config } from "./config.js";
import { presets } from "./data.js";
import { Playground } from "./playground.js";

type ArgTypes = NonNullable<Meta<Config>["argTypes"]>;
const setup = "1. Start with the table";
const find = "2. Find and sort records";
const actions = "3. Display and act on records";
const simulation = "4. Simulate app behavior";
const onlyStyled = { arg: "renderer", eq: "styled" };

function select<K extends keyof Config>(category: string, name: string, description: string, labels: Record<Extract<Config[K], string>, string>) {
  return { name, description, options: Object.keys(labels), control: { type: "select" as const, labels }, table: { category } };
}

function toggle(category: string, name: string, description: string) {
  return { name, description, control: "boolean" as const, table: { category } };
}

const argTypes = {
  mode: select<"mode">(setup, "Data mode", "Filter the full dataset in the browser, or request pages from a browser-only simulation.", { client: "Client data", server: "Server simulation" }),
  dataset: select<"dataset">(setup, "Sample records", "Choose the synthetic records to load.", { full: "Project work · 48 records", compact: "Compact · 6 records", edge: "Missing values · 9 records", empty: "Empty dataset" }),
  renderer: select<"renderer">(setup, "Renderer", "Use the styled HeroUI table or a small native HTML example of the headless controller.", { styled: "HeroUI", headless: "Native HTML" }),
  locale: select<"locale">(setup, "Table language", "Changes HeroUI table labels and direction. Sample records stay in English.", { en: "English", "ar-EG": "Arabic · right to left", "fr-FR": "French · English fallback" }),
  presets: {
    name: "Quick filters", description: "On narrow tables, tabs fill a row and search grows alongside choice and date fields. Turn off a quick filter to make its field available in the rule builder.",
    options: presets.map(({ id }) => id), control: { type: "check", labels: Object.fromEntries(presets.map(({ id, label }) => [id, label])) },
    table: { category: find }, if: onlyStyled,
  },
  filters: { ...toggle(find, "Filter builder", "Show rules for fields outside quick filters. On phones, Filters opens the first picker directly. Use + Filter for additional rules."), if: onlyStyled },
  sort: select<"sort">(find, "Sorting", "On phones, Sort opens a sheet. Change field replaces a single sort; + Add sort appends another. Shift-click headers in the HTML example.", { off: "Off", single: "Single column", multi: "Multiple columns" }),
  pagination: { ...toggle(find, "Client pagination", "Show pages for client data. Server simulation always uses paging."), if: { arg: "mode", eq: "client" } },
  settings: toggle(actions, "Table settings", "Open Settings in a sheet on phones or a popover on desktop. The HTML example offers column visibility."),
  gallery: { ...toggle(actions, "Gallery", "Settings → Layout offers Table, Gallery and Auto. Auto is the default and shows cards below 640 px. Client data uses one manual choice at all widths. Server simulation remembers separate narrow and wide choices until reload."), if: onlyStyled },
  customCells: { ...toggle(actions, "Custom cells", "Use the example's custom cell and date formatting."), if: onlyStyled },
  refreshEffect: { ...select<"refreshEffect">(actions, "Retained row treatment", "Fades the content inside data cells during refresh. To preview it, set Results state to Hold tab refresh. Pulse uses steady dimming if your system requests reduced motion.", {
    dim: "Dim", pulse: "Pulse", none: "None",
  }), if: onlyStyled },
  selection: select<"selection">(actions, "Row selection", "Choose which rows can be selected.", { eligible: "Exclude blocked rows", all: "All rows", none: "No rows eligible", off: "Off" }),
  details: { ...toggle(actions, "Record details", "Show Open in rowActions for the app-owned drawer."), if: onlyStyled },
  toolbarActions: { ...toggle(actions, "Toolbar actions", "Show the example action that restores the sample records."), if: onlyStyled },
  rowActions: { ...toggle(actions, "Replace", "Show the independent Replace button in rowActions."), if: onlyStyled },
  bulkActions: { ...toggle(actions, "Bulk actions", "Select rows and open Actions to review the selection. The × beside Actions clears it."), if: onlyStyled },
  policy: select<"policy">(simulation, "Query updates", "Try accepted or rejected changes. Controller-owned queries are client-only; server simulation accepts them instead.", { accept: "App accepts changes", reject: "App rejects changes", local: "Controller owns query (client only)" }),
  startingSearch: { ...select<"startingSearch">(simulation, "Starting search", "Seed a zero-match search on a fresh query. Requires the Search work quick filter.", { none: "None", "no-matches": "No matches" }), if: onlyStyled },
  recovery: select<"recovery">(simulation, "Results state", "Override normal loading to inspect retries, retained rows, or loss of access.", {
    ready: "Normal behavior", loading: "Initial loading", error: "Initial error", refreshing: "Refresh current results", "tab-refresh": "Hold tab refresh",
    "refresh-error": "Refresh failed", obsolete: "Retain previous results", "obsolete-error": "Update failed · retain previous results", denied: "Access revoked",
  }),
  responses: { ...select<"responses">(simulation, "Server responses", "Success after five seconds, fail the first attempt for each request, or show fresh results immediately.", {
    delayed: "Delayed success", "fail-once": "Fail before retry", immediate: "Immediate success",
  }), if: { arg: "mode", eq: "server" } },
  directory: { ...select<"directory">(simulation, "Assignee choices", "Simulate the async picker in Filters → Assignee → is.", { normal: "Paged results", slow: "Slow response", fail: "Fail until changed", empty: "No choices", race: "Out-of-order responses" }), if: onlyStyled },
} satisfies ArgTypes;

const meta = {
  title: "Playground",
  args: defaults,
  argTypes,
  parameters: { controls: { expanded: true, disableSaveFromUI: true, exclude: ["args", "restore", "resetArgs"] } },
  render: function WorkspaceStory(_visibleArgs, { unmappedArgs }) {
    const [, updateArgs, resetArgs] = useArgs<Config>();
    // Conditional Controls hide irrelevant inputs without discarding their configuration.
    return <Playground args={unmappedArgs} restore={() => updateArgs({ recovery: "ready" })} resetArgs={resetArgs} />;
  },
} satisfies Meta<Config>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Workspace: Story = {};
