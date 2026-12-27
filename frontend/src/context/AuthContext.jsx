import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  apiClient,
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setOnSessionExpired,
  setTokens,
} from "../api/client.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const handleSessionExpired = useCallback(() => {
    clearTokens();
    setUser(null);
  }, []);

  const fetchCurrentUser = useCallback(async () => {
    const profile = await apiClient.get("/api/auth/me");
    setUser(profile);
    return profile;
  }, []);

  // Uygulama açılışında kayıtlı JWT varsa kullanıcı oturumunu doğrula/yenile
  useEffect(() => {
    setOnSessionExpired(handleSessionExpired);

    async function initializeAuth() {
      const hasAnyToken = Boolean(getAccessToken() || getRefreshToken());
      if (!hasAnyToken) {
        setIsLoading(false);
        return;
      }

      try {
        await fetchCurrentUser();
      } catch {
        clearTokens();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    initializeAuth();
    return () => setOnSessionExpired(null);
  }, [fetchCurrentUser, handleSessionExpired]);

  const login = useCallback(
    async ({ email, password }) => {
      const tokenData = await apiClient.post(
        "/api/auth/login",
        { email: email.trim(), password },
        { auth: false }
      );
      setTokens(tokenData);
      return fetchCurrentUser();
    },
    [fetchCurrentUser]
  );

  const register = useCallback(
    async ({ fullName, email, password }) => {
      await apiClient.post(
        "/api/auth/register",
        {
          full_name: fullName.trim(),
          email: email.trim(),
          password,
        },
        { auth: false }
      );
      // Kayıt sonrası kullanıcıyı doğrudan oturuma al
      return login({ email, password });
    },
    [login]
  );

  const logout = useCallback(() => {
    clearTokens();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        register,
        logout,
        refreshProfile: fetchCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth yalnızca AuthProvider içinde kullanılabilir.");
  }
  return context;
}
