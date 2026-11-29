
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";

import { Outlet } from "react-router-dom";
import MyAxios from "../MyAxios";

const AdminSessionContext = createContext(null);

export function AdminSessionProvider() {

  const [session, setSession] = useState({
    user: null,
    checking: true,
    sessionError: "",
    sessionNotice: "",
  });

  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const checkRef = useRef(null);
  const logoutRef = useRef(false);

  /* =====================================
     Felhasználói állapot módosítása
     ===================================== */

  const setUser = useCallback((user) => {
    checkRef.current?.abort();
    checkRef.current = null;

    setSession({
      user,
      checking: false,
      sessionError: "",
      sessionNotice: "",
    });

    setLogoutError("");
  }, []);

  /* =====================================
     Munkamenet ellenőrzése
     ===================================== */

  const refreshSession = useCallback(
    async (background = false) => {

      if (logoutRef.current) return;

      if (background && checkRef.current) return;

      checkRef.current?.abort();

      const controller = new AbortController();
      checkRef.current = controller;

      if (!background) {
        setSession((previous) => ({
          ...previous,
          checking: true,
          sessionError: "",
        }));
      }

      try {

        const { data } = await MyAxios.get("/api/user", {
          signal: controller.signal,
          timeout: 15000,
        });

        if (controller.signal.aborted) return;

        if (data?.id == null) {
          throw new Error("Érvénytelen felhasználói adat.");
        }

        setSession({
          user: data,
          checking: false,
          sessionError: "",
          sessionNotice: "",
        });

      } catch (error) {

        if (controller.signal.aborted) return;

        if (error.response?.status === 401) {

          setSession((previous) => ({
            user: null,
            checking: false,
            sessionError: "",
            sessionNotice: previous.user
              ? "A munkameneted lejárt vagy megszűnt. Jelentkezz be újra."
              : previous.sessionNotice,
          }));

          setLogoutError("");

        } else if (!background) {

          setSession({
            user: null,
            checking: false,
            sessionError:
              "A munkamenet ellenőrzése nem sikerült.",
            sessionNotice: "",
          });

        }

      } finally {

        if (checkRef.current === controller) {
          checkRef.current = null;
        }

      }
    },
    []
  );

  /* =====================================
     Munkamenet kézi újratöltése
     ===================================== */

  const reloadSession = useCallback(() => {
    refreshSession(false);
  }, [refreshSession]);

  /* =====================================
     Első betöltés
     ===================================== */

  useEffect(() => {

    reloadSession();

    return () => {
      checkRef.current?.abort();
      checkRef.current = null;
    };

  }, [reloadSession]);

  /* =====================================
     Ellenőrzés a böngészőlapra visszatérve
     ===================================== */

  const userId = session.user?.id;

  useEffect(() => {

    if (userId == null) return;

    const checkOnReturn = () => {
      if (document.visibilityState === "visible") {
        refreshSession(true);
      }
    };

    window.addEventListener("focus", checkOnReturn);

    document.addEventListener(
      "visibilitychange",
      checkOnReturn
    );

    return () => {

      window.removeEventListener(
        "focus",
        checkOnReturn
      );

      document.removeEventListener(
        "visibilitychange",
        checkOnReturn
      );

    };

  }, [userId, refreshSession]);

  /* =====================================
     Adminisztrátori API-hibák kezelése
     ===================================== */

  useEffect(() => {

    const interceptor =
      MyAxios.interceptors.response.use(

        (response) => response,

        (error) => {

          const status = error.response?.status;

          if (
            error.config?.adminRequest === true &&
            [401, 403, 419].includes(status)
          ) {
            refreshSession(true);
          }

          return Promise.reject(error);

        }
      );

    return () => {
      MyAxios.interceptors.response.eject(interceptor);
    };

  }, [refreshSession]);

  /* =====================================
     Közös kijelentkezési funkció
     ===================================== */

  const logout = useCallback(async () => {

    if (logoutRef.current) return false;

    logoutRef.current = true;

    checkRef.current?.abort();
    checkRef.current = null;

    setLoggingOut(true);
    setLogoutError("");

    try {

      await MyAxios.get("/sanctum/csrf-cookie", {
        timeout: 15000,
      });

      await MyAxios.post("/logout", {}, {
        timeout: 15000,
      });

      setUser(null);

      return true;

    } catch (error) {

      if (error.response?.status === 401) {
        setUser(null);
        return true;
      }

      setLogoutError(
        "A kijelentkezés nem sikerült. Próbáld meg újra."
      );

      return false;

    } finally {

      logoutRef.current = false;
      setLoggingOut(false);

    }

  }, [setUser]);

  /* =====================================
     Context Provider
     ===================================== */

  return (
    <AdminSessionContext.Provider
      value={{
        ...session,
        setUser,
        reloadSession,
        logout,
        loggingOut,
        logoutError,
        isAdmin: session.user?.is_admin === true,
      }}
    >
      <Outlet />
    </AdminSessionContext.Provider>
  );
}

export function useAdminSession() {

  const context = useContext(AdminSessionContext);

  if (!context) {
    throw new Error(
      "Az AdminSessionProvider nem érhető el."
    );
  }

  return context;
}
