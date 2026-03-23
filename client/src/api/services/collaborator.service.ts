import apiClient from "@/api/client";
import {
  Collaborator,
  CollaboratorCreateDTO,
  CollaboratorUpdateDTO,
  Pagination,
} from "@/types";

export const collaboratorService = {
  create: (data: CollaboratorCreateDTO) =>
    apiClient.post<Collaborator>("/collaborators", data),

  getAll: (params?: {
    page?: number;
    size?: number;
    sort?: string;
    name?: string;
    matricula?: string;
  }) => apiClient.get<Pagination<Collaborator>>("/collaborators", { params }),

  getById: (id: number) => apiClient.get<Collaborator>(`/collaborators/${id}`),

  update: (id: number, data: CollaboratorUpdateDTO) =>
    apiClient.put<Collaborator>(`/collaborators/${id}`, data),

  delete: (id: number) => apiClient.delete(`/collaborators/${id}`),
};
