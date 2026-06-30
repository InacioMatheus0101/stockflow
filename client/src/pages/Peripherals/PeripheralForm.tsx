import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { MainLayout } from "@/components/Layout/MainLayout";
import { peripheralService } from "@/api/services/peripheral.service";
import { locationService } from "@/api/services/location.service";
import { computerService } from "@/api/services/computer.service";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { ArrowLeft, Loader2 } from "lucide-react";
import { EquipmentState, Location, Computer } from "@/types";

const createPeripheralSchema = z.object({
  type: z.string().min(1, "Tipo é obrigatório"),
  name: z.string().min(1, "Nome é obrigatório"),
  serialNumber: z.string().min(1, "Número de série é obrigatório"),
  equipmentState: z.nativeEnum(EquipmentState),
  dataRecebimento: z.string().min(1, "Data de recebimento é obrigatória"),
  purchaseDate: z.string().optional().nullable(),
  model: z.string().optional().nullable(),
  patrimonio: z.string().optional().nullable(),
  assetTag: z.string().optional().nullable(),
  locationId: z.union([z.number(), z.string()]).optional().nullable().transform(val => val === "" ? null : Number(val)),
  computerId: z.union([z.number(), z.string()]).optional().nullable().transform(val => val === "" ? null : Number(val)),
  notes: z.string().optional().nullable(),
  chamadoCompra: z.string().optional().nullable(),
  sc: z.string().optional().nullable(),
  pedido: z.string().optional().nullable(),
  nf: z.string().optional().nullable(),
  centroCusto: z.string().optional().nullable(),
  ticketJira: z.string().optional().nullable(),
  ticketDevolucaoJira: z.string().optional().nullable(),
});

const editPeripheralSchema = createPeripheralSchema.partial();

type CreateFormData = z.output<typeof createPeripheralSchema>;
type EditFormData = z.output<typeof editPeripheralSchema>;

interface PeripheralFormProps {
  peripheralId?: number;
}

export default function PeripheralForm({ peripheralId }: PeripheralFormProps) {
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!!peripheralId);
  const [locations, setLocations] = useState<Location[]>([]);
  const [computers, setComputers] = useState<Computer[]>([]);
  const [showAdminFields, setShowAdminFields] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
  } = useForm<CreateFormData>({
    resolver: zodResolver(peripheralId ? editPeripheralSchema : createPeripheralSchema) as any,
  });

  useEffect(() => {
    Promise.all([
      locationService.getAll().then(res => setLocations((res.data as any).content || res.data)),
      computerService.getAll().then(res => setComputers((res.data as any).content || res.data)),
    ]).catch(() => toast.error("Erro ao carregar dados"));
  }, []);

  useEffect(() => {
    if (peripheralId) {
      peripheralService
        .getById(peripheralId)
        .then((res) => {
          const data = res.data;
          reset({
            type: data.type || "",
            name: data.name || "",
            serialNumber: data.serialNumber || "",
            equipmentState: data.equipmentState,
            dataRecebimento: data.dataRecebimento || "",
            purchaseDate: data.purchaseDate ?? null,
            model: data.model,
            patrimonio: data.patrimonio,
            assetTag: data.assetTag,
            locationId: data.location?.id ?? null,
            computerId: data.computer?.id ?? null,
            notes: data.notes,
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
          const message = error.response?.data?.message || "Erro ao carregar periférico";
          toast.error(message);
          setLocation("/peripherals");
        })
        .finally(() => {
          setInitialLoading(false);
        });
    } else {
      setInitialLoading(false);
    }
  }, [peripheralId, reset, setLocation]);

  const onSubmit = async (data: CreateFormData) => {
    setLoading(true);

    const payload = {
      ...data,
      locationId: data.locationId ?? null,
      computerId: data.computerId ?? null,
      model: data.model ?? null,
      patrimonio: data.patrimonio ?? null,
      assetTag: data.assetTag ?? null,
      notes: data.notes ?? null,
      purchaseDate: data.purchaseDate ?? null,
      chamadoCompra: data.chamadoCompra ?? null,
      sc: data.sc ?? null,
      pedido: data.pedido ?? null,
      nf: data.nf ?? null,
      centroCusto: data.centroCusto ?? null,
      ticketJira: data.ticketJira ?? null,
      ticketDevolucaoJira: data.ticketDevolucaoJira ?? null,
    };

    try {
      if (peripheralId) {
        await peripheralService.update(peripheralId, payload as any);
        toast.success("Periférico atualizado com sucesso!");
      } else {
        await peripheralService.create(payload as any);
        toast.success("Periférico criado com sucesso!");
      }
      setLocation("/peripherals");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Erro ao salvar periférico");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (isDirty) {
      if (window.confirm("Tem alterações não salvas. Deseja realmente sair?")) {
        setLocation("/peripherals");
      }
    } else {
      setLocation("/peripherals");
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
            {peripheralId ? "Editar Periférico" : "Novo Periférico"}
          </h1>

          <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-lg shadow p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tipo *</label>
                <input
                  {...register("type")}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: Mouse, Teclado, Monitor"
                />
                {errors.type && <p className="text-red-600 text-sm mt-1">{errors.type.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nome *</label>
                <input
                  {...register("name")}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: Mouse Logitech"
                />
                {errors.name && <p className="text-red-600 text-sm mt-1">{errors.name.message}</p>}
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Data de Recebimento *</label>
                <input
                  {...register("dataRecebimento")}
                  type="date"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.dataRecebimento && <p className="text-red-600 text-sm mt-1">{errors.dataRecebimento.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Modelo</label>
                <input
                  {...register("model")}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: MX Master 3"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Patrimônio</label>
                <input
                  {...register("patrimonio")}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: PAT001"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Asset Tag</label>
                <input
                  {...register("assetTag")}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: TAG001"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Localização</label>
                <select
                  {...register("locationId")}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Selecione uma localização (Opcional)</option>
                  {locations.map(loc => (
                    <option key={loc.id} value={loc.id}>{loc.paNumber} - {loc.floor}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Computador</label>
                <select
                  {...register("computerId")}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Selecione um computador (Opcional)</option>
                  {computers.map(comp => (
                    <option key={comp.id} value={comp.id}>{comp.nameComputer || comp.hostname}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Notas</label>
                <textarea
                  {...register("notes")}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Observações adicionais"
                  rows={3}
                />
              </div>
            </div>

            {/* Campos Administrativos */}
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
                    <label className="block text-sm font-medium text-gray-700 mb-2">Data de Compra</label>
                    <input
                      {...register("purchaseDate")}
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
                    <label className="block text-sm font-medium text-gray-700 mb-2">Centro de Custo</label>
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