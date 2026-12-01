import { vi } from "vitest";

/** Replace fetch with one that answers every request with this JSON response. */
export function stubFetch(status: number, body: unknown) {
  const fetch = vi.fn().mockResolvedValue(Response.json(body, { status }));
  vi.stubGlobal("fetch", fetch);
  return fetch;
}
