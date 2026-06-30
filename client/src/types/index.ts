// Enums
export enum AssetStatus {
  EM_USO = "EM_USO",
  EM_ESTOQUE = "EM_ESTOQUE",
  EM_MANUTENCAO = "EM_MANUTENCAO",
  DESCARTADO = "DESCARTADO",
  OBSOLETO = "OBSOLETO",
}

export enum EquipmentState {
  NOVO = "NOVO",
  USADO = "USADO",
  REPARADO = "REPARADO",
  DANIFICADO = "DANIFICADO",
  PARA_DESCARTE = "PARA_DESCARTE",
  DESCARTADO = "DESCARTADO",
}

export enum AssetType {
  COMPUTER = "COMPUTER",
  COMPONENT = "COMPONENT",
  PERIPHERAL = "PERIPHERAL",
}

export enum HistoryEventType {
  CRIACAO = "CRIACAO",
  ALOCACAO = "ALOCACAO",
  DEVOLUCAO = "DEVOLUCAO",
  ATUALIZACAO = "ATUALIZACAO",
  DESCARTE = "DESCARTE",
  INSTALACAO = "INSTALACAO",
}

export enum UserRole {
  ADMIN = "ADMIN",
  TECHNICIAN = "TECHNICIAN",
}

// Auth Types
export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
}

export interface UserResponse {
  id: number;
  username: string;
  roles: UserRole[];
}

// Simple Types (for relationships)
export interface ComputerSimple {
  id: number;
  patrimonio: string;
  hostname: string;
}

export interface CollaboratorSimple {
  id: number;
  name: string;
  matricula: string;
  department: string;
}

export interface AssetSimple {
  id: number;
  patrimonio: string;
  type: AssetType;
}

// ✅ CORRIGIDO: Adicionado para retorno de endpoints de alocação
export interface AssetSimpleResponseDTO {
  id: number;
  assetTag: string;
  status: AssetStatus;
  name: string;
}

// Main Entity Types
export interface Computer {
  nameComputer: string;
  id: number;
  patrimonio: string;
  hostname: string;
  serialNumber: string;
  assetTag?: string;
  cpu?: string;
  ramSizeInGB: number;
  storageSizeInGB: number;
  os?: string;
  status: AssetStatus;
  equipmentState: EquipmentState;
  purchaseDate: string;
  notes?: string;

  // Relacionamentos
  location: Location;
  category: Category;
  user: CollaboratorSimple | null;
  components: Component[];
  history: AssetHistory[];

  // Campos administrativos
  dataRecebimento?: string;
  chamadoCompra?: string;
  sc?: string;
  pedido?: string;
  nf?: string;
  centroCusto?: string;
  ticketJira?: string;
  ticketDevolucaoJira?: string;

  // Auditoria
  createdAt: string;
  updatedAt: string;
}

export interface Component {
  id: number;
  patrimonio: string;
  name: string;
  model?: string;
  serialNumber: string;
  assetTag?: string;
  status: AssetStatus;
  equipmentState: EquipmentState;
  purchaseDate: string;
  notes?: string;

  // Relacionamentos
  category: Category;
  location: Location;
  computer?: ComputerSimple;
  user?: CollaboratorSimple;

  // Campos administrativos
  dataRecebimento?: string;
  chamadoCompra?: string;
  sc?: string;
  pedido?: string;
  nf?: string;
  centroCusto?: string;
  ticketJira?: string;
  ticketDevolucaoJira?: string;

  // Auditoria
  createdAt: string;
  updatedAt: string;
}

export interface Peripheral {
  id: number;
  patrimonio: string;
  type: string;
  name: string;
  model?: string;
  serialNumber: string;
  assetTag?: string;
  status: AssetStatus;
  equipmentState: EquipmentState;
  purchaseDate: string;
  notes?: string;

  // Relacionamentos
  location: Location;
  computer?: ComputerSimple;
  user?: CollaboratorSimple;

  // Campos administrativos
  dataRecebimento?: string;
  chamadoCompra?: string;
  sc?: string;
  pedido?: string;
  nf?: string;
  centroCusto?: string;
  ticketJira?: string;
  ticketDevolucaoJira?: string;

  // Auditoria
  createdAt: string;
  updatedAt: string;
}

export interface Collaborator {
  id: number;
  name: string;
  matricula: string;
  department: string;
  assets: AssetSimple[];
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: number;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface Location {
  id: number;
  paNumber: string;
  floor: string;
  sector?: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: number;
  username: string;
  roles: UserRole[];
  createdAt: string;
  updatedAt: string;
}

export interface AssetHistory {
  id: number;
  eventType: HistoryEventType;
  details: string;
  eventDate: string;
  associatedUser?: CollaboratorSimple;
}

// Pagination
// ✅ CORRIGIDO: Campos renomeados para corresponder ao Spring Data Page
export interface Pagination<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;        // Página atual (era currentPageNumber)
  size: number;          // Tamanho da página (era pageSize)
}

// API Error
export interface ApiError {
  statusCode: number;
  message: string;
  path: string;
  timestamp: string;
  validationErrors?: Record<string, string>;
}

// DTO Types (for API requests)
export interface ComputerCreateDTO {
  patrimonio: string;
  hostname: string;
  serialNumber: string;
  categoryId: number;
  equipmentState: EquipmentState;
  purchaseDate: string;
  ramSizeInGB: number;
  storageSizeInGB: number;
  assetTag?: string;
  cpu?: string;
  os?: string;
  notes?: string;
  locationId?: number;
  dataRecebimento?: string;
  chamadoCompra?: string;
  sc?: string;
  pedido?: string;
  nf?: string;
  centroCusto?: string;
  ticketJira?: string;
  ticketDevolucaoJira?: string;
}

export interface ComputerUpdateDTO extends Partial<ComputerCreateDTO> {}

export interface ComponentCreateDTO {
  patrimonio: string;
  name: string;
  serialNumber: string;
  categoryId: number;
  equipmentState: EquipmentState;
  purchaseDate: string;
  model?: string;
  assetTag?: string;
  notes?: string;
  locationId?: number;
  dataRecebimento?: string;
  chamadoCompra?: string;
  sc?: string;
  pedido?: string;
  nf?: string;
  centroCusto?: string;
  ticketJira?: string;
  ticketDevolucaoJira?: string;
}

export interface ComponentUpdateDTO extends Partial<ComponentCreateDTO> {}

export interface PeripheralCreateDTO {
  patrimonio: string;
  type: string;
  name: string;
  serialNumber: string;
  categoryId: number;
  equipmentState: EquipmentState;
  purchaseDate: string;
  model?: string;
  assetTag?: string;
  notes?: string;
  locationId?: number;
  dataRecebimento?: string;
  chamadoCompra?: string;
  sc?: string;
  pedido?: string;
  nf?: string;
  centroCusto?: string;
  ticketJira?: string;
  ticketDevolucaoJira?: string;
}

export interface PeripheralUpdateDTO extends Partial<PeripheralCreateDTO> {}

export interface CollaboratorCreateDTO {
  name: string;
  matricula: string;
  department: string;
}

export interface CollaboratorUpdateDTO extends Partial<CollaboratorCreateDTO> {}

export interface CategoryCreateDTO {
  name: string;
}

export interface CategoryUpdateDTO extends Partial<CategoryCreateDTO> {}

export interface LocationCreateDTO {
  paNumber: string;
  floor: string;
  sector?: string;
  description?: string;
}

export interface LocationUpdateDTO extends Partial<LocationCreateDTO> {}

export interface UserCreateDTO {
  username: string;
  password: string;
  roles: UserRole[];
}

export interface UserUpdateDTO extends Partial<UserCreateDTO> {}

export interface SwapComponentRequestDTO {
  componentToUninstallId: number;
  componentToInstallId: number;
}

// KPI Response
export interface KpiResponse {
  totalAssets: number;
  assignedAssets: number;
  availableAssets: number;
  inMaintenanceAssets: number;
  discardedAssets: number;
}

export type AssetsByStatusResponse = Record<AssetStatus, number>


// Toast
export interface Toast {
  id: string;
  type: "success" | "error" | "warning" | "info";
  message: string;
  duration?: number;
}

// Auth Context
export interface AuthContextType {
  user: UserResponse | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  refreshAccessToken: () => Promise<void>;
}
