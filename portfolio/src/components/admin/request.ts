export async function adminRequest<T = { ok: true }>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, options);
  const body = await response.json().catch(() => null);
  if (!response.ok || !body) {
    const fields = (Object.values(body?.fieldErrors ?? {}) as string[]).join(' ');
    throw new Error(fields || body?.error || 'The request failed. Please try again.');
  }
  return body as T;
}

export function adminSave<T = { ok: true }>(url: string, data: unknown) {
  return adminRequest<T>(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}
