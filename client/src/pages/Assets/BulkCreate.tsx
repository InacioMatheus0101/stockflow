import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { MainLayout } from "@/components/Layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { categoryService } from "@/api/services/category.service";
import { locationService } from "@/api/services/location.service";
import { collaboratorService } from "@/api/services/collaborator.service";
import apiClient from "@/api/client";
import { AssetType, Category, Location, Collaborator } from "@/types";
import { toast } from "sonner";
import { ArrowLeft, Plus, Trash2, Loader2, PackagePlus } from "lucide-react";

interface AssetRow {
  id: number;
  patrimonio: string;
  serialNumber: string;
  hostname: string;
  model: string;
  assetTag: string;
}

const ASSET_TYPE_LABELS: Record<AssetType, string> = {
  [AssetType.COMPUTER]: "Computador",
  [AssetType.COMPONENT]: "Componente",
  [AssetType.PERIPHERAL]: "Periférico",
};

let rowIdCounter = 1;

function createRow(): AssetRow {
  return {
    id: rowIdCounter++,
    patrimonio: "",
    serialNumber: "",
    hostname: "",
    model: "",
    assetTag: "",
  };
}

export default function BulkCreate() {
  const [, setLocation] = useLocation();

  // Campos comuns
  const [assetType, setAssetType] = useState<AssetType>(AssetType.COMPUTER);
  const [categoryId, setCategoryId] = useState<string>("");
  const [locationId, setLocationId] = useState<string>("");
  const [collaboratorId, setCollaboratorId] = useState<string>("");
  const [acquisitionDate, setAcquisitionDate] = useState<string>("");
  const [invoiceNumber, setInvoiceNumber] = useState<string>("");
  const [purchaseOrder, setPurchaseOrder] = useState<string>("");
  const [purchaseTicket, setPurchaseTicket] = useState<string>("");
  const [ticketNumber, setTicketNumber] = useState<string>("");

  // Dados de cada ativo
  const [rows, setRows] = useState<AssetRow[]>([createRow()]);

  // Dados auxiliares
  const [categories, setCategories] = useState<Category[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadAuxData();
  }, []);

  const loadAuxData = async () => {
    try {
      setLoadingData(true);
      const [catRes, locRes, colRes] = await Promise.all([
        categoryService.getAll({ size: 200 }),
        locationService.getAll({ size: 200 }),
        collaboratorService.getAll({ size: 200 }),
      ]);
      setCategories((catRes.data as any).content || catRes.data || []);
      setLocations((locRes.data as any).content || locRes.data || []);
      setCollaborators((colRes.data as any).content || colRes.data || []);
    } catch (error) {
      toast.error("Erro ao carregar dados auxiliares");
    } finally {
      setLoadingData(false);
    }
  };

  const addRow = () => {
    setRows((prev) => [...prev, createRow()]);
  };

  const removeRow = (id: number) => {
    if (rows.length === 1) {
      toast.error("É necessário ao menos um ativo na lista");
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const updateRow = (id: number, field: keyof AssetRow, value: string) => {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: value } : r))
    );
  };

  const handleSubmit = async () => {
    // Validações básicas
    if (!categoryId) {
      toast.error("Selecione uma categoria");
      return;
    }
    for (const row of rows) {
      if (!row.patrimonio.trim()) {
        toast.error(`Preencha o patrimônio de todos os ativos`);
        return;
      }
      if (!row.serialNumber.trim()) {
        toast.error(`Preencha o número de série de todos os ativos`);
        return;
      }
      if (assetType === AssetType.COMPUTER && !row.hostname.trim()) {
        toast.error(`Preencha o hostname de todos os computadores`);
        return;
      }
    }

    try {
      setSubmitting(true);
      const payload = {
        assetType,
        categoryId: Number(categoryId),
        acquisitionDate: acquisitionDate || undefined,
        invoiceNumber: invoiceNumber || undefined,
        purchaseOrder: purchaseOrder || undefined,
        purchaseTicket: purchaseTicket || undefined,
        ticketNumber: ticketNumber || undefined,
        locationId: locationId ? Number(locationId) : undefined,
        collaboratorId: collaboratorId ? Number(collaboratorId) : undefined,
        assets: rows.map((r) => ({
          patrimonio: r.patrimonio.trim(),
          serialNumber: r.serialNumber.trim(),
          hostname: r.hostname.trim() || r.patrimonio.trim(),
          model: r.model.trim() || undefined,
          assetTag: r.assetTag.trim() || undefined,
        })),
      };

      await apiClient.post("/assets/bulk/create", payload);
      toast.success(`${rows.length} ativo(s) cadastrado(s) com sucesso!`);

      // Redirecionar para a lista correta
      if (assetType === AssetType.COMPUTER) setLocation("/computers");
      else if (assetType === AssetType.COMPONENT) setLocation("/components");
      else setLocation("/peripherals");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Erro ao cadastrar ativos em lote");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header */}
        <button
          onClick={() => setLocation("/computers")}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </button>

        <div className="flex items-center gap-3 mb-8">
          <PackagePlus className="w-8 h-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Cadastro em Lote</h1>
            <p className="text-gray-500 mt-1">
              Cadastre múltiplos ativos de uma só vez com dados comuns compartilhados
            </p>
          </div>
        </div>

        {loadingData ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Dados Comuns */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Dados Comuns da Compra</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Tipo de Ativo */}
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-1 block">
                    Tipo de Ativo <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={assetType}
                    onValueChange={(v) => setAssetType(v as AssetType)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(ASSET_TYPE_LABELS).map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Categoria */}
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-1 block">
                    Categoria <span className="text-red-500">*</span>
                  </Label>
                  <Select value={categoryId} onValueChange={setCategoryId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione..." />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={String(cat.id)}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Data de Aquisição */}
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-1 block">
                    Data de Aquisição
                  </Label>
                  <Input
                    type="date"
                    value={acquisitionDate}
                    onChange={(e) => setAcquisitionDate(e.target.value)}
                  />
                </div>

                {/* Nota Fiscal */}
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-1 block">
                    Nota Fiscal (NF)
                  </Label>
                  <Input
                    placeholder="Ex: NF-12345"
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                  />
                </div>

                {/* Pedido */}
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-1 block">
                    Pedido / SC
                  </Label>
                  <Input
                    placeholder="Ex: SC-00123"
                    value={purchaseOrder}
                    onChange={(e) => setPurchaseOrder(e.target.value)}
                  />
                </div>

                {/* Chamado de Compra */}
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-1 block">
                    Chamado de Compra
                  </Label>
                  <Input
                    placeholder="Ex: CHM-00456"
                    value={purchaseTicket}
                    onChange={(e) => setPurchaseTicket(e.target.value)}
                  />
                </div>

                {/* Ticket TI */}
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-1 block">
                    Ticket TI (JIRA)
                  </Label>
                  <Input
                    placeholder="Ex: TI-00789"
                    value={ticketNumber}
                    onChange={(e) => setTicketNumber(e.target.value)}
                  />
                </div>

                {/* Localização */}
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-1 block">
                    Localização (opcional)
                  </Label>
                  <Select
                    value={locationId || "none"}
                    onValueChange={(v) => setLocationId(v === "none" ? "" : v)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sem localização" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Sem localização</SelectItem>
                      {locations.map((loc) => (
                        <SelectItem key={loc.id} value={String(loc.id)}>
                          PA {loc.paNumber} - {loc.floor}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Colaborador */}
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-1 block">
                    Colaborador (opcional)
                  </Label>
                  <Select
                    value={collaboratorId || "none"}
                    onValueChange={(v) => setCollaboratorId(v === "none" ? "" : v)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sem colaborador" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Sem colaborador</SelectItem>
                      {collaborators.map((col) => (
                        <SelectItem key={col.id} value={String(col.id)}>
                          {col.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Tabela de Ativos */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  Ativos a Cadastrar
                  <span className="ml-2 text-sm font-normal text-gray-500">
                    ({rows.length} item{rows.length !== 1 ? "s" : ""})
                  </span>
                </h2>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addRow}
                  className="gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Adicionar Linha
                </Button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-2 px-2 font-medium text-gray-600 w-8">#</th>
                      <th className="text-left py-2 px-2 font-medium text-gray-600">
                        Patrimônio <span className="text-red-500">*</span>
                      </th>
                      <th className="text-left py-2 px-2 font-medium text-gray-600">
                        Nº Série <span className="text-red-500">*</span>
                      </th>
                      {assetType === AssetType.COMPUTER && (
                        <th className="text-left py-2 px-2 font-medium text-gray-600">
                          Hostname <span className="text-red-500">*</span>
                        </th>
                      )}
                      <th className="text-left py-2 px-2 font-medium text-gray-600">Modelo</th>
                      <th className="text-left py-2 px-2 font-medium text-gray-600">Asset Tag</th>
                      <th className="w-10"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, index) => (
                      <tr key={row.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-2 px-2 text-gray-400 text-center">{index + 1}</td>
                        <td className="py-2 px-2">
                          <Input
                            placeholder="PAT-00001"
                            value={row.patrimonio}
                            onChange={(e) => updateRow(row.id, "patrimonio", e.target.value)}
                            className="h-8 text-sm"
                          />
                        </td>
                        <td className="py-2 px-2">
                          <Input
                            placeholder="SN-XXXXXXX"
                            value={row.serialNumber}
                            onChange={(e) => updateRow(row.id, "serialNumber", e.target.value)}
                            className="h-8 text-sm font-mono"
                          />
                        </td>
                        {assetType === AssetType.COMPUTER && (
                          <td className="py-2 px-2">
                            <Input
                              placeholder="PC-NOME"
                              value={row.hostname}
                              onChange={(e) => updateRow(row.id, "hostname", e.target.value)}
                              className="h-8 text-sm"
                            />
                          </td>
                        )}
                        <td className="py-2 px-2">
                          <Input
                            placeholder="Opcional"
                            value={row.model}
                            onChange={(e) => updateRow(row.id, "model", e.target.value)}
                            className="h-8 text-sm"
                          />
                        </td>
                        <td className="py-2 px-2">
                          <Input
                            placeholder="Opcional"
                            value={row.assetTag}
                            onChange={(e) => updateRow(row.id, "assetTag", e.target.value)}
                            className="h-8 text-sm"
                          />
                        </td>
                        <td className="py-2 px-2">
                          <button
                            onClick={() => removeRow(row.id)}
                            className="text-gray-400 hover:text-red-500 transition-colors p-1"
                            title="Remover linha"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Adicionar linha rápida */}
              <button
                onClick={addRow}
                className="mt-3 w-full py-2 border-2 border-dashed border-gray-200 rounded-lg text-gray-400 hover:border-blue-300 hover:text-blue-500 transition-colors text-sm flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Adicionar mais um ativo
              </button>
            </div>

            {/* Botões de Ação */}
            <div className="flex justify-end gap-3 pb-8">
              <Button
                variant="outline"
                onClick={() => setLocation("/computers")}
                disabled={submitting}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={submitting}
                className="bg-blue-600 hover:bg-blue-700 text-white gap-2 min-w-[160px]"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Cadastrando...
                  </>
                ) : (
                  <>
                    <PackagePlus className="w-4 h-4" />
                    Cadastrar {rows.length} Ativo{rows.length !== 1 ? "s" : ""}
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
