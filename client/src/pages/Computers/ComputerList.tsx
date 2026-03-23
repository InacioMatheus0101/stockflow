import { useState } from "react";
import { useAsync } from "@/hooks/useAsync";
import { usePagination } from "@/hooks/usePagination";
import { MainLayout } from "@/components/Layout/MainLayout";
import { DataTable, Column } from "@/components/Common/DataTable";
import { Pagination } from "@/components/Common/Pagination";
import { SearchBar } from "@/components/Common/SearchBar";
import { FilterBar, FilterConfig } from "@/components/Common/FilterBar";
import {
  ActionButtons,
  createViewAction,
  createEditAction,
  createDeleteAction,
} from "@/components/Common/ActionButtons";
import { StatusBadge } from "@/components/Common/StatusBadge";
import { Button } from "@/components/ui/button";
import { computerService } from "@/api/services/computer.service";
import { Computer, AssetStatus } from "@/types";
import { formatDate } from "@/lib/utils";
import { ASSET_STATUS_LABELS } from "@/lib/constants";
import { useLocation } from "wouter";
import { Plus } from "lucide-react";
import { toast } from "sonner";

export default function ComputerList() {
  const [, setLocation] = useLocation();
  const { page, size, setPage, setSize } = usePagination(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({
    status: "",
  });

  const { data: computersData, loading, execute: refetch } = useAsync(
    () =>
      computerService
        .getAll({
          page,
          size,
          status: filters.status || undefined,
          hostname: searchQuery || undefined,
        })
        .then((res) => res.data),
    true,
    [page, size, searchQuery, filters]
  );

  const handleDelete = async (id: number) => {
    try {
      await computerService.delete(id);
      toast.success("Computador deletado com sucesso!");
      refetch();
    } catch (error) {
      toast.error("Erro ao deletar computador");
    }
  };

  const filterConfigs: FilterConfig[] = [
    {
      key: "status",
      label: "Status",
      options: Object.entries(ASSET_STATUS_LABELS).map(([key, label]) => ({
        value: key,
        label,
      })),
      value: filters.status,
    },
  ];

  const columns: Column<Computer>[] = [
    {
      key: "patrimonio",
      label: "Patrimônio",
      sortable: true,
    },
    {
      key: "hostname",
      label: "Hostname",
      sortable: true,
    },
    {
      key: "cpu",
      label: "CPU",
      render: (value) => value || "-",
    },
    {
      key: "ramSizeInGB",
      label: "RAM (GB)",
    },
    {
      key: "storageSizeInGB",
      label: "Armazenamento (GB)",
    },
    {
      key: "status",
      label: "Status",
      render: (value) => <StatusBadge status={value} type="asset" />,
    },
    {
      key: "updatedAt",
      label: "Última Atualização",
      render: (value) => formatDate(value),
    },
  ];

  return (
    <MainLayout>
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Computadores</h1>
              <p className="text-gray-600 mt-2">
                Gerencie todos os computadores do seu inventário
              </p>
            </div>
            <Button
              onClick={() => setLocation("/computers/new")}
              className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Novo Computador
            </Button>
          </div>

          {/* Search and Filters */}
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="space-y-4">
              <SearchBar
                placeholder="Buscar por hostname, patrimônio ou série..."
                onSearch={setSearchQuery}
              />
              <FilterBar
                filters={filterConfigs}
                onFilterChange={(key, value) =>
                  setFilters((prev) => ({ ...prev, [key]: value }))
                }
                onClearFilters={() => setFilters({ status: "" })}
                hasActiveFilters={Object.values(filters).some((v) => v)}
              />
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <DataTable
              columns={columns}
              data={computersData?.content || []}
              loading={loading}
              onRowClick={(computer) => setLocation(`/computers/${computer.id}`)}
              rowActions={(computer) => (
                <ActionButtons
                  actions={[
                    createViewAction(() => setLocation(`/computers/${computer.id}`)),
                    createEditAction(() => setLocation(`/computers/${computer.id}/edit`)),
                    createDeleteAction(() => handleDelete(computer.id)),
                  ]}
                />
              )}
            />

            {/* Pagination */}
            {computersData && (
              <Pagination
                currentPage={page}
                pageSize={size}
                totalPages={computersData.totalPages}
                totalElements={computersData.totalElements}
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
