import type { VercelRequest, VercelResponse } from "../../_lib/vercel.js";
import { isAdmin } from "../../_lib/auth.js";
import { getDb } from "../../_lib/db.js";
import {
  errorMessage,
  methodNotAllowed,
  queryValue,
  sendJson,
} from "../../_lib/http.js";
import { requestStatusSchema } from "../../_lib/validation.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);
  if (!(await isAdmin(req))) {
    return sendJson(res, 401, { error: "Administrator access required." });
  }

  const rawStatus = queryValue(req.query.status);
  const status = rawStatus ? requestStatusSchema.safeParse(rawStatus) : undefined;
  if (status && !status.success) {
    return sendJson(res, 400, { error: "Invalid status filter." });
  }

  try {
    const sql = getDb();
    const rows = (status?.success
      ? await sql`
          SELECT * FROM requests WHERE status = ${status.data}
          ORDER BY is_priority DESC, created_at DESC LIMIT 250
        `
      : await sql`
          SELECT * FROM requests
          ORDER BY is_priority DESC, created_at DESC LIMIT 250
        `) as unknown as Array<{
      id: string;
      tracking_code: string;
      campus: string;
      main_category: string;
      sub_category: string;
      reporter_name: string | null;
      reporter_email: string | null;
      is_anonymous: boolean;
      location: string | null;
      description: string;
      is_priority: boolean;
      status: string;
      admin_notes: string | null;
      created_at: string;
      updated_at: string;
    }>;

    return sendJson(res, 200, {
      requests: rows.map((request) => ({
        id: request.id,
        trackingCode: request.tracking_code,
        campus: request.campus,
        mainCategory: request.main_category,
        subCategory: request.sub_category,
        reporterName: request.reporter_name,
        reporterEmail: request.reporter_email,
        anonymous: request.is_anonymous,
        location: request.location,
        description: request.description,
        priority: request.is_priority,
        status: request.status,
        adminNotes: request.admin_notes,
        createdAt: request.created_at,
        updatedAt: request.updated_at,
      })),
    });
  } catch (error) {
    console.error("Unable to list requests", errorMessage(error));
    return sendJson(res, 500, { error: "Unable to load requests." });
  }
}
