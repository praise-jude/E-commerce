// Talks to the shop's PHP API, which lives next to the built site: <base>/api/...
const BASE = `${import.meta.env.BASE_URL}api/`;

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export async function api<T>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, headers, ...rest } = init;
  let res: Response;
  try {
    res = await fetch(BASE + path, {
      credentials: 'same-origin',
      ...rest,
      method: rest.method ?? (json !== undefined ? 'POST' : 'GET'),
      headers: { ...(json !== undefined ? { 'Content-Type': 'application/json' } : {}), 'X-Vortex': '1', ...headers },
      body: json !== undefined ? JSON.stringify(json) : rest.body,
    });
  } catch {
    throw new ApiError('No connection. Check your internet and try again.', 0);
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) window.dispatchEvent(new Event('vortex:signed-out'));
  if (!res.ok) throw new ApiError(data.error || `Something went wrong (${res.status}). Please try again.`, res.status);
  return data as T;
}

// Small helpers for things kept in this browser only.
export function load<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
export function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: the shop still works, it just won't remember */
  }
}
