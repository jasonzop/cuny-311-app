import type { VercelRequest, VercelResponse } from "@vercel/node";
import { isAdmin } from "../_lib/auth";
import { methodNotAllowed, sendJson } from "../_lib/http";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);
  return sendJson(res, 200, { authenticated: await isAdmin(req) });
}
