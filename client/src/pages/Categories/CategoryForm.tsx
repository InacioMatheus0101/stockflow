import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { MainLayout } from "@/components/Layout/MainLayout";
import { categoryService } from "@/api/services/category.service";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { ArrowLeft, Loader2 } from "lucide-react";

const createCategorySchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
});

const editCategorySchema = createCategorySchema.partial();

type CreateFormData = z.infer<typeof createCategorySchema>;
type EditFormData = z.infer<typeof editCategorySchema>;

interface CategoryFormProps {
  categoryId?: number;
}

export default function CategoryForm({ categoryId }: CategoryFormProps) {
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!!categoryId);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
  } = useForm<CreateFormData | EditFormData>({
    resolver: zodResolver(categoryId ? editCategorySchema : createCategorySchema),
  });

  useEffect(() => {
    if (categoryId) {
      categoryService
        .getById(categoryId)
        .then((res) => {
          const data = res.data;
          reset({
            name: (data as any).name || "",
          });
        })
        .catch((error) => {
          const message = error.response?.data?.message || "Erro ao carregar categoria";
          toast.error(message);
          setLocation("/categories");
        })
        .finally(() => {
          setInitialLoading(false);
        });
    } else {
      setInitialLoading(false);
    }
  }, [categoryId, reset, setLocation]);

  const onSubmit = async (data: CreateFormData | EditFormData) => {
    setLoading(true);
    try {
      if (categoryId) {
        await categoryService.update(categoryId, data as any);
        toast.success("Categoria atualizada com sucesso!");
      } else {
        await categoryService.create(data as any);
        toast.success("Categoria criada com sucesso!");
      }
      setLocation("/categories");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Erro ao salvar categoria");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (isDirty) {
      if (window.confirm("Tem alterações não salvas. Tem a certeza que deseja sair?")) {
        setLocation("/categories");
      }
    } else {
      setLocation("/categories");
    }
  };

  if (initialLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="p-8">
        <div className="max-w-2xl mx-auto">
          <button
            onClick={handleCancel}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </button>

          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            {categoryId ? "Editar Categoria" : "Nova Categoria"}
          </h1>

          <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-lg shadow p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Nome *</label>
              <input
                {...register("name")}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ex: Notebooks"
              />
              {errors.name && <p className="text-red-600 text-sm mt-1">{errors.name.message}</p>}
            </div>

            <div className="flex gap-4 pt-6">
              <Button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              >
                {loading ? "Salvando..." : "Salvar"}
              </Button>
              <Button
                type="button"
                onClick={handleCancel}
                variant="outline"
                className="flex-1"
              >
                Cancelar
              </Button>
            </div>
          </form>
        </div>
      </div>
    </MainLayout>
  );
}
