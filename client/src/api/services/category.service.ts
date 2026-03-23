import apiClient from "@/api/client";
import { Category, CategoryCreateDTO, CategoryUpdateDTO, Pagination } from "@/types";

export const categoryService = {
  create: (data: CategoryCreateDTO) =>
    apiClient.post<Category>("/categories", data),

  getAll: (params?: {
    page?: number;
    size?: number;
    sort?: string;
    name?: string;
  }) => apiClient.get<Pagination<Category>>("/categories", { params }),

  getById: (id: number) => apiClient.get<Category>(`/categories/${id}`),

  update: (id: number, data: CategoryUpdateDTO) =>
    apiClient.put<Category>(`/categories/${id}`, data),

  delete: (id: number) => apiClient.delete(`/categories/${id}`),
};
