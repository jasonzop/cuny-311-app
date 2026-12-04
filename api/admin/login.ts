import type { VercelRequest, VercelResponse } from "../_lib/vercel.js";
import {
  createAdminSession,
  credentialsAreValid,
  setSessionCookie,
} from "../_lib/auth.js";
import {
  errorMessage,
  methodNotAllowed,
  requestOriginIsValid,
  sendJson,
} from "../_lib/http.js";
import { adminLoginSchema } from "../_lib/validation.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);
  if (!requestOriginIsValid(req)) {
    return sendJson(res, 403, { error: "Invalid request origin." });
  }

  const parsed = adminLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendJson(res, 400, { error: "Enter a valid email and password." });
  }

  try {
    if (!(await credentialsAreValid(parsed.data.email, parsed.data.password))) {
      return sendJson(res, 401, { error: "Invalid administrator credentials." });
    }
    const token = await createAdminSession(parsed.data.email);
    setSessionCookie(res, token);
    return sendJson(res, 200, { authenticated: true });
  } catch (error) {
    console.error("Unable to sign in", errorMessage(error));
    return sendJson(res, 500, { error: "Administrator sign-in is unavailable." });
  }
}
