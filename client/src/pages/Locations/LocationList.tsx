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
import { locationService } from "@/api/services/location.service";
import { Location } from "@/types";
import { useLocation } from "wouter";
import { Plus } from "lucide-react";
import { toast } from "sonner";

export default function LocationList() {
  const [, setLocation] = useLocation();
  const { page, size, setPage, setSize } = usePagination(10);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: locationsData, loading, execute: refetch } = useAsync(
    () =>
      locationService
        .getAll({
          page,
          size,
          paNumber: searchQuery || undefined,
        })
        .then((res) => res.data),
    true,
    [page, size, searchQuery]
  );

  const handleDelete = async (id: number) => {
    try {
      await locationService.delete(id);
      toast.success("Localização deletada com sucesso!");
      refetch();
    } catch (error) {
      toast.error("Erro ao deletar localização");
    }
  };

  const columns: Column<Location>[] = [
    {
      key: "paNumber",
      label: "PA",
      sortable: true,
    },
    {
      key: "floor",
      label: "Andar",
      sortable: true,
    },
    {
      key: "sector",
      label: "Setor",
      render: (value) => value || "-",
    },
    {
      key: "description",
      label: "Descrição",
      render: (value) => value || "-",
    },
  ];

  return (
    <MainLayout>
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Localizações</h1>
              <p className="text-gray-600 mt-2">
                Gerencie todas as localizações do seu inventário
              </p>
            </div>
            <Button
              onClick={() => setLocation("/locations/new")}
              className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Nova Localização
            </Button>
          </div>

          {/* Search */}
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <SearchBar
              placeholder="Buscar por PA..."
              onSearch={setSearchQuery}
            />
          </div>

          {/* Table */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <DataTable
              columns={columns}
              data={locationsData?.content || []}
              loading={loading}
              onRowClick={(location) =>
                setLocation(`/locations/${location.id}`)
              }
              rowActions={(location) => (
                <ActionButtons
                  actions={[
                    createViewAction(() =>
                      setLocation(`/locations/${location.id}`)
                    ),
                    createEditAction(() =>
                      setLocation(`/locations/${location.id}/edit`)
                    ),
                    createDeleteAction(() => handleDelete(location.id)),
                  ]}
                />
              )}
            />

            {/* Pagination */}
            {locationsData && (
              <Pagination
                currentPage={page}
                pageSize={size}
                totalPages={locationsData.totalPages}
                totalElements={locationsData.totalElements}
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
