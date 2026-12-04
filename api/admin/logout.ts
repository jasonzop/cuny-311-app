import type { VercelRequest, VercelResponse } from "../_lib/vercel";
import { clearSessionCookie } from "../_lib/auth";
import {
  methodNotAllowed,
  requestOriginIsValid,
  sendJson,
} from "../_lib/http";

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);
  if (!requestOriginIsValid(req)) {
    return sendJson(res, 403, { error: "Invalid request origin." });
  }
  clearSessionCookie(res);
  return sendJson(res, 200, { authenticated: false });
}
