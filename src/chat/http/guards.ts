export const MAX_BODY_BYTES = 2_048;

export function isSameOrigin({ headers, url }: Request) {
  const origin = headers.get("origin");
  const host =
    headers.get("x-forwarded-host") ?? headers.get("host") ?? new URL(url).host;
  const site = headers.get("sec-fetch-site");
  if (!origin || (site && site !== "same-origin")) return false;

  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function isJson({ headers }: Request) {
  const type = headers.get("content-type")?.split(";")[0].trim().toLowerCase();

  return type === "application/json";
}

export function visitorKey({ headers }: Request) {
  return (
    headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    headers.get("x-real-ip") ||
    "anonymous"
  );
}

/** Stops reading at the cap, whatever Content-Length says. Null when too large. */
export async function readBody(request: Request): Promise<string | null> {
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) {
    return null;
  }
  const reader = request.body?.getReader();
  if (!reader) return "";

  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
}
