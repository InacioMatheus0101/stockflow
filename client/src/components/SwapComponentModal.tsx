import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { computerService } from "@/api/services/computer.service";
import { componentService } from "@/api/services/component.service";
import { Component } from "@/types";
import { toast } from "sonner";
import { Loader2, ArrowLeftRight } from "lucide-react";

interface SwapComponentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  computerId: number;
  componentToUninstall: Component;
}

export function SwapComponentModal({
  isOpen,
  onClose,
  onSuccess,
  computerId,
  componentToUninstall,
}: SwapComponentModalProps) {
  const [availableComponents, setAvailableComponents] = useState<Component[]>([]);
  const [selectedComponentId, setSelectedComponentId] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [loadingComponents, setLoadingComponents] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadAvailableComponents();
      setSelectedComponentId("");
    }
  }, [isOpen]);

  const loadAvailableComponents = async () => {
    try {
      setLoadingComponents(true);
      const res = await componentService.getAll({
        status: "EM_ESTOQUE",
        size: 100,
      });
      // Filtrar componentes do mesmo tipo/nome para facilitar a troca
      setAvailableComponents(res.data.content || []);
    } catch (error) {
      toast.error("Erro ao carregar componentes disponíveis");
    } finally {
      setLoadingComponents(false);
    }
  };

  const handleSwap = async () => {
    if (!selectedComponentId) {
      toast.error("Selecione o componente substituto");
      return;
    }
    try {
      setLoading(true);
      await computerService.swapComponent(computerId, {
        componentToUninstallId: componentToUninstall.id,
        componentToInstallId: Number(selectedComponentId),
      });
      toast.success("Componente trocado com sucesso!");
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Erro ao trocar componente");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ArrowLeftRight className="w-5 h-5 text-blue-600" />
            Trocar Componente
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Componente a ser removido */}
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-xs font-semibold text-red-600 uppercase mb-1">Componente a remover</p>
            <p className="font-semibold text-gray-900">{componentToUninstall.name}</p>
            <p className="text-sm text-gray-500">
              Série: {componentToUninstall.serialNumber} &nbsp;|&nbsp; Patrimônio: {componentToUninstall.patrimonio}
            </p>
          </div>

          {/* Seta de troca */}
          <div className="flex justify-center">
            <ArrowLeftRight className="w-5 h-5 text-gray-400" />
          </div>

          {/* Componente substituto */}
          <div>
            <Label className="text-sm font-medium text-gray-700 mb-1 block">
              Componente substituto (em estoque)
            </Label>
            {loadingComponents ? (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                Carregando componentes...
              </div>
            ) : availableComponents.length === 0 ? (
              <p className="text-sm text-gray-500 italic">
                Nenhum componente disponível em estoque.
              </p>
            ) : (
              <Select value={selectedComponentId} onValueChange={setSelectedComponentId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o componente substituto..." />
                </SelectTrigger>
                <SelectContent>
                  {availableComponents.map((comp) => (
                    <SelectItem key={comp.id} value={String(comp.id)}>
                      {comp.name} — {comp.serialNumber} (Pat: {comp.patrimonio})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button
            onClick={handleSwap}
            disabled={loading || !selectedComponentId}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Trocando...
              </>
            ) : (
              <>
                <ArrowLeftRight className="w-4 h-4 mr-2" />
                Confirmar Troca
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
