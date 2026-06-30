import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { MainLayout } from "@/components/Layout/MainLayout";
import { locationService } from "@/api/services/location.service";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { ArrowLeft, Loader2 } from "lucide-react";

const createLocationSchema = z.object({
  paNumber: z.string().min(1, "Número PA é obrigatório"),
  floor: z.string().min(1, "Andar é obrigatório"),
  sector: z.string().optional(),
  description: z.string().optional(),
});

const editLocationSchema = createLocationSchema.partial();

type CreateFormData = z.infer<typeof createLocationSchema>;
type EditFormData = z.infer<typeof editLocationSchema>;

interface LocationFormProps {
  locationId?: number;
}

export default function LocationForm({ locationId }: LocationFormProps) {
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!!locationId);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
  } = useForm<CreateFormData | EditFormData>({
    resolver: zodResolver(locationId ? editLocationSchema : createLocationSchema),
  });

  useEffect(() => {
    if (locationId) {
      locationService
        .getById(locationId)
        .then((res) => {
          const data = res.data;
          reset({
            paNumber: (data as any).paNumber || "",
            floor: (data as any).floor,
            sector: (data as any).sector,
            description: (data as any).description,
          });
        })
        .catch((error) => {
          const message = error.response?.data?.message || "Erro ao carregar localização";
          toast.error(message);
          setLocation("/locations");
        })
        .finally(() => {
          setInitialLoading(false);
        });
    } else {
      setInitialLoading(false);
    }
  }, [locationId, reset, setLocation]);

  const onSubmit = async (data: CreateFormData | EditFormData) => {
    setLoading(true);
    try {
      if (locationId) {
        await locationService.update(locationId, data as any);
        toast.success("Localização atualizada com sucesso!");
      } else {
        await locationService.create(data as any);
        toast.success("Localização criada com sucesso!");
      }
      setLocation("/locations");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Erro ao salvar localização");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (isDirty) {
      if (window.confirm("Tem alterações não salvas. Tem a certeza que deseja sair?")) {
        setLocation("/locations");
      }
    } else {
      setLocation("/locations");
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
            {locationId ? "Editar Localização" : "Nova Localização"}
          </h1>

          <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-lg shadow p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Número PA *</label>
                <input
                  {...register("paNumber")}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: PA-001"
                />
                {errors.paNumber && <p className="text-red-600 text-sm mt-1">{errors.paNumber.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Andar *</label>
                <input
                  {...register("floor")}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: 1º Andar, 2º Andar"
                />
                {errors.floor && <p className="text-red-600 text-sm mt-1">{errors.floor.message}</p>}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Setor</label>
                <input
                  {...register("sector")}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: Departamento de TI"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Descrição</label>
                <textarea
                  {...register("description")}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Descrição da localização"
                  rows={3}
                />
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
