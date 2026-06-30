import apiClient from "@/api/client";
import { CollaboratorSimple, Pagination } from "@/types";

export interface AssetHistoryResponse {
  id: number;
  eventType: string;
  details: string;
  eventDate: string;
  associatedUser?: CollaboratorSimple;
}

// ✅ CORRIGIDO: Adicionado suporte a paginação
export const assetHistoryService = {
  getHistoryByAssetId: async (assetId: number, page: number = 0, size: number = 10) => {
    return apiClient.get<Pagination<AssetHistoryResponse>>(
      `/assets/${assetId}/history`,
      { params: { page, size } }
    );
  },
};
