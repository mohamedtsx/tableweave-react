import { hashKey, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { TableweaveQuery } from "tableweave";
import type { TableRecovery } from "tableweave/heroui";
import { fetchWorkPage, toWorkRequest } from "./api.js";
import type { WorkPage, WorkRequest } from "./contract.js";

export const scopeKey = (generation: number) => ["project-work", generation] as const;
const pageKey = (generation: number, request: WorkRequest) => [...scopeKey(generation), request] as const;

export function useWorkPage(generation: number, query: TableweaveQuery, setQuery: Dispatch<SetStateAction<TableweaveQuery>>, onDenied: () => void) {
  const client = useQueryClient();
  const [lastGood, setLastGood] = useState<{ key: string; page: WorkPage }>();
  const request = useMemo(() => toWorkRequest(query), [query]);
  if (!request) throw new Error("Expected a validated Project Work query.");
  const key = pageKey(generation, request);
  const requestId = hashKey(key);
  const result = useQuery({
    queryKey: key,
    queryFn: ({ queryKey: [, , request], signal }) => fetchWorkPage(request, signal, onDenied),
    retry: false,
    staleTime: 15_000,
  });
  const current = result.data;
  useEffect(() => {
    // Ignore an effect for a scope whose cache was already purged.
    if (!current || !client.getQueryState(pageKey(generation, request))) return;
    setLastGood((last) => last?.key === requestId && last.page === current ? last : { key: requestId, page: current });
    if (current.pagination.pageIndex === request.pagination.pageIndex) return;
    client.setQueryData(pageKey(generation, { ...request, pagination: current.pagination }), current);
    setQuery((latest) => latest === query ? { ...latest, pagination: current.pagination } : latest);
  }, [current, request, requestId, query, client, generation, setQuery]);

  // Retain a same-scope snapshot during a different-key failure as well as pending.
  const page = current ?? lastGood?.page;
  const obsolete = !current && Boolean(lastGood && lastGood.key !== requestId);
  const retry = { label: "Retry", onPress: () => { void result.refetch(); } };
  let recovery: TableRecovery | undefined;
  if (result.isError) recovery = page ? { kind: "refresh-error", obsolete, action: retry } : { kind: "error", action: retry };
  else if (result.isFetching || result.isPending) recovery = page ? { kind: "refreshing", obsolete } : { kind: "loading" };
  else if (page?.rowCount === 0) recovery = { kind: page.sourceHasRows ? "no-results" : "empty" };

  return { page, recovery };
}
