import apiClient from "@/api/client";
import { AssetsByStatusResponse, KpiResponse } from "@/types";

export const dashboardService = {
  getKpis: () => apiClient.get<KpiResponse>("/stats/kpis"),

  getAssetsByStatus: () =>
    apiClient.get<AssetsByStatusResponse>("/stats/assets-by-status"),
};
