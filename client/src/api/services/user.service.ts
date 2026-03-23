import apiClient from "@/api/client";
import { User, UserCreateDTO, UserUpdateDTO, Pagination } from "@/types";

export const userService = {
  create: (data: UserCreateDTO) => apiClient.post<User>("/users", data),

  getAll: (params?: {
    page?: number;
    size?: number;
    sort?: string;
    username?: string;
  }) => apiClient.get<Pagination<User>>("/users", { params }),

  getById: (id: number) => apiClient.get<User>(`/users/${id}`),

  update: (id: number, data: UserUpdateDTO) =>
    apiClient.put<User>(`/users/${id}`, data),

  delete: (id: number) => apiClient.delete(`/users/${id}`),
};
