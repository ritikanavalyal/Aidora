import { apiClient } from "./axiosClient";

export type FundStatus = "PENDING" | "VERIFIED" | "FUNDED" | "DELETED";

export interface FundRequestSummary {
  id: string;
  title: string;
  reason: string;
  targetAmount: number;
  raisedAmount: number;
  photos: string[];
  deadline: string;
  status?: FundStatus;
  createdAt?: string;
  updatedAt?: string;
  userId?: string;
}

export interface FundRequestListResponse {
  requests: FundRequestSummary[];
}

export interface CreateFundRequestPayload {
  title: string;
  reason: string;
  targetAmount: number;
  deadline: string;
  photos?: File[];
}

export interface UpdateFundRequestPayload {
  title?: string;
  reason?: string;
  photos?: File[];
}

export const fundApi = {
  getMine: async (): Promise<FundRequestListResponse> => {
    const { data } = await apiClient.get<FundRequestListResponse>(
      "/api/fund-requests/mine"
    );
    return data;
  },
  getVerified: async (): Promise<FundRequestListResponse> => {
    const { data } = await apiClient.get<FundRequestListResponse>(
      "/api/fund-requests"
    );
    return data;
  },
  create: async (payload: CreateFundRequestPayload): Promise<FundRequestSummary> => {
    const formData = new FormData();
    formData.append("title", payload.title);
    formData.append("reason", payload.reason);
    formData.append("targetAmount", payload.targetAmount.toString());
    formData.append("deadline", payload.deadline);
    (payload.photos ?? []).forEach((file) => formData.append("photos", file));

    const { data } = await apiClient.post<FundRequestSummary>(
      "/api/fund-requests",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" }
      }
    );
    return data;
  },
  update: async (
    id: string,
    payload: UpdateFundRequestPayload
  ): Promise<FundRequestSummary> => {
    const formData = new FormData();
    if (payload.title) {
      formData.append("title", payload.title);
    }
    if (payload.reason) {
      formData.append("reason", payload.reason);
    }
    (payload.photos ?? []).forEach((file) => formData.append("photos", file));

    const { data } = await apiClient.patch<FundRequestSummary>(
      `/api/fund-requests/${id}`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" }
      }
    );
    return data;
  }
};
