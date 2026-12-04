import { randomBytes } from "node:crypto";
import type { VercelRequest, VercelResponse } from "../_lib/vercel.js";
import { getDb } from "../_lib/db.js";
import {
  errorMessage,
  methodNotAllowed,
  requestOriginIsValid,
  sendJson,
} from "../_lib/http.js";
import { createRequestSchema } from "../_lib/validation.js";

function trackingCode() {
  return `C311-${randomBytes(8).toString("hex").toUpperCase()}`;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);
  if (!requestOriginIsValid(req)) {
    return sendJson(res, 403, { error: "Invalid request origin." });
  }

  const parsed = createRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendJson(res, 400, {
      error: "Please correct the highlighted information.",
      issues: parsed.error.flatten().fieldErrors,
    });
  }

  const input = parsed.data;
  const code = trackingCode();

  try {
    const sql = getDb();
    const [created] = (await sql`
      INSERT INTO requests (
        tracking_code, campus, main_category, sub_category,
        reporter_name, reporter_email, is_anonymous, location,
        description, is_priority
      ) VALUES (
        ${code}, ${input.campus}, ${input.mainCategory}, ${input.subCategory},
        ${input.anonymous ? null : input.reporterName || null},
        ${input.anonymous ? null : input.reporterEmail},
        ${input.anonymous}, ${input.location || null},
        ${input.description}, ${input.priority}
      )
      RETURNING id, tracking_code, status, created_at
    `) as unknown as Array<{
      id: string;
      tracking_code: string;
      status: string;
      created_at: string;
    }>;

    await sql`
      INSERT INTO request_events (request_id, status, public_note)
      VALUES (${created.id}, ${created.status}, 'Request received')
    `;

    return sendJson(res, 201, {
      request: {
        trackingCode: created.tracking_code,
        status: created.status,
        createdAt: created.created_at,
      },
    });
  } catch (error) {
    console.error("Unable to create request", errorMessage(error));
    return sendJson(res, 500, {
      error: "We could not submit the request. Please try again shortly.",
    });
  }
}
