import type { VercelRequest, VercelResponse } from "@vercel/node";

export function noStore(res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
}

export function sendJson(
  res: VercelResponse,
  status: number,
  body: Record<string, unknown>,
) {
  noStore(res);
  return res.status(status).json(body);
}

export function methodNotAllowed(res: VercelResponse, methods: string[]) {
  res.setHeader("Allow", methods.join(", "));
  return sendJson(res, 405, { error: "Method not allowed." });
}

export function queryValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export function requestOriginIsValid(req: VercelRequest) {
  const origin = req.headers.origin;
  if (!origin) return true;
  const forwardedHost = req.headers["x-forwarded-host"];
  const host = Array.isArray(forwardedHost)
    ? forwardedHost[0]
    : forwardedHost ?? req.headers.host;
  if (!host) return false;

  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Unexpected server error.";
}
