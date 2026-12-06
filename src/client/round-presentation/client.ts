import type { HideResult } from '../../shared/daily-round/contracts.ts';

export async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  if (!response.ok) {
    const message = await response.json().catch(() => null) as { error?: string } | null;
    throw new Error(message?.error ?? 'The connection dropped. Try again.');
  }
  return response.json() as Promise<T>;
}

export function readGuestHide(key: string): HideResult | null {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) as HideResult : null;
  } catch {
    return null;
  }
}

export function saveGuestHide(key: string, result: HideResult) {
  try {
    localStorage.setItem(key, JSON.stringify(result));
  } catch {
    // The result remains visible when the Reddit webview limits browser storage.
  }
}
