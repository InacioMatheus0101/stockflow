import apiClient from "@/api/client";
import {
  Peripheral,
  PeripheralCreateDTO,
  PeripheralUpdateDTO,
  Pagination,
} from "@/types";

export const peripheralService = {
  create: (data: PeripheralCreateDTO) =>
    apiClient.post<Peripheral>("/peripherals", data),

  getAll: (params?: {
    page?: number;
    size?: number;
    sort?: string;
    status?: string;
    name?: string;
    patrimonio?: string;
    serialNumber?: string;
  }) => apiClient.get<Pagination<Peripheral>>("/peripherals", { params }),

  getById: (id: number) => apiClient.get<Peripheral>(`/peripherals/${id}`),

  update: (id: number, data: PeripheralUpdateDTO) =>
    apiClient.put<Peripheral>(`/peripherals/${id}`, data),

  delete: (id: number) => apiClient.delete(`/peripherals/${id}`),
};
