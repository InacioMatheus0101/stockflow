import apiClient from "@/api/client";
import { AssetSimpleResponseDTO } from "@/types";

// ✅ CORRIGIDO: Adicionado tipos de retorno para type safety
export const assetAllocationService = {
  assignToCollaborator: async (assetId: number, collaboratorId: number) => {
    return apiClient.patch<AssetSimpleResponseDTO>(
      `/assets/${assetId}/assign/${collaboratorId}`
    );
  },

  assignToLocation: async (assetId: number, locationId: number) => {
    return apiClient.patch<AssetSimpleResponseDTO>(
      `/assets/${assetId}/assign-location/${locationId}`
    );
  },

  unassignToStock: async (assetId: number) => {
    return apiClient.patch<AssetSimpleResponseDTO>(
      `/assets/${assetId}/unassign`
    );
  },

  disposeAsset: async (assetId: number) => {
    return apiClient.patch<AssetSimpleResponseDTO>(
      `/assets/${assetId}/dispose`
    );
  },
};
