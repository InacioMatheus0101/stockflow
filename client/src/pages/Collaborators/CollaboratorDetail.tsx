import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { MainLayout } from "@/components/Layout/MainLayout";
import { collaboratorService } from "@/api/services/collaborator.service";
import { assetHistoryService, AssetHistoryResponse } from "@/api/services/asset-history.service";
import { Collaborator, AssetSimple, AssetStatus } from "@/types";
import { ArrowLeft, Loader2, Pencil, Package, Cpu, Zap, Keyboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ASSET_STATUS_LABELS, ASSET_STATUS_COLORS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";

function AssetTypeIcon({ type }: { type: string }) {
  switch (type?.toUpperCase()) {
    case "COMPUTER":
      return <Cpu className="w-4 h-4 text-blue-500" />;
    case "COMPONENT":
      return <Zap className="w-4 h-4 text-yellow-500" />;
    case "PERIPHERAL":
      return <Keyboard className="w-4 h-4 text-green-500" />;
    default:
      return <Package className="w-4 h-4 text-gray-500" />;
  }
}

function AssetTypeName({ type }: { type: string }) {
  switch (type?.toUpperCase()) {
    case "COMPUTER":
      return "Computador";
    case "COMPONENT":
      return "Componente";
    case "PERIPHERAL":
      return "Periférico";
    default:
      return type || "-";
  }
}

export default function CollaboratorDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const [collaborator, setCollaborator] = useState<Collaborator | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCollaborator();
  }, [id]);

  const loadCollaborator = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const res = await collaboratorService.getById(Number(id));
      setCollaborator(res.data as unknown as Collaborator);
    } catch (error) {
      toast.error("Erro ao carregar colaborador");
      setLocation("/collaborators");
    } finally {
      setLoading(false);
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

  if (!collaborator) {
    return (
      <MainLayout>
        <div className="text-center py-8">
          <p className="text-gray-500">Colaborador não encontrado</p>
        </div>
      </MainLayout>
    );
  }

  const assets: AssetSimple[] = (collaborator as any).assets || [];

  return (
    <MainLayout>
      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* Navegação */}
        <button
          onClick={() => setLocation("/collaborators")}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para Colaboradores
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Informações do Colaborador */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-start mb-6">
                <h1 className="text-2xl font-bold text-gray-900">{collaborator.name}</h1>
                <Button
                  onClick={() => setLocation(`/collaborators/${id}/edit`)}
                  variant="outline"
                  size="sm"
                  className="gap-2"
                >
                  <Pencil className="w-4 h-4" />
                  Editar
                </Button>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500 font-medium uppercase tracking-wide">Matrícula</p>
                  <p className="text-gray-900 font-semibold mt-1">{collaborator.matricula || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium uppercase tracking-wide">Departamento</p>
                  <p className="text-gray-900 font-semibold mt-1">{collaborator.department || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium uppercase tracking-wide">Ativos Alocados</p>
                  <p className="text-gray-900 font-semibold mt-1">
                    <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full text-sm font-medium">
                      <Package className="w-3.5 h-3.5" />
                      {assets.length} ativo{assets.length !== 1 ? "s" : ""}
                    </span>
                  </p>
                </div>
                {(collaborator as any).createdAt && (
                  <div>
                    <p className="text-sm text-gray-500 font-medium uppercase tracking-wide">Cadastrado em</p>
                    <p className="text-gray-900 font-semibold mt-1">
                      {formatDate((collaborator as any).createdAt)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Ativos Alocados */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Package className="w-5 h-5 text-blue-600" />
                Ativos Alocados
              </h2>

              {assets.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                  <Package className="w-12 h-12 mb-3 opacity-30" />
                  <p className="text-sm">Nenhum ativo alocado a este colaborador</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-200 bg-gray-50">
                        <th className="text-left px-4 py-3 font-semibold text-gray-700">Tipo</th>
                        <th className="text-left px-4 py-3 font-semibold text-gray-700">Patrimônio</th>
                        <th className="text-left px-4 py-3 font-semibold text-gray-700">Identificação</th>
                        <th className="text-left px-4 py-3 font-semibold text-gray-700">Status</th>
                        <th className="text-left px-4 py-3 font-semibold text-gray-700">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {assets.map((asset) => (
                        <tr key={asset.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <AssetTypeIcon type={(asset as any).assetType || ""} />
                              <span className="text-gray-700">
                                <AssetTypeName type={(asset as any).assetType || ""} />
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-gray-700 font-mono text-xs">
                            {(asset as any).patrimonio || "-"}
                          </td>
                          <td className="px-4 py-3 text-gray-700">
                            {(asset as any).name || (asset as any).hostname || (asset as any).serialNumber || "-"}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                                ASSET_STATUS_COLORS[(asset as any).status as AssetStatus] || "bg-gray-100 text-gray-800"
                              }`}
                            >
                              {ASSET_STATUS_LABELS[(asset as any).status as AssetStatus] || (asset as any).status}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <button
                              onClick={() => {
                                const type = ((asset as any).assetType || "").toUpperCase();
                                if (type === "COMPUTER") setLocation(`/computers/${asset.id}`);
                                else if (type === "COMPONENT") setLocation(`/components/${asset.id}`);
                                else if (type === "PERIPHERAL") setLocation(`/peripherals/${asset.id}`);
                              }}
                              className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                            >
                              Ver detalhes
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}