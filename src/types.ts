import type { Campus, MainCategoryId } from "../shared/catalog";

export type { Campus, MainCategoryId };

export type Step =
  | "selectCampus"
  | "selectMain"
  | "selectSub"
  | "fillForm"
  | "history";

export type RequestStatus = "Open" | "Cancelled";

export type Request = {
  id: number;
  campus: Campus;
  mainCategory: MainCategoryId;
  subCategory: string;
  name: string;
  isAnonymous: boolean;
  location?: string;
  description: string;
  isPriority: boolean;
  submittedAt: string;
  status: RequestStatus;
};
