import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { MainLayout } from "@/components/Layout/MainLayout";
import { computerService } from "@/api/services/computer.service";
import { assetHistoryService, AssetHistoryResponse } from "@/api/services/asset-history.service";
import { Computer, Component } from "@/types";
import { ArrowLeft, Loader2, Settings, ArrowLeftRight, Cpu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { AssetAllocationModal } from "@/components/AssetAllocationModal";
import { SwapComponentModal } from "@/components/SwapComponentModal";

export default function ComputerDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const [computer, setComputer] = useState<Computer | null>(null);
  const [history, setHistory] = useState<AssetHistoryResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [showAllocationModal, setShowAllocationModal] = useState(false);
  const [swapTarget, setSwapTarget] = useState<Component | null>(null);

  useEffect(() => {
    loadComputer();
  }, [id]);

  const loadComputer = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const res = await computerService.getById(Number(id));
      setComputer(res.data);
      loadHistory(Number(id));
    } catch (error) {
      toast.error("Erro ao carregar computador");
      setLocation("/computers");
    } finally {
      setLoading(false);
    }
  };

  // ✅ CORRIGIDO: Adicionado suporte a paginação do histórico
  const loadHistory = async (computerId: number) => {
    try {
      setHistoryLoading(true);
      const res = await assetHistoryService.getHistoryByAssetId(computerId, 0, 20);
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
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      </MainLayout>
    );
  }

  if (!computer) {
    return (
      <MainLayout>
        <div className="text-center py-8">
          <p>Computador não encontrado</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto px-4 py-6">
        <button
          onClick={() => setLocation("/computers")}
          className="flex items-center text-blue-600 hover:text-blue-700 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Informações Básicas */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-start mb-6">
                <h1 className="text-3xl font-bold">{computer.nameComputer}</h1>
                <Button
                  onClick={() => setShowAllocationModal(true)}
                  className="gap-2"
                >
                  <Settings className="w-4 h-4" />
                  Gerenciar Alocação
                </Button>
              </div>

              {/* Informações Técnicas */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-sm text-gray-600">Hostname</p>
                  <p className="font-semibold">{computer.hostname}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Série</p>
                  <p className="font-semibold">{computer.serialNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Patrimônio</p>
                  <p className="font-semibold">{computer.patrimonio}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Asset Tag</p>
                  <p className="font-semibold">{computer.assetTag || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">CPU</p>
                  <p className="font-semibold">{computer.cpu || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">RAM</p>
                  <p className="font-semibold">{computer.ramSizeInGB}GB</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Armazenamento</p>
                  <p className="font-semibold">{computer.storageSizeInGB}GB</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">SO</p>
                  <p className="font-semibold">{computer.os || "-"}</p>
                </div>
              </div>

              {/* Status */}
              <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 rounded">
                <div>
                  <p className="text-sm text-gray-600">Status</p>
                  <p className="font-semibold">{computer.status}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Estado do Equipamento</p>
                  <p className="font-semibold">{computer.equipmentState}</p>
                </div>
              </div>

              {/* Alocação Atual */}
              <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-blue-50 rounded">
                <div>
                  <p className="text-sm text-gray-600">Colaborador</p>
                  <p className="font-semibold">{computer.user?.name || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Localização</p>
                  <p className="font-semibold">
                    {computer.location
                      ? `PA ${computer.location.paNumber} - ${computer.location.floor}`
                      : "-"}
                  </p>
                </div>
              </div>

              {/* Campos Administrativos */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Campos Administrativos</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Data de Recebimento</p>
                    <p className="font-semibold">{computer.dataRecebimento || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Chamado de Compra</p>
                    <p className="font-semibold">{computer.chamadoCompra || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">SC</p>
                    <p className="font-semibold">{computer.sc || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Pedido</p>
                    <p className="font-semibold">{computer.pedido || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">NF</p>
                    <p className="font-semibold">{computer.nf || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Centro de Custo</p>
                    <p className="font-semibold">{computer.centroCusto || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Ticket JIRA</p>
                    <p className="font-semibold">{computer.ticketJira || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Ticket Devolução JIRA</p>
                    <p className="font-semibold">{computer.ticketDevolucaoJira || "-"}</p>
                  </div>
                </div>
              </div>

              {/* Notas */}
              {computer.notes && (
                <div className="border-t pt-6 mt-6">
                  <h3 className="text-lg font-semibold mb-2">Notas</h3>
                  <p className="text-gray-700">{computer.notes}</p>
                </div>
              )}
            </div>

            {/* Componentes Instalados */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-2 mb-4">
                <Cpu className="w-5 h-5 text-blue-600" />
                <h2 className="text-xl font-bold">Componentes Instalados</h2>
                <span className="ml-auto text-sm text-gray-500">
                  {computer.components?.length || 0} componente(s)
                </span>
              </div>

              {!computer.components || computer.components.length === 0 ? (
                <p className="text-gray-500 text-sm italic">
                  Nenhum componente instalado neste computador.
                </p>
              ) : (
                <div className="space-y-3">
                  {computer.components.map((comp) => (
                    <div
                      key={comp.id}
                      className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 truncate">{comp.name}</p>
                        <p className="text-sm text-gray-500">
                          Série: {comp.serialNumber} &nbsp;|&nbsp; Pat: {comp.patrimonio}
                        </p>
                        {comp.model && (
                          <p className="text-xs text-gray-400">{comp.model}</p>
                        )}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="ml-3 flex-shrink-0 gap-1 text-orange-600 border-orange-300 hover:bg-orange-50"
                        onClick={() => setSwapTarget(comp)}
                      >
                        <ArrowLeftRight className="w-3 h-3" />
                        Trocar
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Histórico */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-4">Histórico</h2>

            {historyLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            ) : history.length === 0 ? (
              <p className="text-gray-500 text-sm">Nenhum evento registrado</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {history.map((event) => (
                  <div key={event.id} className="border-l-4 border-blue-500 pl-3 py-2">
                    <p className="text-sm font-semibold">{event.eventType}</p>
                    <p className="text-xs text-gray-600 mt-1">{event.details}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(event.eventDate).toLocaleDateString("pt-BR")}
                    </p>
                    {event.associatedUser && (
                      <p className="text-xs text-gray-500">
                        Por: {event.associatedUser.name}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal de Alocação */}
      <AssetAllocationModal
        assetId={computer.id}
        assetName={computer.nameComputer}
        currentStatus={computer.status}
        currentCollaborator={
          computer.user ? { id: computer.user.id, name: computer.user.name } : undefined
        }
        currentLocation={computer.location}
        isOpen={showAllocationModal}
        onClose={() => setShowAllocationModal(false)}
        onSuccess={() => {
          loadComputer();
          setShowAllocationModal(false);
        }}
      />

      {/* Modal de Troca de Componente */}
      {swapTarget && (
        <SwapComponentModal
          isOpen={!!swapTarget}
          onClose={() => setSwapTarget(null)}
          onSuccess={() => {
            loadComputer();
            setSwapTarget(null);
          }}
          computerId={computer.id}
          componentToUninstall={swapTarget}
        />
      )}
    </MainLayout>
  );
}
