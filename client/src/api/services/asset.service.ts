import apiClient from "@/api/client";

export const assetService = {
  assignToCollaborator: (assetId: number, collaboratorId: number) =>
    apiClient.patch(`/assets/${assetId}/assign/${collaboratorId}`),

  assignToLocation: (assetId: number, locationId: number) =>
    apiClient.patch(`/assets/${assetId}/assign-location/${locationId}`),

  unassign: (assetId: number) =>
    apiClient.patch(`/assets/${assetId}/unassign`),

  dispose: (assetId: number) =>
    apiClient.patch(`/assets/${assetId}/dispose`),
};
