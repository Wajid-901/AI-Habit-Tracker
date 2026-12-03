import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios.js";
import { signInWithGoogle } from "../config/firebase.js";

const AuthContext = createContext(null);
const getTimeZone = () =>
  Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem("token"))
  );

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const syncUser = async () => {
      try {
        const res = await api.get("/auth/me");
        let currentUser = res.data.user;
        if (currentUser.timeZone !== getTimeZone()) {
          try {
            const updated = await api.put("/auth/profile", {
              timeZone: getTimeZone(),
            });
            currentUser = updated.data.user;
          } catch (error) {
            console.error("Failed to update user timezone:", error);
          }
        }
        setUser(currentUser);
        localStorage.setItem("user", JSON.stringify(currentUser));
      } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    syncUser();
  }, []);

  const persistSession = ({ token, user: nextUser }) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(nextUser));
    setUser(nextUser);
    return nextUser;
  };

  const login = async (email, password) => {
    const res = await api.post("/auth/login", {
      email,
      password,
      timeZone: getTimeZone(),
    });
    return persistSession(res.data);
  };

  const register = async (name, email, password) => {
    const res = await api.post("/auth/register", {
      name,
      email,
      password,
      timeZone: getTimeZone(),
    });
    return persistSession(res.data);
  };

  const loginWithGoogle = async () => {
    const idToken = await signInWithGoogle();
    const res = await api.post("/auth/google", {
      idToken,
      timeZone: getTimeZone(),
    });
    return persistSession(res.data);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    // Navigate directly without clearing React state first so ProtectedRoute
    // does not flash /login before the browser loads "/".
    window.location.replace("/");
  };

  const updateUser = (u) => {
    setUser(u);
    localStorage.setItem("user", JSON.stringify(u));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        loginWithGoogle,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
