import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { MainLayout } from "@/components/Layout/MainLayout";
import { componentService } from "@/api/services/component.service";
import { assetHistoryService, AssetHistoryResponse } from "@/api/services/asset-history.service";
import { computerService } from "@/api/services/computer.service";
import { Component, Computer, Pagination as PaginationType } from "@/types";
import { ArrowLeft, Loader2, Pencil, Settings, MonitorDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ASSET_STATUS_LABELS, ASSET_STATUS_COLORS, EQUIPMENT_STATE_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import { AssetAllocationModal } from "@/components/AssetAllocationModal";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function ComponentDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const [component, setComponent] = useState<Component | null>(null);
  const [history, setHistory] = useState<AssetHistoryResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [showAllocationModal, setShowAllocationModal] = useState(false);

  // Estado do modal de instalação
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [computers, setComputers] = useState<Computer[]>([]);
  const [selectedComputerId, setSelectedComputerId] = useState<string>("");
  const [loadingComputers, setLoadingComputers] = useState(false);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    loadComponent();
  }, [id]);

  const loadComponent = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const res = await componentService.getById(Number(id));
      setComponent(res.data);
      loadHistory(Number(id));
    } catch (error) {
      toast.error("Erro ao carregar componente");
      setLocation("/components");
    } finally {
      setLoading(false);
    }
  };

  const loadHistory = async (assetId: number) => {
    try {
      setHistoryLoading(true);
      const res = await assetHistoryService.getHistoryByAssetId(assetId);
      // ✅ CORRIGIDO: Extrair content do Pagination
      setHistory(res.data.content || []);
    } catch (error) {
      console.error("Erro ao carregar histórico:", error);
    } finally {
      setHistoryLoading(false);
    }
  };

  const openInstallModal = async () => {
    setShowInstallModal(true);
    setSelectedComputerId("");
    try {
      setLoadingComputers(true);
      const res = await computerService.getAll({ size: 200 });
      setComputers((res.data as any).content || []);
    } catch (error) {
      toast.error("Erro ao carregar computadores");
    } finally {
      setLoadingComputers(false);
    }
  };

  const handleInstall = async () => {
    if (!selectedComputerId || !component) return;
    try {
      setInstalling(true);
      await componentService.installInComputer(component.id, Number(selectedComputerId));
      toast.success("Componente instalado com sucesso!");
      setShowInstallModal(false);
      loadComponent();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Erro ao instalar componente");
    } finally {
      setInstalling(false);
    }
  };

  // ✅ ADICIONADO: Callback para atualizar componente após alocação
  const handleAllocationSuccess = () => {
    loadComponent();
    setShowAllocationModal(false);
    toast.success("Alocação atualizada com sucesso!");
  };

  // Debug: Log dos dados passados ao modal
  useEffect(() => {
    if (component && showAllocationModal) {
      console.log("ComponentDetail - Modal aberto com dados:", {
        user: component.user,
        location: component.location,
        currentCollaborator: component.user ? { id: component.user.id, name: component.user.name } : undefined,
        currentLocation: component.location ? { id: component.location.id, paNumber: component.location.paNumber, floor: component.location.floor } : undefined,
      });
    }
  }, [showAllocationModal, component]);

  if (loading) {
    return (
      <MainLayout>
        <div className="flex justify-center items-center h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      </MainLayout>
    );
  }

  if (!component) {
    return (
      <MainLayout>
        <div className="text-center py-8">
          <p className="text-gray-500">Componente não encontrado</p>
        </div>
      </MainLayout>
    );
  }

  const isInStock = component.status === "EM_ESTOQUE";

  return (
    <MainLayout>
      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* Navegação */}
        <button
          onClick={() => setLocation("/components")}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para Componentes
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Informações Principais */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">{component.name}</h1>
                  {component.model && (
                    <p className="text-gray-500 mt-1">{component.model}</p>
                  )}
                </div>
                <div className="flex gap-2 flex-wrap justify-end">
                  {isInStock && (
                    <Button
                      onClick={openInstallModal}
                      size="sm"
                      variant="outline"
                      className="gap-2 text-green-700 border-green-400 hover:bg-green-50"
                    >
                      <MonitorDown className="w-4 h-4" />
                      Instalar em Computador
                    </Button>
                  )}
                  <Button
                    onClick={() => setLocation(`/components/${id}/edit`)}
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <Pencil className="w-4 h-4" />
                    Editar
                  </Button>
                  <Button
                    onClick={() => setShowAllocationModal(true)}
                    size="sm"
                    className="gap-2"
                  >
                    <Settings className="w-4 h-4" />
                    Gerenciar Alocação
                  </Button>
                </div>
              </div>

              {/* Status e Estado */}
              <div className="flex gap-3 mb-6">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    ASSET_STATUS_COLORS[component.status] || "bg-gray-100 text-gray-800"
                  }`}
                >
                  {ASSET_STATUS_LABELS[component.status] || component.status}
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700">
                  {EQUIPMENT_STATE_LABELS[component.equipmentState] || component.equipmentState}
                </span>
              </div>

              {/* Dados Técnicos */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-sm text-gray-500">Patrimônio</p>
                  <p className="font-semibold text-gray-900">{component.patrimonio || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Asset Tag</p>
                  <p className="font-semibold text-gray-900">{component.assetTag || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Número de Série</p>
                  <p className="font-semibold text-gray-900 font-mono text-sm">{component.serialNumber || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Categoria</p>
                  <p className="font-semibold text-gray-900">{component.category?.name || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Data de Compra</p>
                  <p className="font-semibold text-gray-900">{formatDate(component.purchaseDate)}</p>
                </div>
              </div>

              {/* Alocação Atual */}
              <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-blue-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-500">Colaborador</p>
                  <p className="font-semibold text-gray-900">{component.user?.name || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Localização</p>
                  <p className="font-semibold text-gray-900">
                    {component.location
                      ? `PA ${component.location.paNumber} - ${component.location.floor}`
                      : "-"}
                  </p>
                </div>
                {component.computer && (
                  <div className="col-span-2">
                    <p className="text-sm text-gray-500">Computador Instalado</p>
                    <button
                      className="font-semibold text-blue-600 hover:underline text-left"
                      onClick={() => setLocation(`/computers/${component.computer!.id}`)}
                    >
                      {(component.computer as any).hostname || `ID ${component.computer.id}`}
                    </button>
                  </div>
                )}
              </div>

              {/* Campos Administrativos */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Campos Administrativos</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Data de Recebimento</p>
                    <p className="font-semibold text-gray-900">
                      {component.dataRecebimento ? formatDate(component.dataRecebimento) : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Chamado de Compra</p>
                    <p className="font-semibold text-gray-900">{component.chamadoCompra || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">SC</p>
                    <p className="font-semibold text-gray-900">{component.sc || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Pedido</p>
                    <p className="font-semibold text-gray-900">{component.pedido || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">NF</p>
                    <p className="font-semibold text-gray-900">{component.nf || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Centro de Custo</p>
                    <p className="font-semibold text-gray-900">{component.centroCusto || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Ticket JIRA</p>
                    <p className="font-semibold text-gray-900">{component.ticketJira || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Ticket Devolução JIRA</p>
                    <p className="font-semibold text-gray-900">{component.ticketDevolucaoJira || "-"}</p>
                  </div>
                </div>
              </div>

              {/* Notas */}
              {component.notes && (
                <div className="border-t pt-6 mt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Notas</h3>
                  <p className="text-gray-700">{component.notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Histórico */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Histórico</h2>
              {historyLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                </div>
              ) : history.length === 0 ? (
                <p className="text-gray-500 text-sm">Nenhum evento registrado</p>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {history.map((event) => (
                    <div key={event.id} className="border-l-4 border-blue-500 pl-3 py-2">
                      <p className="text-sm font-semibold text-gray-900">{event.eventType}</p>
                      <p className="text-xs text-gray-600 mt-1">{event.details}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(event.eventDate).toLocaleDateString("pt-BR")}
                      </p>
                      {event.associatedUser && (
                        <p className="text-xs text-gray-500">Por: {event.associatedUser.name}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Alocação */}
      {component && (
        <AssetAllocationModal
          assetId={component.id}
          assetName={component.name}
          currentStatus={component.status}
          currentCollaborator={
            component.user ? { id: component.user.id, name: component.user.name } : undefined
          }
          currentLocation={
            component.location ? { id: component.location.id, paNumber: component.location.paNumber, floor: component.location.floor } : undefined
          }
          isOpen={showAllocationModal}
          onClose={() => setShowAllocationModal(false)}
          onSuccess={handleAllocationSuccess}
        />
      )}

      {/* Modal de Instalação em Computador */}
      <Dialog open={showInstallModal} onOpenChange={setShowInstallModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MonitorDown className="w-5 h-5 text-green-600" />
              Instalar em Computador
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-xs font-semibold text-green-700 uppercase mb-1">Componente</p>
              <p className="font-semibold text-gray-900">{component.name}</p>
              <p className="text-sm text-gray-500">
                Série: {component.serialNumber} &nbsp;|&nbsp; Pat: {component.patrimonio}
              </p>
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700 mb-1 block">
                Selecione o computador de destino
              </Label>
              {loadingComputers ? (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Carregando computadores...
                </div>
              ) : computers.length === 0 ? (
                <p className="text-sm text-gray-500 italic">Nenhum computador encontrado.</p>
              ) : (
                <Select value={selectedComputerId} onValueChange={setSelectedComputerId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um computador..." />
                  </SelectTrigger>
                  <SelectContent>
                    {computers.map((comp) => (
                      <SelectItem key={comp.id} value={String(comp.id)}>
                        {comp.hostname} — Pat: {comp.patrimonio}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowInstallModal(false)}
              disabled={installing}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleInstall}
              disabled={installing || !selectedComputerId}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {installing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Instalando...
                </>
              ) : (
                <>
                  <MonitorDown className="w-4 h-4 mr-2" />
                  Confirmar Instalação
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
