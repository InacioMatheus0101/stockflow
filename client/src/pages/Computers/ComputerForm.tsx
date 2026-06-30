import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { MainLayout } from "@/components/Layout/MainLayout";
import { computerService } from "@/api/services/computer.service";
import { categoryService } from "@/api/services/category.service";
import { locationService } from "@/api/services/location.service";
import { collaboratorService } from "@/api/services/collaborator.service";
import { Computer, Category, Location, Collaborator, EquipmentState, ComputerUpdateDTO } from "@/types";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { ArrowLeft, Loader2 } from "lucide-react";

const createComputerSchema = z.object({
  nameComputer: z.string().min(1, "Nome do computador é obrigatório"),
  hostname: z.string().min(1, "Hostname é obrigatório"),
  patrimonio: z.string().min(1, "Patrimônio é obrigatório"),
  serialNumber: z.string().min(1, "Número de série é obrigatório"),
  categoryId: z.number().min(1, "Categoria é obrigatória"),
  equipmentState: z.nativeEnum(EquipmentState),
  purchaseDate: z.string().min(1, "Data de compra é obrigatória"),
  cpu: z.string().optional(),
  ramSizeInGB: z.number().positive("RAM deve ser positivo").optional(),
  storageSizeInGB: z.number().positive("Armazenamento deve ser positivo").optional(),
  os: z.string().optional(),
  assetTag: z.string().optional(),
  locationId: z.number().optional(),
  notes: z.string().optional(),
  dataRecebimento: z.string().optional(),
  chamadoCompra: z.string().optional(),
  sc: z.string().optional(),
  pedido: z.string().optional(),
  nf: z.string().optional(),
  centroCusto: z.string().optional(),
  ticketJira: z.string().optional(),
  ticketDevolucaoJira: z.string().optional(),
});

const editComputerSchema = createComputerSchema.partial();

type CreateFormData = z.infer<typeof createComputerSchema>;
type EditFormData = z.infer<typeof editComputerSchema>;

interface ComputerFormProps {
  computerId?: number;
}

export default function ComputerForm({ computerId }: ComputerFormProps) {
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!!computerId);
  const [categories, setCategories] = useState<Category[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [showAdminFields, setShowAdminFields] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
  } = useForm<CreateFormData | EditFormData>({
    resolver: zodResolver(computerId ? editComputerSchema : createComputerSchema),
  });

  useEffect(() => {
    Promise.all([
      categoryService.getAll().then(res => setCategories((res.data as any).content || res.data)),
      locationService.getAll().then(res => setLocations((res.data as any).content || res.data)),
      collaboratorService.getAll().then(res => setCollaborators((res.data as any).content || res.data)),
    ]).catch(() => toast.error("Erro ao carregar dados"));
  }, []);

  useEffect(() => {
    if (computerId) {
      computerService
        .getById(computerId)
        .then((res) => {
          const data = res.data;
          reset({
            nameComputer: data.nameComputer || "",
            hostname: data.hostname || "",
            patrimonio: data.patrimonio || "",
            serialNumber: data.serialNumber || "",
            categoryId: data.category?.id,
            equipmentState: data.equipmentState,
            purchaseDate: data.purchaseDate || "",
            cpu: data.cpu,
            ramSizeInGB: data.ramSizeInGB,
            storageSizeInGB: data.storageSizeInGB,
            os: data.os,
            assetTag: data.assetTag,
            locationId: data.location?.id,
            notes: data.notes,
            dataRecebimento: data.dataRecebimento,
            chamadoCompra: data.chamadoCompra,
            sc: data.sc,
            pedido: data.pedido,
            nf: data.nf,
            centroCusto: data.centroCusto,
            ticketJira: data.ticketJira,
            ticketDevolucaoJira: data.ticketDevolucaoJira,
          });
        })
        .catch((error) => {
          const message = error.response?.data?.message || "Erro ao carregar computador";
          toast.error(message);
          setLocation("/computers");
        })
        .finally(() => {
          setInitialLoading(false);
        });
    } else {
      setInitialLoading(false);
    }
  }, [computerId, reset, setLocation]);

  const onSubmit = async (data: any) => {
  setLoading(true);
  try {
    if (computerId) {
      await computerService.update(computerId, data);
      toast.success("Computador atualizado com sucesso!");
    } else {
      await computerService.create(data);
      toast.success("Computador criado com sucesso!");
    }
    setLocation("/computers");
  } catch (error: any) {
    console.error("Erro ao salvar:", error);
    toast.error(error.response?.data?.message || "Erro ao salvar computador");
  } finally {
    setLoading(false);
  }
};

  const handleCancel = () => {
    if (isDirty) {
      if (window.confirm("Tem alterações não salvas. Tem a certeza que deseja sair?")) {
        setLocation("/computers");
      }
    } else {
      setLocation("/computers");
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
        <div className="max-w-4xl mx-auto">
          <button
            onClick={handleCancel}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </button>

          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            {computerId ? "Editar Computador" : "Novo Computador"}
          </h1>

          <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-lg shadow p-6 space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Informações Básicas</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nome do Computador *</label>
                  <input
                    {...register("nameComputer")}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: Notebook Dell XPS"
                  />
                  {errors.nameComputer && <p className="text-red-600 text-sm mt-1">{errors.nameComputer.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Hostname *</label>
                  <input
                    {...register("hostname")}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: DESK-001"
                  />
                  {errors.hostname && <p className="text-red-600 text-sm mt-1">{errors.hostname.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Patrimônio *</label>
                  <input
                    {...register("patrimonio")}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: PAT-001"
                  />
                  {errors.patrimonio && <p className="text-red-600 text-sm mt-1">{errors.patrimonio.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Número de Série *</label>
                  <input
                    {...register("serialNumber")}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: SN123456"
                  />
                  {errors.serialNumber && <p className="text-red-600 text-sm mt-1">{errors.serialNumber.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Asset Tag</label>
                  <input
                    {...register("assetTag")}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: TAG001"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Categoria *</label>
                  <select
                    {...register("categoryId", { valueAsNumber: true })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Selecione uma categoria</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                  {errors.categoryId && <p className="text-red-600 text-sm mt-1">{errors.categoryId.message}</p>}
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Especificações Técnicas</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">CPU</label>
                  <input
                    {...register("cpu")}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: Intel i7-12700K"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">RAM (GB)</label>
                  <input
                    {...register("ramSizeInGB", { valueAsNumber: true })}
                    type="number"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: 16"
                  />
                  {errors.ramSizeInGB && <p className="text-red-600 text-sm mt-1">{errors.ramSizeInGB.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Armazenamento (GB)</label>
                  <input
                    {...register("storageSizeInGB", { valueAsNumber: true })}
                    type="number"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: 512"
                  />
                  {errors.storageSizeInGB && <p className="text-red-600 text-sm mt-1">{errors.storageSizeInGB.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Sistema Operacional</label>
                  <input
                    {...register("os")}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: Windows 11 Pro"
                  />
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Informações de Estoque</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Estado *</label>
                  <select
                    {...register("equipmentState")}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Selecione um estado</option>
                    <option value="NOVO">Novo</option>
                    <option value="USADO">Usado</option>
                    <option value="REPARADO">Reparado</option>
                    <option value="DANIFICADO">Danificado</option>
                    <option value="PARA_DESCARTE">Para Descarte</option>
                    <option value="DESCARTADO">Descartado</option>
                  </select>
                  {errors.equipmentState && <p className="text-red-600 text-sm mt-1">{errors.equipmentState.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Data de Compra *</label>
                  <input
                    {...register("purchaseDate")}
                    type="date"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {errors.purchaseDate && <p className="text-red-600 text-sm mt-1">{errors.purchaseDate.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Localização</label>
                  <select
                    {...register("locationId", { valueAsNumber: true })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Selecione uma localização</option>
                    {locations.map(loc => (
                      <option key={loc.id} value={loc.id}>{loc.paNumber} - {loc.floor}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="border-t pt-6">
              <button
                type="button"
                onClick={() => setShowAdminFields(!showAdminFields)}
                className="text-blue-600 hover:text-blue-700 font-medium text-sm mb-4"
              >
                {showAdminFields ? "▼" : "▶"} Campos Administrativos (Excel/Jira)
              </button>

              {showAdminFields && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-4 rounded-lg">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Data Recebimento</label>
                    <input
                      {...register("dataRecebimento")}
                      type="date"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Chamado Compra</label>
                    <input
                      {...register("chamadoCompra")}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: CC-001"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">SC</label>
                    <input
                      {...register("sc")}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: SC-001"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Pedido</label>
                    <input
                      {...register("pedido")}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: PED-001"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">NF</label>
                    <input
                      {...register("nf")}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: NF-001"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Centro Custo</label>
                    <input
                      {...register("centroCusto")}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: CC-001"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Ticket Jira</label>
                    <input
                      {...register("ticketJira")}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: PROJ-001"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Ticket Devolução Jira</label>
                    <input
                      {...register("ticketDevolucaoJira")}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: PROJ-002"
                    />
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Notas</label>
              <textarea
                {...register("notes")}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Adicione notas sobre o computador"
                rows={3}
              />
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
