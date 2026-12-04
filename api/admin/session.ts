import type { VercelRequest, VercelResponse } from "../_lib/vercel.js";
import { isAdmin } from "../_lib/auth.js";
import { methodNotAllowed, sendJson } from "../_lib/http.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);
  return sendJson(res, 200, { authenticated: await isAdmin(req) });
}
