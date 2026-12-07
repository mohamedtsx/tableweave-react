import type { IncomingMessage, ServerResponse } from "node:http";
import { safeParse } from "valibot";
import { accessEndpoint, accessSchema, assigneeIds, choicesEndpoint, choicesSchema, requestSchema } from "./contract.js";
import type { ServerWork, WorkPage, WorkRequest } from "./contract.js";

const names = ["Design review", "Documentation update", "Release checklist"];
const statuses = ["Ready", "Blocked"];
const records = Array.from({ length: 57 }, (_, index): ServerWork => ({
  id: `SW-${String(index + 1).padStart(3, "0")}`,
  name: names[index % names.length],
  status: statuses[index % statuses.length],
  updated: "Nov 29, 2026",
  effort: index % 5 === 4 ? undefined : index % 5,
  assignee: index % 3 === 2 ? undefined : assigneeIds[index % 3],
}));
const options = [{ id: assigneeIds[0], label: "Ada" }, { id: assigneeIds[1], label: "Grace" }];
const noRecords: ServerWork[] = [];
const collator = new Intl.Collator("en");

function matches(row: ServerWork, rule: WorkRequest["builder"]["rules"][number]) {
  if (rule.fieldId === "effort") {
    const [low, high] = rule.value;
    return row.effort !== undefined && (row.effort >= low && row.effort <= high) === (rule.operator === "between");
  }
  if (!("value" in rule)) return (row.assignee === undefined) === (rule.operator === "empty");
  return row.assignee !== undefined && (row.assignee === rule.value) === (rule.operator === "is");
}

function readPage(source: ServerWork[], { search, builder, sorting, pagination: { pageIndex, pageSize } }: WorkRequest): WorkPage {
  const matching = source.filter((row) => row.name.toLowerCase().includes(search) && (!builder.rules.length || (builder.join === "all"
    ? builder.rules.every((rule) => matches(row, rule)) : builder.rules.some((rule) => matches(row, rule)))));
  matching.sort((left, right) => {
    for (const { id, desc } of sorting) {
      const field = id === "reference" ? "id" : id;
      const order = collator.compare(left[field], right[field]);
      if (order) return desc ? -order : order;
    }
    return collator.compare(left.id, right.id);
  });
  const index = Math.min(pageIndex, Math.max(0, Math.ceil(matching.length / pageSize) - 1));
  const offset = index * pageSize;
  return { rows: matching.slice(offset, offset + pageSize), rowCount: matching.length,
    pagination: { pageIndex: index, pageSize }, sourceHasRows: source.length > 0 };
}

function send(response: ServerResponse, status: number, data: object) {
  response.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  response.end(JSON.stringify(data));
}

export async function projectWorkRoute(path: string, request: IncomingMessage, response: ServerResponse) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return send(response, 405, { error: "Use POST for Project Work queries." });
  }
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers["content-type"] ?? "")) {
    return send(response, 415, { error: "Send a JSON query." });
  }

  // This cookie selects public synthetic data only. A deployed app resolves its own trusted session here.
  const scope = /(?:^|;\s*)tw-project-scope=([^;]*)/.exec(request.headers.cookie ?? "")?.[1] ?? "work";
  if (path !== accessEndpoint && scope !== "work" && scope !== "empty") {
    return send(response, 403, { error: "Project Work access ended." });
  }

  const chunks: Buffer[] = [];
  let size = 0;
  let input: unknown;
  try {
    for await (const chunk of request.iterator({ destroyOnReturn: false }) as AsyncIterable<Buffer>) {
      size += chunk.length;
      if (size > 4096) {
        response.setHeader("Connection", "close");
        return send(response, 413, { error: "Query is too large." });
      }
      chunks.push(chunk);
    }
    input = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    if (!response.destroyed) send(response, 400, { error: "Malformed JSON query." });
    return;
  }
  if (path === accessEndpoint) {
    const parsed = safeParse(accessSchema, input);
    if (!parsed.success) return send(response, 400, { error: "Invalid demo scope." });
    response.setHeader("Set-Cookie", `tw-project-scope=${parsed.output.scope}; Path=/api/project-work; HttpOnly; SameSite=Strict`);
    return send(response, 200, {});
  }
  if (path === choicesEndpoint) {
    const parsed = safeParse(choicesSchema, input);
    if (!parsed.success) return send(response, 400, { error: "Invalid assignee search." });
    return send(response, 200, { items: scope === "empty" ? [] : options.filter(({ label }) => label.toLowerCase().includes(parsed.output.search)) });
  }
  const parsed = safeParse(requestSchema, input);
  if (!parsed.success) return send(response, 400, { error: "Invalid Project Work query." });
  send(response, 200, readPage(scope === "empty" ? noRecords : records, parsed.output));
}
