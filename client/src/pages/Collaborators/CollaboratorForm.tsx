import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { MainLayout } from "@/components/Layout/MainLayout";
import { collaboratorService } from "@/api/services/collaborator.service";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { ArrowLeft, Loader2 } from "lucide-react";

const createCollaboratorSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  matricula: z.string().min(1, "Matrícula é obrigatória"),
  department: z.string().min(1, "Departamento é obrigatório"),
});

const editCollaboratorSchema = createCollaboratorSchema.partial();

type CreateFormData = z.infer<typeof createCollaboratorSchema>;
type EditFormData = z.infer<typeof editCollaboratorSchema>;

interface CollaboratorFormProps {
  collaboratorId?: number;
}

export default function CollaboratorForm({ collaboratorId }: CollaboratorFormProps) {
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!!collaboratorId);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
  } = useForm<CreateFormData | EditFormData>({
    resolver: zodResolver(collaboratorId ? editCollaboratorSchema : createCollaboratorSchema),
  });

  useEffect(() => {
    if (collaboratorId) {
      collaboratorService
        .getById(collaboratorId)
        .then((res) => {
          const data = res.data;
          reset({
            name: (data as any).name || "",
            matricula: (data as any).matricula || "",
            department: (data as any).department || "",
          });
        })
        .catch((error) => {
          const message = error.response?.data?.message || "Erro ao carregar colaborador";
          toast.error(message);
          setLocation("/collaborators");
        })
        .finally(() => {
          setInitialLoading(false);
        });
    } else {
      setInitialLoading(false);
    }
  }, [collaboratorId, reset, setLocation]);

  const onSubmit = async (data: CreateFormData | EditFormData) => {
    setLoading(true);
    try {
      if (collaboratorId) {
        await collaboratorService.update(collaboratorId, data as any);
        toast.success("Colaborador atualizado com sucesso!");
      } else {
        await collaboratorService.create(data as any);
        toast.success("Colaborador criado com sucesso!");
      }
      setLocation("/collaborators");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Erro ao salvar colaborador");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (isDirty) {
      if (window.confirm("Tem alterações não salvas. Tem a certeza que deseja sair?")) {
        setLocation("/collaborators");
      }
    } else {
      setLocation("/collaborators");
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
            {collaboratorId ? "Editar Colaborador" : "Novo Colaborador"}
          </h1>

          <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-lg shadow p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nome</label>
                <input
                  {...register("name")}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: João Silva"
                />
                {errors.name && <p className="text-red-600 text-sm mt-1">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Matrícula</label>
                <input
                  {...register("matricula")}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: 12345"
                />
                {errors.matricula && <p className="text-red-600 text-sm mt-1">{errors.matricula.message}</p>}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Departamento</label>
                <input
                  {...register("department")}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: TI"
                />
                {errors.department && <p className="text-red-600 text-sm mt-1">{errors.department.message}</p>}
              </div>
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
