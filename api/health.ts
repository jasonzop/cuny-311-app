import type { VercelRequest, VercelResponse } from "./_lib/vercel.js";
import { methodNotAllowed, sendJson } from "./_lib/http.js";

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);
  return sendJson(res, 200, { status: "ok", service: "cuny-campus-requests" });
}
