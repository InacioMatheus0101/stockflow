import apiClient from "@/api/client";
import { LoginResponse, UserResponse } from "@/types";


// ============================================================================
// FUNÇÕES AUXILIARES
// ============================================================================

const decodeToken = (token: string): any => {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error("Erro ao decodificar token:", error);
    return null;
  }
};


const isTokenExpired = (token: string): boolean => {
  const decoded = decodeToken(token);
  if (!decoded || !decoded.exp) return true;

  // exp está em segundos, Date.now() em milissegundos
  const expirationTime = decoded.exp * 1000;
  const currentTime = Date.now();

  return expirationTime <= currentTime;
};


const isValidToken = (token: string): boolean => {
  if (!token || typeof token !== "string") return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false; // JWT deve ter 3 partes

  try {
    decodeToken(token);
    return true;
  } catch {
    return false;
  }
};

// ============================================================================
// SERVIÇO DE AUTENTICAÇÃO
// ============================================================================

export const authService = {

  login: (username: string, password: string) =>
    apiClient.post<LoginResponse>("/auth", { username, password }),


  refresh: (refreshToken: string) =>
    apiClient.post<LoginResponse>("/auth/refresh", { refreshToken }),


  getCurrentUser: (accessToken: string): UserResponse | null => {
    // Validar token
    if (!isValidToken(accessToken)) {
      console.warn("Token inválido ou malformado");
      return null;
    }

    // Verificar expiração
    if (isTokenExpired(accessToken)) {
      console.warn("Token expirado");
      return null;
    }

    const decoded = decodeToken(accessToken);
    if (!decoded) return null;

    return {
      id: decoded.id || 0,
      username: decoded.sub || "", // 'sub' contém o username no JWT
      roles: decoded.roles || [],
    };
  },


  setTokens: (accessToken: string, refreshToken: string) => {
    if (!isValidToken(accessToken) || !isValidToken(refreshToken)) {
      throw new Error("Tokens inválidos");
    }

    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);
  },

 
  getTokens: () => ({
    accessToken: localStorage.getItem("accessToken"),
    refreshToken: localStorage.getItem("refreshToken"),
  }),


  clearTokens: () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
  },

  isAuthenticated: (accessToken: string | null): boolean => {
    if (!accessToken) return false;
    return isValidToken(accessToken) && !isTokenExpired(accessToken);
  },
};
