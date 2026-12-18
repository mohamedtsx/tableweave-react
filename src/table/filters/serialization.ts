import type { BuilderQuery, FilterRule, FilterValue } from "./types.js";

type Criterion = Omit<FilterRule, "id">;
export type SerializedBuilder = { join: BuilderQuery["join"]; ids: string[]; rules: Criterion[] };

/** Split editor identities from criteria for storage. Encode the result with your router or JSON. */
export function serializeBuilder({ join, rules }: BuilderQuery): SerializedBuilder {
  return {
    join,
    ids: rules.map(rule => rule.id),
    rules: rules.map(({ fieldId, operator, value }) =>
      value === undefined ? { fieldId, operator } : { fieldId, operator, value }),
  };
}

const nonblank = (value: unknown): value is string => typeof value === "string" && !!value.trim();
function record(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== "object") return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function operand(value: unknown, depth = 0): value is FilterValue {
  if (value === null || typeof value === "string" || typeof value === "boolean") return true;
  if (typeof value === "number") return Number.isFinite(value);
  // Bound recursion even for cyclic input or deeply nested JSON.
  if (depth >= 64) return false;
  if (Array.isArray(value)) {
    for (const item of value) if (!operand(item, depth + 1)) return false;
    return true;
  }
  return record(value) && Object.values(value).every(item => operand(item, depth + 1));
}

/** Restore a decoded payload or return undefined. The app owns field and operator policy. */
export function deserializeBuilder(
  input: unknown,
  { validateRule }: { validateRule?: (rule: Readonly<Criterion>, index: number) => boolean } = {},
): BuilderQuery | undefined {
  if (!record(input) || Object.keys(input).some(key => !["join", "ids", "rules"].includes(key))) return;
  const { join, ids, rules } = input;
  if ((join !== "all" && join !== "any") || !Array.isArray(ids) || !Array.isArray(rules) || ids.length !== rules.length) return;
  const seen = new Set<string>();
  const restored: FilterRule[] = [];
  for (const [index, rule] of rules.entries()) {
    const id = ids[index];
    if (!nonblank(id) || seen.has(id) || !record(rule)) return;
    if (Object.keys(rule).some(key => !["fieldId", "operator", "value"].includes(key))) return;
    const { fieldId, operator, value } = rule;
    if (!nonblank(fieldId) || !nonblank(operator)) return;
    const criterion: Criterion = { fieldId, operator };
    if (Object.hasOwn(rule, "value")) {
      if (!operand(value)) return;
      criterion.value = value;
    }
    if (validateRule && !validateRule(criterion, index)) return;
    seen.add(id);
    restored.push({ ...criterion, id });
  }
  return { join, rules: restored };
}
