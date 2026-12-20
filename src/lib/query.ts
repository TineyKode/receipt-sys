export function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export function listHref(query: string, status: string): string {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (status && status !== "all") params.set("status", status);
  const search = params.toString();
  return search ? `/?${search}` : "/";
}

export function exportHref(query: string, status: string): string {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (status && status !== "all") params.set("status", status);
  const search = params.toString();
  return search ? `/export?${search}` : "/export";
}
