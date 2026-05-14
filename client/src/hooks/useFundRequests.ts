import { useState } from "react";
import type { FundRequestSummary } from "../api/fundApi";

export const useFundRequests = () => {
  const [requests, setRequests] = useState<FundRequestSummary[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  return { requests, setRequests, isLoading, setIsLoading };
};
