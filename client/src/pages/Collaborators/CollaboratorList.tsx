import { useState } from "react";
import { useAsync } from "@/hooks/useAsync";
import { usePagination } from "@/hooks/usePagination";
import { MainLayout } from "@/components/Layout/MainLayout";
import { DataTable, Column } from "@/components/Common/DataTable";
import { Pagination } from "@/components/Common/Pagination";
import { SearchBar } from "@/components/Common/SearchBar";
import {
  ActionButtons,
  createViewAction,
  createEditAction,
  createDeleteAction,
} from "@/components/Common/ActionButtons";
import { Button } from "@/components/ui/button";
import { collaboratorService } from "@/api/services/collaborator.service";
import { Collaborator } from "@/types";
import { useLocation } from "wouter";
import { Plus } from "lucide-react";
import { toast } from "sonner";

export default function CollaboratorList() {
  const [, setLocation] = useLocation();
  const { page, size, setPage, setSize } = usePagination(10);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: collaboratorsData, loading, execute: refetch } = useAsync(
    () =>
      collaboratorService
        .getAll({
          page,
          size,
          name: searchQuery || undefined,
        })
        .then((res) => res.data),
    true,
    [page, size, searchQuery]
  );

  const handleDelete = async (id: number) => {
    try {
      await collaboratorService.delete(id);
      toast.success("Colaborador deletado com sucesso!");
      refetch();
    } catch (error) {
      toast.error("Erro ao deletar colaborador");
    }
  };

  const columns: Column<Collaborator>[] = [
    {
      key: "name",
      label: "Nome",
      sortable: true,
    },
    {
      key: "matricula",
      label: "Matrícula",
      sortable: true,
    },
    {
      key: "department",
      label: "Departamento",
    },
    {
      key: "assets",
      label: "Ativos Alocados",
      render: (value) => value?.length || 0,
    },
  ];

  return (
    <MainLayout>
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Colaboradores</h1>
              <p className="text-gray-600 mt-2">
                Gerencie todos os colaboradores do seu inventário
              </p>
            </div>
            <Button
              onClick={() => setLocation("/collaborators/new")}
              className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Novo Colaborador
            </Button>
          </div>

          {/* Search */}
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <SearchBar
              placeholder="Buscar por nome ou matrícula..."
              onSearch={setSearchQuery}
            />
          </div>

          {/* Table */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <DataTable
              columns={columns}
              data={collaboratorsData?.content || []}
              loading={loading}
              onRowClick={(collaborator) =>
                setLocation(`/collaborators/${collaborator.id}`)
              }
              rowActions={(collaborator) => (
                <ActionButtons
                  actions={[
                    createViewAction(() =>
                      setLocation(`/collaborators/${collaborator.id}`)
                    ),
                    createEditAction(() =>
                      setLocation(`/collaborators/${collaborator.id}/edit`)
                    ),
                    createDeleteAction(() => handleDelete(collaborator.id)),
                  ]}
                />
              )}
            />

            {/* Pagination */}
            {collaboratorsData && (
              <Pagination
                currentPage={page}
                pageSize={size}
                totalPages={collaboratorsData.totalPages}
                totalElements={collaboratorsData.totalElements}
                onPageChange={setPage}
                onPageSizeChange={setSize}
              />
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
