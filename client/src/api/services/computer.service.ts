import apiClient from "@/api/client";
import {
  Computer,
  ComputerCreateDTO,
  ComputerUpdateDTO,
  Pagination,
  SwapComponentRequestDTO,
} from "@/types";

export const computerService = {
  create: (data: ComputerCreateDTO) =>
    apiClient.post<Computer>("/computers", data),

  getAll: (params?: {
    page?: number;
    size?: number;
    sort?: string;
    status?: string;
    hostname?: string;
    patrimonio?: string;
    serialNumber?: string;
  }) => apiClient.get<Pagination<Computer>>("/computers", { params }),

  getById: (id: number) => apiClient.get<Computer>(`/computers/${id}`),

  update: (id: number, data: ComputerUpdateDTO) =>
    apiClient.put<Computer>(`/computers/${id}`, data),

  delete: (id: number) => apiClient.delete(`/computers/${id}`),

  swapComponent: (computerId: number, dto: SwapComponentRequestDTO) =>
    apiClient.patch<Computer>(
      `/computers/${computerId}/swap-component`,
      dto
    ),
};
