import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { MainLayout } from "@/components/Layout/MainLayout";
import { componentService } from "@/api/services/component.service";
import { categoryService } from "@/api/services/category.service";
import { locationService } from "@/api/services/location.service";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { ArrowLeft, Loader2 } from "lucide-react";
import { EquipmentState, Category, Location } from "@/types";

const EQUIPMENT_STATE_OPTIONS = [
  { value: EquipmentState.NOVO, label: "Novo" },
  { value: EquipmentState.USADO, label: "Usado" },
  { value: EquipmentState.REPARADO, label: "Reparado" },
  { value: EquipmentState.DANIFICADO, label: "Danificado" },
  { value: EquipmentState.PARA_DESCARTE, label: "Para Descarte" },
  { value: EquipmentState.DESCARTADO, label: "Descartado" },
];

interface FormState {
  name: string;
  serialNumber: string;
  categoryId: string;
  equipmentState: EquipmentState;
  purchaseDate: string;
  model: string;
  assetTag: string;
  patrimonio: string;
  locationId: string;
  notes: string;
  dataRecebimento: string;
  chamadoCompra: string;
  sc: string;
  pedido: string;
  nf: string;
  centroCusto: string;
  ticketJira: string;
  ticketDevolucaoJira: string;
}

const EMPTY_FORM: FormState = {
  name: "",
  serialNumber: "",
  categoryId: "",
  equipmentState: EquipmentState.NOVO,
  purchaseDate: "",
  model: "",
  assetTag: "",
  patrimonio: "",
  locationId: "",
  notes: "",
  dataRecebimento: "",
  chamadoCompra: "",
  sc: "",
  pedido: "",
  nf: "",
  centroCusto: "",
  ticketJira: "",
  ticketDevolucaoJira: "",
};

interface ComponentFormProps {
  componentId?: number;
}

export default function ComponentForm({ componentId }: ComponentFormProps) {
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!!componentId);
  const [categories, setCategories] = useState<Category[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [isDirty, setIsDirty] = useState(false);
  // ✅ ADICIONADO: Estado para verificar se tem colaborador (apenas para desabilitar campo visualmente)
  const [hasCollaborator, setHasCollaborator] = useState(false);

  const set = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setIsDirty(true);
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  useEffect(() => {
    Promise.all([
      categoryService.getAll({ size: 200 }).then((res) =>
        setCategories((res.data as any).content || res.data)
      ),
      locationService.getAll({ size: 200 }).then((res) =>
        setLocations((res.data as any).content || res.data)
      ),
    ]).catch(() => toast.error("Erro ao carregar dados"));
  }, []);

  useEffect(() => {
    if (componentId) {
      componentService
        .getById(componentId)
        .then((res) => {
          const d = res.data;
          // ✅ ADICIONADO: Verificar se tem colaborador
          setHasCollaborator(!!d.user);
          setForm({
            name: d.name || "",
            serialNumber: d.serialNumber || "",
            categoryId: d.category?.id ? String(d.category.id) : "",
            equipmentState: d.equipmentState || EquipmentState.NOVO,
            purchaseDate: d.purchaseDate || "",
            model: d.model || "",
            assetTag: d.assetTag || "",
            patrimonio: d.patrimonio || "",
            locationId: d.location?.id ? String(d.location.id) : "",
            notes: d.notes || "",
            dataRecebimento: d.dataRecebimento || "",
            chamadoCompra: d.chamadoCompra || "",
            sc: d.sc || "",
            pedido: d.pedido || "",
            nf: d.nf || "",
            centroCusto: d.centroCusto || "",
            ticketJira: d.ticketJira || "",
            ticketDevolucaoJira: d.ticketDevolucaoJira || "",
          });
        })
        .catch((error) => {
          toast.error(error.response?.data?.message || "Erro ao carregar componente");
          setLocation("/components");
        })
        .finally(() => setInitialLoading(false));
    } else {
      setInitialLoading(false);
    }
  }, [componentId, setLocation]);

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) newErrors.name = "Nome é obrigatório";
    if (!form.serialNumber.trim()) newErrors.serialNumber = "Número de série é obrigatório";
    if (!componentId && !form.categoryId) newErrors.categoryId = "Categoria é obrigatória";
    if (!form.equipmentState) newErrors.equipmentState = "Estado é obrigatório";
    if (!form.purchaseDate) newErrors.purchaseDate = "Data de Compra é obrigatória";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    // ✅ REMOVIDO: Validação agora está no backend (mais segura e centralizada)
    try {
      // Montar payload apenas com campos preenchidos
      const payload: any = {};
      Object.entries(form).forEach(([key, value]) => {
        if (value === "" || value === null || value === undefined) return;
        // Converter IDs numéricos
        if (key === "categoryId" || key === "locationId") {
          const num = Number(value);
          if (!isNaN(num) && num > 0) payload[key] = num;
        } else {
          payload[key] = value;
        }
      });

      if (componentId) {
        await componentService.update(componentId, payload);
        toast.success("Componente atualizado com sucesso!");
      } else {
        await componentService.create(payload);
        toast.success("Componente criado com sucesso!");
      }
      setLocation("/components");
    } catch (error: any) {
      // Tratar erros de validação do Spring (@Valid)
      const data = error.response?.data;
      if (data?.errors && Array.isArray(data.errors)) {
        const msgs = data.errors.map((e: any) => e.defaultMessage || e.message).join(", ");
        toast.error(msgs);
      } else if (data?.fieldErrors) {
        const msgs = Object.values(data.fieldErrors).join(", ");
        toast.error(String(msgs));
      } else {
        toast.error(data?.message || "Erro ao salvar componente");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (isDirty) {
      if (window.confirm("Tem alterações não salvas. Tem a certeza que deseja sair?")) {
        setLocation("/components");
      }
    } else {
      setLocation("/components");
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

  const inputClass =
    "w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent";
  const labelClass = "block text-sm font-medium text-gray-700 mb-2";
  // ✅ ADICIONADO: Classe para campo desabilitado
  const disabledInputClass = `${inputClass} bg-gray-100 cursor-not-allowed opacity-60`;

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto px-4 py-6">
        <button
          onClick={handleCancel}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para Componentes
        </button>

        <div className="bg-white rounded-lg shadow p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            {componentId ? "Editar Componente" : "Novo Componente"}
          </h1>

          <form onSubmit={handleSubmit} className="space-y-8">

            {/* ── Dados Básicos ── */}
            <section>
              <h2 className="text-base font-semibold text-gray-700 border-b pb-2 mb-4">
                Dados Básicos
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Nome *</label>
                  <input
                    value={form.name}
                    onChange={(e) => set("name", e.target.value)}
                    className={inputClass}
                    placeholder="Ex: Memória RAM"
                  />
                  {errors.name && <p className="text-red-600 text-sm mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label className={labelClass}>Número de Série *</label>
                  <input
                    value={form.serialNumber}
                    onChange={(e) => set("serialNumber", e.target.value)}
                    className={inputClass}
                    placeholder="Ex: SN-123456"
                  />
                  {errors.serialNumber && (
                    <p className="text-red-600 text-sm mt-1">{errors.serialNumber}</p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Categoria *</label>
                  <select
                    value={form.categoryId}
                    onChange={(e) => set("categoryId", e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Selecione uma categoria</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={String(cat.id)}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  {errors.categoryId && (
                    <p className="text-red-600 text-sm mt-1">{errors.categoryId}</p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Estado do Equipamento *</label>
                  <select
                    value={form.equipmentState}
                    onChange={(e) => set("equipmentState", e.target.value as EquipmentState)}
                    className={inputClass}
                  >
                    {EQUIPMENT_STATE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  {errors.equipmentState && (
                    <p className="text-red-600 text-sm mt-1">{errors.equipmentState}</p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Modelo</label>
                  <input
                    value={form.model}
                    onChange={(e) => set("model", e.target.value)}
                    className={inputClass}
                    placeholder="Ex: Kingston DDR4 8GB"
                  />
                </div>

                <div>
                  <label className={labelClass}>Patrimônio</label>
                  <input
                    value={form.patrimonio}
                    onChange={(e) => set("patrimonio", e.target.value)}
                    className={inputClass}
                    placeholder="Ex: PAT-00001"
                  />
                </div>

                <div>
                  <label className={labelClass}>Asset Tag</label>
                  <input
                    value={form.assetTag}
                    onChange={(e) => set("assetTag", e.target.value)}
                    className={inputClass}
                    placeholder="Ex: TAG-00001"
                  />
                </div>

                <div>
                  <label className={labelClass}>Data de Compra *</label>
                  <input
                    type="date"
                    value={form.purchaseDate}
                    onChange={(e) => set("purchaseDate", e.target.value)}
                    className={inputClass}
                  />
                  {errors.purchaseDate && (
                    <p className="text-red-600 text-sm mt-1">{errors.purchaseDate}</p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>
                    Localização
                    {hasCollaborator && (
                      <span className="text-red-600 text-xs ml-2">(Desabilitado: alocado a colaborador)</span>
                    )}
                  </label>
                  <select
                    value={form.locationId}
                    onChange={(e) => set("locationId", e.target.value)}
                    className={hasCollaborator ? disabledInputClass : inputClass}
                    disabled={hasCollaborator}  // ✅ MANTIDO: Desabilita o campo visualmente
                  >
                    <option value="">Sem localização</option>
                    {locations.map((loc) => (
                      <option key={loc.id} value={String(loc.id)}>
                        PA {loc.paNumber} - {loc.floor}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>Notas</label>
                  <textarea
                    value={form.notes}
                    onChange={(e) => set("notes", e.target.value)}
                    className={inputClass}
                    placeholder="Observações adicionais"
                    rows={3}
                  />
                </div>
              </div>
            </section>

            {/* ── Campos Administrativos ── */}
            <section>
              <h2 className="text-base font-semibold text-gray-700 border-b pb-2 mb-4">
                Campos Administrativos
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Data de Recebimento</label>
                  <input
                    type="date"
                    value={form.dataRecebimento}
                    onChange={(e) => set("dataRecebimento", e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Chamado de Compra</label>
                  <input
                    value={form.chamadoCompra}
                    onChange={(e) => set("chamadoCompra", e.target.value)}
                    className={inputClass}
                    placeholder="Ex: CC-123456"
                  />
                </div>

                <div>
                  <label className={labelClass}>SC</label>
                  <input
                    value={form.sc}
                    onChange={(e) => set("sc", e.target.value)}
                    className={inputClass}
                    placeholder="Ex: SC-123456"
                  />
                </div>

                <div>
                  <label className={labelClass}>Pedido</label>
                  <input
                    value={form.pedido}
                    onChange={(e) => set("pedido", e.target.value)}
                    className={inputClass}
                    placeholder="Ex: PED-123456"
                  />
                </div>

                <div>
                  <label className={labelClass}>NF</label>
                  <input
                    value={form.nf}
                    onChange={(e) => set("nf", e.target.value)}
                    className={inputClass}
                    placeholder="Ex: NF-123456"
                  />
                </div>

                <div>
                  <label className={labelClass}>Centro de Custo</label>
                  <input
                    value={form.centroCusto}
                    onChange={(e) => set("centroCusto", e.target.value)}
                    className={inputClass}
                    placeholder="Ex: CC-001"
                  />
                </div>

                <div>
                  <label className={labelClass}>Ticket JIRA</label>
                  <input
                    value={form.ticketJira}
                    onChange={(e) => set("ticketJira", e.target.value)}
                    className={inputClass}
                    placeholder="Ex: JIRA-123456"
                  />
                </div>

                <div>
                  <label className={labelClass}>Ticket Devolução JIRA</label>
                  <input
                    value={form.ticketDevolucaoJira}
                    onChange={(e) => set("ticketDevolucaoJira", e.target.value)}
                    className={inputClass}
                    placeholder="Ex: JIRA-654321"
                  />
                </div>
              </div>
            </section>

            {/* ── Botões ── */}
            <div className="flex gap-3 justify-end pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={loading}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  componentId ? "Atualizar" : "Criar"
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </MainLayout>
  );
}
