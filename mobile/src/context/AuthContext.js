
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import * as SecureStore from "expo-secure-store";

import {
  loginAccount,
  getCurrentAccount,
} from "../services/authService";

const AuthContext = createContext(null);

const TOKEN_KEY = "bapatsa_access_token";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore an existing login session when the app opens.
  useEffect(() => {
    let mounted = true;

    async function restoreSession() {
      try {
        const savedToken = await SecureStore.getItemAsync(TOKEN_KEY);

        if (!savedToken) {
          return;
        }

        try {
          const account = await getCurrentAccount(savedToken);

          if (mounted) {
            setToken(savedToken);
            setUser(account);
          }
        } catch (error) {
          const status = error.response?.status;

          // Delete the token only when authentication is rejected.
          // Preserve it if the server is temporarily unreachable.
          if (status === 401 || status === 422) {
            await SecureStore.deleteItemAsync(TOKEN_KEY);
          }

          if (mounted) {
            setToken(null);
            setUser(null);
          }
        }
      } catch (error) {
        console.error("Session restoration failed:", error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      mounted = false;
    };
  }, []);

  // Login.
  const signIn = async (identifier, password) => {
    const result = await loginAccount(identifier, password);

    if (!result?.access_token || !result?.account) {
      throw new Error("The server returned an invalid login response.");
    }

    const accessToken = result.access_token;

    await SecureStore.setItemAsync(TOKEN_KEY, accessToken);

    setToken(accessToken);
    setUser(result.account);

    return result;
  };

  // Logout.
  const signOut = async () => {
    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    } finally {
      setToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
