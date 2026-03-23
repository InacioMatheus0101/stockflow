import {
  AssetStatus,
  EquipmentState,
  HistoryEventType,
  UserRole,
} from "@/types";

export const ASSET_STATUS_LABELS: Record<AssetStatus, string> = {
  [AssetStatus.EM_USO]: "Em Uso",
  [AssetStatus.EM_ESTOQUE]: "Em Estoque",
  [AssetStatus.EM_MANUTENCAO]: "Em Manutenção",
  [AssetStatus.DESCARTADO]: "Descartado",
  [AssetStatus.OBSOLETO]: "Obsoleto",
};

export const ASSET_STATUS_COLORS: Record<AssetStatus, string> = {
  [AssetStatus.EM_USO]: "bg-blue-100 text-blue-800",
  [AssetStatus.EM_ESTOQUE]: "bg-green-100 text-green-800",
  [AssetStatus.EM_MANUTENCAO]: "bg-yellow-100 text-yellow-800",
  [AssetStatus.DESCARTADO]: "bg-red-100 text-red-800",
  [AssetStatus.OBSOLETO]: "bg-gray-100 text-gray-800",
};

export const EQUIPMENT_STATE_LABELS: Record<EquipmentState, string> = {
  [EquipmentState.NOVO]: "Novo",
  [EquipmentState.USADO]: "Usado",
  [EquipmentState.REPARADO]: "Reparado",
  [EquipmentState.DANIFICADO]: "Danificado",
  [EquipmentState.PARA_DESCARTE]: "Para Descarte",
  [EquipmentState.DESCARTADO]: "Descartado",
};

export const HISTORY_EVENT_TYPE_LABELS: Record<HistoryEventType, string> = {
  [HistoryEventType.CRIACAO]: "Criação",
  [HistoryEventType.ALOCACAO]: "Alocação",
  [HistoryEventType.DEVOLUCAO]: "Devolução",
  [HistoryEventType.ATUALIZACAO]: "Atualização",
  [HistoryEventType.DESCARTE]: "Descarte",
  [HistoryEventType.INSTALACAO]: "Instalação",
};

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.ADMIN]: "Administrador",
  [UserRole.TECHNICIAN]: "Técnico",
};

export const PAGINATION_SIZES = [10, 20, 50];
