import { authService } from "@/api/services/auth.service";
import { AuthContextType, UserResponse } from "@/types";
import React, { createContext, useCallback, useEffect, useState } from "react";

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Eventos de sincronização entre abas
 * 
 * Usados para sincronizar estado de autenticação entre múltiplas abas
 * do navegador usando BroadcastChannel
 */
const STORAGE_EVENTS = {
  LOGIN: "auth:login",
  LOGOUT: "auth:logout",
  TOKEN_REFRESH: "auth:token_refresh",
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // =========================================================================
  // EFEITO 1: Carregar tokens do localStorage ao montar
  // =========================================================================
  useEffect(() => {
    const storedAccessToken = localStorage.getItem("accessToken");
    const storedRefreshToken = localStorage.getItem("refreshToken");

    if (storedAccessToken && storedRefreshToken) {
      // Validar tokens
      if (!authService.isAuthenticated(storedAccessToken)) {
        // Token expirado ou inválido, limpar
        authService.clearTokens();
        setIsLoading(false);
        return;
      }

      setAccessToken(storedAccessToken);
      setRefreshToken(storedRefreshToken);

      // Decodificar o token para obter dados do utilizador
      const userResponse = authService.getCurrentUser(storedAccessToken);
      if (userResponse) {
        setUser(userResponse);
      } else {
        // Se falhar, limpar tokens
        authService.clearTokens();
      }
    }
    setIsLoading(false);
  }, []);

  // =========================================================================
  // EFEITO 2: Sincronizar com Storage Events (fallback)
  // =========================================================================
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      // Detectar logout em outra aba
      if (e.key === "accessToken" && e.newValue === null) {
        console.log("Logout detectado em outra aba (Storage Event)");
        setUser(null);
        setAccessToken(null);
        setRefreshToken(null);
      }

      // Detectar login em outra aba
      if (e.key === "accessToken" && e.newValue && e.oldValue === null) {
        console.log("Login detectado em outra aba (Storage Event)");
        const storedRefreshToken = localStorage.getItem("refreshToken");
        if (storedRefreshToken) {
          setAccessToken(e.newValue);
          setRefreshToken(storedRefreshToken);

          const userResponse = authService.getCurrentUser(e.newValue);
          if (userResponse) {
            setUser(userResponse);
          }
        }
      }

      // Detectar refresh de token em outra aba
      if (
        e.key === "accessToken" &&
        e.newValue &&
        e.oldValue &&
        e.newValue !== e.oldValue
      ) {
        console.log("Token atualizado em outra aba (Storage Event)");
        setAccessToken(e.newValue);

        const userResponse = authService.getCurrentUser(e.newValue);
        if (userResponse) {
          setUser(userResponse);
        }
      }
    };

    // Sincronizar com eventos de storage
    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  // =========================================================================
  // EFEITO 3: Sincronizar com BroadcastChannel (recomendado)
  // =========================================================================
  useEffect(() => {
    let channel: BroadcastChannel | null = null;

    try {
      channel = new BroadcastChannel("auth_channel");

      channel.onmessage = (event) => {
        const { type, payload } = event.data;

        switch (type) {
          case STORAGE_EVENTS.LOGOUT:
            console.log("Logout sincronizado de outra aba (BroadcastChannel)");
            setUser(null);
            setAccessToken(null);
            setRefreshToken(null);
            break;

          case STORAGE_EVENTS.LOGIN:
            console.log("Login sincronizado de outra aba (BroadcastChannel)");
            setAccessToken(payload.accessToken);
            setRefreshToken(payload.refreshToken);
            setUser(payload.user);
            break;

          case STORAGE_EVENTS.TOKEN_REFRESH:
            console.log("Token atualizado em outra aba (BroadcastChannel)");
            setAccessToken(payload.accessToken);
            setRefreshToken(payload.refreshToken);
            break;

          default:
            break;
        }
      };
    } catch (error) {
      console.warn("BroadcastChannel não suportado, usando Storage Events");
    }

    return () => {
      if (channel) {
        channel.close();
      }
    };
  }, []);

  // =========================================================================
  // FUNÇÃO: Login
  // =========================================================================
  const login = useCallback(
    async (username: string, password: string) => {
      setIsLoading(true);
      try {
        // Fazer requisição de login
        const response = await authService.login(username, password);
        const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
          response.data;

        // Validar tokens antes de armazenar
        try {
          authService.setTokens(newAccessToken, newRefreshToken);
        } catch (error) {
          console.error("Erro ao validar tokens:", error);
          throw new Error("Tokens inválidos recebidos do servidor");
        }

        setAccessToken(newAccessToken);
        setRefreshToken(newRefreshToken);

        // Decodificar token para obter dados do utilizador
        const userResponse = authService.getCurrentUser(newAccessToken);
        if (userResponse) {
          setUser(userResponse);

          // Sincronizar com outras abas via BroadcastChannel
          try {
            const channel = new BroadcastChannel("auth_channel");
            channel.postMessage({
              type: STORAGE_EVENTS.LOGIN,
              payload: {
                accessToken: newAccessToken,
                refreshToken: newRefreshToken,
                user: userResponse,
              },
            });
            channel.close();
          } catch {
            // BroadcastChannel não suportado, apenas localStorage
          }
        } else {
          throw new Error("Falha ao decodificar token");
        }
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // =========================================================================
  // FUNÇÃO: Logout
  // =========================================================================
  const logout = useCallback(() => {
    authService.clearTokens();
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);

    // Sincronizar logout com outras abas via BroadcastChannel
    try {
      const channel = new BroadcastChannel("auth_channel");
      channel.postMessage({
        type: STORAGE_EVENTS.LOGOUT,
      });
      channel.close();
    } catch {
      // BroadcastChannel não suportado, apenas localStorage
    }
  }, []);

  // =========================================================================
  // FUNÇÃO: Refresh de Token
  // =========================================================================
  const refreshAccessToken = useCallback(async () => {
    if (!refreshToken) {
      logout();
      throw new Error("No refresh token available");
    }

    try {
      // Fazer requisição de refresh
      const response = await authService.refresh(refreshToken);
      const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
        response.data;

      // Validar tokens antes de armazenar
      authService.setTokens(newAccessToken, newRefreshToken);
      setAccessToken(newAccessToken);
      setRefreshToken(newRefreshToken);

      // Atualizar dados do utilizador
      const userResponse = authService.getCurrentUser(newAccessToken);
      if (userResponse) {
        setUser(userResponse);
      }

      // Sincronizar com outras abas via BroadcastChannel
      try {
        const channel = new BroadcastChannel("auth_channel");
        channel.postMessage({
          type: STORAGE_EVENTS.TOKEN_REFRESH,
          payload: {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
          },
        });
        channel.close();
      } catch {
        // BroadcastChannel não suportado, apenas localStorage
      }
    } catch (error) {
      logout();
      throw new Error("Failed to refresh token");
    }
  }, [refreshToken, logout]);

  // =========================================================================
  // VALOR DO CONTEXTO
  // =========================================================================
  const value: AuthContextType = {
    user,
    accessToken,
    refreshToken,
    isAuthenticated:
      !!user && !!accessToken && authService.isAuthenticated(accessToken),
    isLoading,
    login,
    logout,
    refreshAccessToken,
  };

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
};
