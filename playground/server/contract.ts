import * as v from "valibot";

export const endpoint = "/api/project-work";
export const choicesEndpoint = `${endpoint}/assignees`;
export const accessEndpoint = `${endpoint}/access`;
export const scopes = ["work", "empty", "denied"] as const;
export type Scope = (typeof scopes)[number];
export const sortFields = ["reference", "name", "status"] as const;
export const effortOperators = ["between", "not-between"] as const;
const identityOperators = ["is", "is-not"] as const;
const presenceOperators = ["empty", "not-empty"] as const;
export const assigneeOperators = [...identityOperators, ...presenceOperators];
export const assigneeIds = ["ada", "grace"] as const;

const sort = v.strictObject({ id: v.picklist(sortFields), desc: v.boolean() });
const finite = v.pipe(v.number(), v.finite());
const clauses = v.union([
  v.strictObject({ fieldId: v.literal("effort"), operator: v.picklist(effortOperators),
    value: v.pipe(v.strictTuple([finite, finite]), v.check(([low, high]) => low <= high)) }),
  v.strictObject({ fieldId: v.literal("assignee"), operator: v.picklist(identityOperators), value: v.picklist(assigneeIds) }),
  v.strictObject({ fieldId: v.literal("assignee"), operator: v.picklist(presenceOperators) }),
]);

const search = v.pipe(v.string(), v.trim(), v.toLowerCase(), v.maxLength(100));
const count = v.pipe(v.number(), v.safeInteger(), v.minValue(0));
const pagination = v.strictObject({ pageIndex: count, pageSize: v.picklist([10, 25, 50, 100]) });
export const accessSchema = v.strictObject({ scope: v.picklist(scopes) });
export const choicesSchema = v.strictObject({ search });
export const requestSchema = v.strictObject({
  search,
  builder: v.strictObject({ join: v.picklist(["all", "any"]), rules: v.pipe(v.array(clauses), v.maxLength(20)) }),
  sorting: v.pipe(v.array(sort), v.maxLength(sortFields.length),
    v.check((rules) => new Set(rules.map(({ id }) => id)).size === rules.length)),
  pagination,
});

export type WorkRequest = v.InferOutput<typeof requestSchema>;
const id = v.pipe(v.string(), v.nonEmpty(), v.check((value) => Boolean(value.trim())));
const work = v.object({ id, name: v.string(), status: v.string(), updated: v.string(),
  effort: v.optional(finite), assignee: v.optional(v.picklist(assigneeIds)) });
export const pageSchema = v.pipe(v.object({ rows: v.array(work), rowCount: count, pagination, sourceHasRows: v.boolean() }),
  v.check(({ rows, rowCount, pagination: { pageIndex, pageSize }, sourceHasRows }) =>
    pageIndex <= Math.max(0, Math.ceil(rowCount / pageSize) - 1)
    && rows.length === Math.min(pageSize, rowCount - pageIndex * pageSize)
    && new Set(rows.map((row) => row.id)).size === rows.length
    && (sourceHasRows || rowCount === 0)));
export const choicePageSchema = v.object({ items: v.array(v.object({ id: v.picklist(assigneeIds), label: v.string() })) });

export type ServerWork = v.InferOutput<typeof work>;
export type WorkPage = v.InferOutput<typeof pageSchema>;
