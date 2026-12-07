import { useId } from "react";
import type { FilterRule, TableweaveBuilder } from "tableweave";
import type { RecordRow } from "./data.js";

const samples = [
  ["Text", { fieldId: "id", operator: "contains", value: "TW-00" }],
  ["Number", { fieldId: "effort", operator: "eq", value: 0 }],
  ["Number range", { fieldId: "effort", operator: "between", value: [0, 5] }],
  ["Single choice", { fieldId: "team", operator: "is", value: "design" }],
  ["Multiple choice", { fieldId: "labels", operator: "any-of", value: ["design", "platform"] }],
  ["Boolean", { fieldId: "urgent", operator: "is", value: false }],
  ["Date", { fieldId: "due", operator: "on", value: "2026-11-04" }],
  ["Date range", { fieldId: "due", operator: "between", value: ["2026-11-01", "2026-11-05"] }],
  ["Relative date", { fieldId: "due", operator: "relative", value: "this-week" }],
  ["Async entity", { fieldId: "assignee", operator: "is", value: "person-0" }],
  ["Custom", { fieldId: "code", operator: "prefix", value: "DE" }],
  ["No operand", { fieldId: "due", operator: "empty" }],
] as const satisfies readonly (readonly [string, Omit<FilterRule, "id">])[];

export function EditorControl({ builder }: { builder: TableweaveBuilder<RecordRow> }) {
  const id = useId();
  const available = samples.filter(([, sample]) => builder.fields.some((field) => field.id === sample.fieldId
    && field.operators.some((operator) => operator.id === sample.operator)));
  return <label className="lab-field"><span>Add filter rule</span><select value="" disabled={!available.length} onChange={(event) => {
    const picked = available.find(([name]) => name === event.currentTarget.value);
    if (!picked) return;
    let index = builder.query.rules.length;
    while (builder.query.rules.some((rule) => rule.id === `${id}-${index}`)) index++;
    builder.apply({ ...builder.query, rules: [...builder.query.rules, { ...picked[1], id: `${id}-${index}` }] });
  }}><option value="">Choose an editor type</option>
    {available.map(([label]) => <option key={label}>{label}</option>)}
  </select></label>;
}
