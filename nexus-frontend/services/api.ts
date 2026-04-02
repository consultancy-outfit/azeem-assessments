const apiRoot = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

async function request<T>(path: string, fallback: T, init?: RequestInit): Promise<T> {
  if (!apiRoot) {
    return fallback;
  }

  try {
    const response = await fetch(`${apiRoot}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
    });

    if (!response.ok) {
      return fallback;
    }

    return (await response.json()) as T;
  } catch {
    return fallback;
  }
}

export { request };
