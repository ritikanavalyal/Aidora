import { apiClient } from "./axiosClient";
import type { FundStatus } from "./fundApi";

export interface CreateDonationRequest {
  fundRequestId: string;
  amount: number;
}

export interface CreateDonationResponse {
  success: boolean;
  goalReached: boolean;
}

export interface DonationHistoryItem {
  id: string;
  fundRequestId: string;
  fundRequestTitle: string;
  fundRequestStatus: FundStatus;
  amount: number;
  createdAt: string;
}

export interface DonationHistoryResponse {
  donations: DonationHistoryItem[];
}

export const donationApi = {
  create: async (payload: CreateDonationRequest): Promise<CreateDonationResponse> => {
    const { data } = await apiClient.post<CreateDonationResponse>(
      "/api/donations",
      payload
    );
    return data;
  },
  mine: async (): Promise<DonationHistoryResponse> => {
    const { data } = await apiClient.get<DonationHistoryResponse>(
      "/api/donations/mine"
    );
    return data;
  }
};
