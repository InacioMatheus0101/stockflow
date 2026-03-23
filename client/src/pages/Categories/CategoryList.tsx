import { useState } from "react";
import { useAsync } from "@/hooks/useAsync";
import { usePagination } from "@/hooks/usePagination";
import { useAuth } from "@/hooks/useAuth";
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
import { categoryService } from "@/api/services/category.service";
import { Category, UserRole } from "@/types";
import { useLocation } from "wouter";
import { Plus } from "lucide-react";
import { toast } from "sonner";

export default function CategoryList() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { page, size, setPage, setSize } = usePagination(10);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: categoriesData, loading, execute: refetch } = useAsync(
    () =>
      categoryService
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
      await categoryService.delete(id);
      toast.success("Categoria deletada com sucesso!");
      refetch();
    } catch (error) {
      toast.error("Erro ao deletar categoria");
    }
  };

  const columns: Column<Category>[] = [
    {
      key: "name",
      label: "Nome",
      sortable: true,
    },
  ];

  const isAdmin = user?.roles.includes(UserRole.ADMIN);

  return (
    <MainLayout>
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Categorias</h1>
              <p className="text-gray-600 mt-2">
                Gerencie todas as categorias do seu inventário
              </p>
            </div>
            {isAdmin && (
              <Button
                onClick={() => setLocation("/categories/new")}
                className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Nova Categoria
              </Button>
            )}
          </div>

          {/* Search */}
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <SearchBar
              placeholder="Buscar por nome..."
              onSearch={setSearchQuery}
            />
          </div>

          {/* Table */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <DataTable
              columns={columns}
              data={categoriesData?.content || []}
              loading={loading}
              onRowClick={(category) =>
                setLocation(`/categories/${category.id}`)
              }
              rowActions={(category) => (
                <ActionButtons
                  actions={[
                    createViewAction(() =>
                      setLocation(`/categories/${category.id}`)
                    ),
                    createEditAction(() =>
                      setLocation(`/categories/${category.id}/edit`)
                    ),
                    createDeleteAction(() => handleDelete(category.id)),
                  ].filter((action) => {
                    // Only show delete for admins
                    if (action.label === "Deletar" && !isAdmin) {
                      return false;
                    }
                    return true;
                  })}
                />
              )}
            />

            {/* Pagination */}
            {categoriesData && (
              <Pagination
                currentPage={page}
                pageSize={size}
                totalPages={categoriesData.totalPages}
                totalElements={categoriesData.totalElements}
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
