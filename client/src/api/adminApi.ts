import { apiClient } from "./axiosClient";
import type { FundRequestSummary } from "./fundApi";

export interface DeletionLogItem {
  id: string;
  fundRequestId: string;
  fundTitle: string;
  adminName: string;
  reason: string;
  deletedAt: string;
}

export interface AdminFundRequestResponse {
  requests: FundRequestSummary[];
}

export interface DeleteRequestPayload {
  reason: string;
}

export interface DeletionLogResponse {
  logs: DeletionLogItem[];
}

export const adminApi = {
  getRequests: async (): Promise<AdminFundRequestResponse> => {
    const { data } = await apiClient.get<AdminFundRequestResponse>(
      "/api/admin/fund-requests"
    );
    return data;
  },
  verifyRequest: async (id: string): Promise<FundRequestSummary> => {
    const { data } = await apiClient.patch<FundRequestSummary>(
      `/api/admin/fund-requests/${id}/verify`
    );
    return data;
  },
  deleteRequest: async (
    id: string,
    payload: DeleteRequestPayload
  ): Promise<{ success: boolean }> => {
    const { data } = await apiClient.delete<{ success: boolean }>(
      `/api/admin/fund-requests/${id}`,
      { data: payload }
    );
    return data;
  },
  getDeletionLogs: async (): Promise<DeletionLogResponse> => {
    const { data } = await apiClient.get<DeletionLogResponse>(
      "/api/admin/deletion-logs"
    );
    return data;
  }
};
