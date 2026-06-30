import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { assetAllocationService } from "@/api/services/asset-allocation.service";
import { collaboratorService } from "@/api/services/collaborator.service";
import { locationService } from "@/api/services/location.service";
import { Collaborator, Location, AssetStatus, AssetSimpleResponseDTO } from "@/types";  // ✅ CORRIGIDO: Adicionado AssetSimpleResponseDTO
import { toast } from "sonner";
import { Loader2, AlertCircle } from "lucide-react";

// ✅ CORRIGIDO: Adicionado tipo para retorno de dados atualizados
interface AssetAllocationModalProps {
  assetId: number;
  assetName: string;
  currentStatus: AssetStatus;
  currentCollaborator?: { id: number; name: string };
  currentLocation?: { id: number; paNumber: string; floor: string };
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updatedAsset?: AssetSimpleResponseDTO) => void;  // Pode receber dados atualizados
}

export function AssetAllocationModal({
  assetId,
  assetName,
  currentStatus,
  currentCollaborator,
  currentLocation,
  isOpen,
  onClose,
  onSuccess,
}: AssetAllocationModalProps) {
  const [action, setAction] = useState<"assign-collaborator" | "assign-location" | "unassign" | "dispose" | null>(null);
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [selectedCollaboratorId, setSelectedCollaboratorId] = useState<number | null>(null);
  const [selectedLocationId, setSelectedLocationId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  const loadData = async () => {
    try {
      const [collabRes, locRes] = await Promise.all([
        collaboratorService.getAll({ page: 0, size: 1000 }),
        locationService.getAll({ page: 0, size: 1000 }),
      ]);
      setCollaborators(collabRes.data.content);
      setLocations(locRes.data.content);
    } catch (error) {
      toast.error("Erro ao carregar dados");
    }
  };

  const handleAssignCollaborator = async () => {
    // REGRA: Não pode alocar a colaborador se estiver em localização
    if (currentLocation) {
      toast.error("Não é possível alocar a colaborador enquanto o ativo estiver em uma localização. Devolva ao estoque primeiro.");
      return;
    }

    if (!selectedCollaboratorId) {
      toast.error("Selecione um colaborador");
      return;
    }

    setLoading(true);
    try {
      const response = await assetAllocationService.assignToCollaborator(assetId, selectedCollaboratorId);
      const updatedAsset = response.data;  // ✅ CORRIGIDO: Captura dados retornados
      toast.success("Ativo alocado ao colaborador com sucesso");
      onSuccess(updatedAsset);  // Passa dados atualizados
      handleClose();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Erro ao alocar ativo");
    } finally {
      setLoading(false);
    }
  };

  const handleAssignLocation = async () => {
    // REGRA: Não pode alocar a localização se estiver com colaborador
    if (currentCollaborator) {
      toast.error("Não é possível alocar a localização enquanto o ativo estiver com um colaborador. Devolva ao estoque primeiro.");
      return;
    }

    if (!selectedLocationId) {
      toast.error("Selecione uma localização");
      return;
    }

    setLoading(true);
    try {
      const response = await assetAllocationService.assignToLocation(assetId, selectedLocationId);
      const updatedAsset = response.data;  // ✅ CORRIGIDO: Captura dados retornados
      toast.success("Ativo alocado à localização com sucesso");
      onSuccess(updatedAsset);  // Passa dados atualizados
      handleClose();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Erro ao alocar ativo");
    } finally {
      setLoading(false);
    }
  };

  const handleUnassign = async () => {
    setLoading(true);
    try {
      const response = await assetAllocationService.unassignToStock(assetId);
      const updatedAsset = response.data;  // ✅ CORRIGIDO: Captura dados retornados
      toast.success("Ativo devolvido ao estoque com sucesso");
      onSuccess(updatedAsset);  // Passa dados atualizados
      handleClose();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Erro ao devolver ativo");
    } finally {
      setLoading(false);
    }
  };

  const handleDispose = async () => {
    if (!confirm("Tem certeza que deseja descartar este ativo? Esta ação não pode ser desfeita.")) {
      return;
    }

    setLoading(true);
    try {
      const response = await assetAllocationService.disposeAsset(assetId);
      const updatedAsset = response.data;  // ✅ CORRIGIDO: Captura dados retornados
      toast.success("Ativo descartado com sucesso");
      onSuccess(updatedAsset);  // Passa dados atualizados
      handleClose();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Erro ao descartar ativo");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setAction(null);
    setSelectedCollaboratorId(null);
    setSelectedLocationId(null);
    onClose();
  };

  // Determinar quais ações estão disponíveis baseado na regra de negócio
  const canAllocateToCollaborator = !currentLocation; // Só se NÃO estiver em localização
  const canAllocateToLocation = !currentCollaborator; // Só se NÃO estiver com colaborador
  const canUnassign = currentCollaborator || currentLocation; // Se estiver alocado
  const canDispose = currentStatus === "EM_ESTOQUE"; // Só se estiver em estoque

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Gerenciar Alocação - {assetName}</DialogTitle>
        </DialogHeader>

        {!action ? (
          <div className="space-y-3">
            {/* Status Atual */}
            <div className="p-3 bg-gray-100 rounded text-sm">
              <p><strong>Status Atual:</strong> {currentStatus}</p>
              {currentCollaborator && (
                <p><strong>Colaborador:</strong> {currentCollaborator.name}</p>
              )}
              {currentLocation && (
                <p><strong>Localização:</strong> PA {currentLocation.paNumber} - {currentLocation.floor}</p>
              )}
            </div>

            {/* REGRA DE NEGÓCIO: Mostrar aviso se estiver em localização */}
            {currentLocation && !currentCollaborator && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded flex gap-2">
                <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-yellow-800">
                  <strong>Aviso:</strong> Este ativo está em uma localização. Devolva ao estoque antes de alocar a um colaborador.
                </p>
              </div>
            )}

            {/* REGRA DE NEGÓCIO: Mostrar aviso se estiver com colaborador */}
            {currentCollaborator && !currentLocation && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded flex gap-2">
                <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-yellow-800">
                  <strong>Aviso:</strong> Este ativo está com um colaborador. Devolva ao estoque antes de alocar a uma localização.
                </p>
              </div>
            )}

            {/* Botões de Ação */}
            <Button
              onClick={() => setAction("assign-collaborator")}
              className="w-full"
              variant="outline"
              disabled={!canAllocateToCollaborator}
              title={!canAllocateToCollaborator ? "Devolva ao estoque primeiro" : ""}
            >
              Alocar a Colaborador
            </Button>

            <Button
              onClick={() => setAction("assign-location")}
              className="w-full"
              variant="outline"
              disabled={!canAllocateToLocation}
              title={!canAllocateToLocation ? "Devolva ao estoque primeiro" : ""}
            >
              Alocar a Localização
            </Button>

            {canUnassign && (
              <Button
                onClick={() => setAction("unassign")}
                className="w-full"
                variant="outline"
              >
                Devolver ao Estoque
              </Button>
            )}

            {canDispose && (
              <Button
                onClick={() => setAction("dispose")}
                className="w-full"
                variant="destructive"
              >
                Descartar Ativo
              </Button>
            )}
          </div>
        ) : action === "assign-collaborator" ? (
          <div className="space-y-3">
            <select
              value={selectedCollaboratorId || ""}
              onChange={(e) => setSelectedCollaboratorId(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Selecione um colaborador</option>
              {collaborators.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.matricula})
                </option>
              ))}
            </select>

            <div className="flex gap-2">
              <Button
                onClick={handleAssignCollaborator}
                disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Alocar"}
              </Button>
              <Button onClick={() => setAction(null)} variant="outline" className="flex-1">
                Voltar
              </Button>
            </div>
          </div>
        ) : action === "assign-location" ? (
          <div className="space-y-3">
            <select
              value={selectedLocationId || ""}
              onChange={(e) => setSelectedLocationId(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Selecione uma localização</option>
              {locations.map((l) => (
                <option key={l.id} value={l.id}>
                  PA {l.paNumber} - {l.floor}
                </option>
              ))}
            </select>

            <div className="flex gap-2">
              <Button
                onClick={handleAssignLocation}
                disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Alocar"}
              </Button>
              <Button onClick={() => setAction(null)} variant="outline" className="flex-1">
                Voltar
              </Button>
            </div>
          </div>
        ) : action === "unassign" ? (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">
              Tem certeza que deseja devolver este ativo ao estoque?
            </p>

            <div className="flex gap-2">
              <Button
                onClick={handleUnassign}
                disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirmar"}
              </Button>
              <Button onClick={() => setAction(null)} variant="outline" className="flex-1">
                Cancelar
              </Button>
            </div>
          </div>
        ) : action === "dispose" ? (
          <div className="space-y-3">
            <p className="text-sm text-red-600">
              ⚠️ Tem certeza que deseja descartar este ativo? Esta ação não pode ser desfeita.
            </p>

            <div className="flex gap-2">
              <Button
                onClick={handleDispose}
                disabled={loading}
                className="flex-1 bg-red-600 hover:bg-red-700"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Descartar"}
              </Button>
              <Button onClick={() => setAction(null)} variant="outline" className="flex-1">
                Cancelar
              </Button>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}