import apiClient from "@/api/client";
import {
  Component,
  ComponentCreateDTO,
  ComponentUpdateDTO,
  Pagination,
} from "@/types";

export const componentService = {
  create: (data: ComponentCreateDTO) =>
    apiClient.post<Component>("/components", data),

  getAll: (params?: {
    page?: number;
    size?: number;
    sort?: string;
    status?: string;
    name?: string;
    patrimonio?: string;
    serialNumber?: string;
  }) => apiClient.get<Pagination<Component>>("/components", { params }),

  getById: (id: number) => apiClient.get<Component>(`/components/${id}`),

  update: (id: number, data: ComponentUpdateDTO) =>
    apiClient.put<Component>(`/components/${id}`, data),

  delete: (id: number) => apiClient.delete(`/components/${id}`),

  installInComputer: (componentId: number, computerId: number) =>
    apiClient.patch<Component>(`/components/${componentId}/install/${computerId}`),
};
