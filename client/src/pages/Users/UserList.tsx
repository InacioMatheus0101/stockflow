import { useState, useEffect } from "react";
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
import { userService } from "@/api/services/user.service";
import { User, UserRole } from "@/types";
import { USER_ROLE_LABELS } from "@/lib/constants";
import { useLocation } from "wouter";
import { Plus } from "lucide-react";
import { toast } from "sonner";

export default function UserList() {
  const [, setLocation] = useLocation();
  const { page, size, setPage, setSize } = usePagination(10);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: usersData, loading, execute: refetch } = useAsync(
    () =>
      userService
        .getAll({
          page,
          size,
          username: searchQuery || undefined,
        })
        .then((res) => res.data),
    true,
    [page, size, searchQuery]
  );

  const handleDelete = async (id: number) => {
    try {
      await userService.delete(id);
      toast.success("Utilizador deletado com sucesso!");
      refetch();
    } catch (error) {
      toast.error("Erro ao deletar utilizador");
    }
  };

  const columns: Column<User>[] = [
    {
      key: "username",
      label: "Utilizador",
      sortable: true,
    },
    {
      key: "roles",
      label: "Funções",
      render: (value: UserRole[]) =>
        value.map((role) => USER_ROLE_LABELS[role]).join(", "),
    },
  ];

  // Refetch ao voltar para a página (visibilitychange)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        refetch();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [refetch]);

  return (
    <MainLayout>
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Utilizadores</h1>
              <p className="text-gray-600 mt-2">
                Gerencie todos os utilizadores do sistema
              </p>
            </div>
            <Button
              onClick={() => setLocation("/users/new")}
              className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Novo Utilizador
            </Button>
          </div>

          {/* Search */}
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <SearchBar
              placeholder="Buscar por utilizador..."
              onSearch={setSearchQuery}
            />
          </div>

          {/* Table */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <DataTable
              columns={columns}
              data={usersData?.content || []}
              loading={loading}
              rowActions={(user) => (
                <ActionButtons
                  actions={[
                    createViewAction(() => setLocation(`/users/${user.id}`)),
                    createEditAction(() =>
                      setLocation(`/users/${user.id}/edit`)
                    ),
                    createDeleteAction(() => handleDelete(user.id)),
                  ]}
                />
              )}
            />

            {/* Pagination */}
            {usersData && (
              <Pagination
                currentPage={page}
                pageSize={size}
                totalPages={usersData.totalPages}
                totalElements={usersData.totalElements}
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