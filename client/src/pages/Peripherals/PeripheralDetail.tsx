import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { MainLayout } from "@/components/Layout/MainLayout";
import { peripheralService } from "@/api/services/peripheral.service";
import { assetHistoryService, AssetHistoryResponse } from "@/api/services/asset-history.service";
import { Peripheral } from "@/types";
import { ArrowLeft, Loader2, Pencil, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ASSET_STATUS_LABELS, ASSET_STATUS_COLORS, EQUIPMENT_STATE_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import { AssetAllocationModal } from "@/components/AssetAllocationModal";

export default function PeripheralDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const [peripheral, setPeripheral] = useState<Peripheral | null>(null);
  const [history, setHistory] = useState<AssetHistoryResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [showAllocationModal, setShowAllocationModal] = useState(false);

  useEffect(() => {
    loadPeripheral();
  }, [id]);

  const loadPeripheral = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const res = await peripheralService.getById(Number(id));
      setPeripheral(res.data);
      loadHistory(Number(id));
    } catch (error) {
      toast.error("Erro ao carregar periférico");
      setLocation("/peripherals");
    } finally {
      setLoading(false);
    }
  };

  // ✅ CORRIGIDO: Adicionado suporte a paginação do histórico
  const loadHistory = async (assetId: number) => {
    try {
      setHistoryLoading(true);
      const res = await assetHistoryService.getHistoryByAssetId(assetId, 0, 20);
      setHistory(res.data.content);  // Extrai content do Pagination
    } catch (error) {
      console.error("Erro ao carregar histórico:", error);
    } finally {
      setHistoryLoading(false);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="flex justify-center items-center h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      </MainLayout>
    );
  }

  if (!peripheral) {
    return (
      <MainLayout>
        <div className="text-center py-8">
          <p className="text-gray-500">Periférico não encontrado</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* Navegação */}
        <button
          onClick={() => setLocation("/peripherals")}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para Periféricos
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Informações Principais */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">{peripheral.name}</h1>
                  <p className="text-gray-500 mt-1">{peripheral.type} {peripheral.model ? `— ${peripheral.model}` : ""}</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => setLocation(`/peripherals/${id}/edit`)}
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
                    ASSET_STATUS_COLORS[peripheral.status] || "bg-gray-100 text-gray-800"
                  }`}
                >
                  {ASSET_STATUS_LABELS[peripheral.status] || peripheral.status}
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700">
                  {EQUIPMENT_STATE_LABELS[peripheral.equipmentState] || peripheral.equipmentState}
                </span>
              </div>

              {/* Dados Técnicos */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-sm text-gray-500">Patrimônio</p>
                  <p className="font-semibold text-gray-900">{peripheral.patrimonio || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Asset Tag</p>
                  <p className="font-semibold text-gray-900">{peripheral.assetTag || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Número de Série</p>
                  <p className="font-semibold text-gray-900 font-mono text-sm">{peripheral.serialNumber || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Data de Compra</p>
                  <p className="font-semibold text-gray-900">{formatDate(peripheral.purchaseDate)}</p>
                </div>
              </div>

              {/* Alocação Atual */}
              <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-blue-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-500">Colaborador</p>
                  <p className="font-semibold text-gray-900">{peripheral.user?.name || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Localização</p>
                  <p className="font-semibold text-gray-900">
                    {peripheral.location
                      ? `PA ${peripheral.location.paNumber} - ${peripheral.location.floor}`
                      : "-"}
                  </p>
                </div>
                {peripheral.computer && (
                  <div className="col-span-2">
                    <p className="text-sm text-gray-500">Computador Vinculado</p>
                    <p className="font-semibold text-gray-900">
                      {(peripheral.computer as any).nameComputer || (peripheral.computer as any).hostname || "-"}
                    </p>
                  </div>
                )}
              </div>

              {/* Campos Administrativos */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Campos Administrativos</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Data de Recebimento</p>
                    <p className="font-semibold text-gray-900">{peripheral.dataRecebimento ? formatDate(peripheral.dataRecebimento) : "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Chamado de Compra</p>
                    <p className="font-semibold text-gray-900">{peripheral.chamadoCompra || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">SC</p>
                    <p className="font-semibold text-gray-900">{peripheral.sc || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Pedido</p>
                    <p className="font-semibold text-gray-900">{peripheral.pedido || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">NF</p>
                    <p className="font-semibold text-gray-900">{peripheral.nf || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Centro de Custo</p>
                    <p className="font-semibold text-gray-900">{peripheral.centroCusto || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Ticket JIRA</p>
                    <p className="font-semibold text-gray-900">{peripheral.ticketJira || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Ticket Devolução JIRA</p>
                    <p className="font-semibold text-gray-900">{peripheral.ticketDevolucaoJira || "-"}</p>
                  </div>
                </div>
              </div>

              {/* Notas */}
              {peripheral.notes && (
                <div className="border-t pt-6 mt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Notas</h3>
                  <p className="text-gray-700">{peripheral.notes}</p>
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

      <AssetAllocationModal
        assetId={peripheral.id}
        assetName={peripheral.name}
        currentStatus={peripheral.status}
        currentCollaborator={
          peripheral.user ? { id: peripheral.user.id, name: peripheral.user.name } : undefined
        }
        currentLocation={peripheral.location}
        isOpen={showAllocationModal}
        onClose={() => setShowAllocationModal(false)}
        onSuccess={() => {
          loadPeripheral();
          setShowAllocationModal(false);
        }}
      />
    </MainLayout>
  );
}