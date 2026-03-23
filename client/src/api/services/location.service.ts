import apiClient from "@/api/client";
import { Location, LocationCreateDTO, LocationUpdateDTO, Pagination } from "@/types";

export const locationService = {
  create: (data: LocationCreateDTO) =>
    apiClient.post<Location>("/locations", data),

  getAll: (params?: {
    page?: number;
    size?: number;
    sort?: string;
    paNumber?: string;
  }) => apiClient.get<Pagination<Location>>("/locations", { params }),

  getById: (id: number) => apiClient.get<Location>(`/locations/${id}`),

  update: (id: number, data: LocationUpdateDTO) =>
    apiClient.put<Location>(`/locations/${id}`, data),

  delete: (id: number) => apiClient.delete(`/locations/${id}`),
};
