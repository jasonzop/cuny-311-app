import type { VercelRequest, VercelResponse } from "../../_lib/vercel.js";
import { z } from "zod";
import { isAdmin } from "../../_lib/auth.js";
import { getDb } from "../../_lib/db.js";
import {
  errorMessage,
  methodNotAllowed,
  queryValue,
  requestOriginIsValid,
  sendJson,
} from "../../_lib/http.js";
import { updateRequestSchema } from "../../_lib/validation.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "PATCH") return methodNotAllowed(res, ["PATCH"]);
  if (!requestOriginIsValid(req)) {
    return sendJson(res, 403, { error: "Invalid request origin." });
  }
  if (!(await isAdmin(req))) {
    return sendJson(res, 401, { error: "Administrator access required." });
  }

  const id = z.string().uuid().safeParse(queryValue(req.query.id));
  const update = updateRequestSchema.safeParse(req.body);
  if (!id.success || !update.success) {
    return sendJson(res, 400, { error: "Invalid request update." });
  }

  try {
    const sql = getDb();
    const [existing] = (await sql`
      SELECT id, status FROM requests WHERE id = ${id.data} LIMIT 1
    `) as unknown as Array<{ id: string; status: string }>;
    if (!existing) {
      return sendJson(res, 404, { error: "Request not found." });
    }

    const [updated] = (await sql`
      UPDATE requests
      SET status = ${update.data.status},
          admin_notes = ${update.data.adminNote || null},
          updated_at = NOW()
      WHERE id = ${id.data}
      RETURNING id, status, updated_at
    `) as unknown as Array<{
      id: string;
      status: string;
      updated_at: string;
    }>;

    if (existing.status !== update.data.status) {
      const publicNote =
        update.data.adminNote ||
        `Status changed to ${update.data.status.replaceAll("_", " ").toLowerCase()}`;
      await sql`
        INSERT INTO request_events (request_id, status, public_note)
        VALUES (${id.data}, ${update.data.status}, ${publicNote})
      `;
    }

    return sendJson(res, 200, {
      request: {
        id: updated.id,
        status: updated.status,
        updatedAt: updated.updated_at,
      },
    });
  } catch (error) {
    console.error("Unable to update request", errorMessage(error));
    return sendJson(res, 500, { error: "Unable to update the request." });
  }
}
