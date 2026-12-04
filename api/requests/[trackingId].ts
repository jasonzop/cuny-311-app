import type { VercelRequest, VercelResponse } from "../_lib/vercel.js";
import { getDb } from "../_lib/db.js";
import {
  errorMessage,
  methodNotAllowed,
  queryValue,
  sendJson,
} from "../_lib/http.js";
import { trackingCodeSchema } from "../_lib/validation.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);

  const parsed = trackingCodeSchema.safeParse(queryValue(req.query.trackingId));
  if (!parsed.success) {
    return sendJson(res, 400, { error: parsed.error.issues[0]?.message });
  }

  try {
    const sql = getDb();
    const [request] = (await sql`
      SELECT id, tracking_code, campus, main_category, sub_category,
        location, description, is_priority, status, created_at, updated_at
      FROM requests
      WHERE tracking_code = ${parsed.data}
      LIMIT 1
    `) as unknown as Array<{
      id: string;
      tracking_code: string;
      campus: string;
      main_category: string;
      sub_category: string;
      location: string | null;
      description: string;
      is_priority: boolean;
      status: string;
      created_at: string;
      updated_at: string;
    }>;

    if (!request) {
      return sendJson(res, 404, { error: "No request matches that tracking code." });
    }

    const events = (await sql`
      SELECT status, public_note, created_at
      FROM request_events
      WHERE request_id = ${request.id}
      ORDER BY created_at ASC
    `) as unknown as Array<{
      status: string;
      public_note: string | null;
      created_at: string;
    }>;

    return sendJson(res, 200, {
      request: {
        trackingCode: request.tracking_code,
        campus: request.campus,
        mainCategory: request.main_category,
        subCategory: request.sub_category,
        location: request.location,
        description: request.description,
        priority: request.is_priority,
        status: request.status,
        createdAt: request.created_at,
        updatedAt: request.updated_at,
        events: events.map((event) => ({
          status: event.status,
          note: event.public_note,
          createdAt: event.created_at,
        })),
      },
    });
  } catch (error) {
    console.error("Unable to retrieve request", errorMessage(error));
    return sendJson(res, 500, { error: "Unable to retrieve the request." });
  }
}
