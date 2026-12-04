export type RequestStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";

export type PublicRequest = {
  trackingCode: string;
  campus: string;
  mainCategory: string;
  subCategory: string;
  location: string | null;
  description: string;
  priority: boolean;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
  events: Array<{
    status: RequestStatus;
    note: string | null;
    createdAt: string;
  }>;
};

export type AdminRequest = Omit<PublicRequest, "events"> & {
  id: string;
  reporterName: string | null;
  reporterEmail: string | null;
  anonymous: boolean;
  adminNotes: string | null;
};

type ApiError = { error?: string };

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  const body = (await response.json().catch(() => ({}))) as T & ApiError;
  if (!response.ok) {
    throw new Error(body.error || "The request could not be completed.");
  }
  return body;
}

export function submitRequest(payload: Record<string, unknown>) {
  return apiFetch<{
    request: { trackingCode: string; status: RequestStatus; createdAt: string };
  }>("/api/requests", { method: "POST", body: JSON.stringify(payload) });
}

export function getTrackedRequest(code: string) {
  return apiFetch<{ request: PublicRequest }>(
    `/api/requests/${encodeURIComponent(code.trim().toUpperCase())}`,
  );
}

export function getAdminSession() {
  return apiFetch<{ authenticated: boolean }>("/api/admin/session");
}

export function adminLogin(email: string, password: string) {
  return apiFetch<{ authenticated: boolean }>("/api/admin/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function adminLogout() {
  return apiFetch<{ authenticated: boolean }>("/api/admin/logout", {
    method: "POST",
  });
}

export function getAdminRequests(status?: RequestStatus) {
  const query = status ? `?status=${status}` : "";
  return apiFetch<{ requests: AdminRequest[] }>(`/api/admin/requests${query}`);
}

export function updateAdminRequest(
  id: string,
  status: RequestStatus,
  adminNote: string,
) {
  return apiFetch<{ request: { id: string; status: RequestStatus; updatedAt: string } }>(
    `/api/admin/requests/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify({ status, adminNote }),
    },
  );
}

export function formatStatus(status: RequestStatus) {
  return status
    .toLowerCase()
    .split("_")
    .map((word) => word[0]?.toUpperCase() + word.slice(1))
    .join(" ");
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
