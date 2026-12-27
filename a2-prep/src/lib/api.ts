"use client";

/** status 0: no internet, or the backend is not running. */
export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) { super(message); this.status = status; }
}
export async function api<T>(path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/${path}`, body === undefined ? { cache: "no-store" } : { method: "POST", headers: { "content-type": "application/json", "x-a2": "1" }, body: JSON.stringify(body) });
  } catch {
    throw new ApiError(0, "No internet connection. Please try again.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || data === null) throw new ApiError(res.ok ? 0 : res.status, data?.error ?? "The server can't be reached right now. Please try again soon.");
  return data as T;
}
export const errorText = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong");
