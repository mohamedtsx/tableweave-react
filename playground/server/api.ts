import type { TableweaveQuery } from "tableweave";
import { parse, safeParse } from "valibot";
import { accessEndpoint, choicePageSchema, choicesEndpoint, endpoint, pageSchema, requestSchema } from "./contract.js";
import type { Scope, WorkRequest } from "./contract.js";

export function toWorkRequest(query: TableweaveQuery): WorkRequest | undefined {
  const rules = [...new Set(query.builder.rules.map(({ fieldId, operator, value }) => JSON.stringify({ fieldId, operator, value })))].sort();
  const result = safeParse(requestSchema, {
    search: query.presets.search ?? "",
    builder: { join: rules.length < 2 ? "all" : query.builder.join, rules: rules.map((rule) => JSON.parse(rule)) },
    sorting: query.sorting,
    pagination: query.pagination,
  });
  if (result.success) return result.output;
}

async function post(path: string, body: unknown, signal?: AbortSignal, onDenied?: () => void): Promise<unknown> {
  const response = await fetch(path, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal,
  });
  if (!signal?.aborted && (response.status === 401 || response.status === 403)) onDenied?.();
  if (!response.ok) throw new Error(`Project Work request failed (${response.status}).`);
  return response.json();
}

export async function fetchWorkPage(request: WorkRequest, signal: AbortSignal, onDenied: () => void) {
  const page = parse(pageSchema, await post(endpoint, request, signal, onDenied));
  const { pageIndex, pageSize } = request.pagination;
  const last = Math.max(0, Math.ceil(page.rowCount / pageSize) - 1);
  if (page.pagination.pageSize !== pageSize || page.pagination.pageIndex !== Math.min(pageIndex, last)) {
    throw new Error("Project Work returned the wrong page.");
  }
  return page;
}

export async function fetchAssignees(search: string, signal: AbortSignal, onDenied: () => void) {
  return parse(choicePageSchema, await post(choicesEndpoint, { search }, signal, onDenied));
}

export async function setDemoScope(scope: Scope) {
  await post(accessEndpoint, { scope });
}
