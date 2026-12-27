import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

/**
 * Yetkilendirme gerektiren 2. Kapı (Öğrenci Modu) rotalarını korur.
 */
export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-slate-600 dark:text-slate-300">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600 dark:text-indigo-400" />
        <p className="text-sm font-medium">Oturum doğrulanıyor...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/giris"
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  if (
    Array.isArray(allowedRoles) &&
    allowedRoles.length > 0 &&
    !allowedRoles.includes(user?.role)
  ) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 dark:border-amber-500/30 dark:bg-amber-500/10">
          <h2 className="text-lg font-bold text-amber-900 dark:text-amber-200">
            Yetkisiz Erişim
          </h2>
          <p className="mt-2 text-sm text-amber-800 dark:text-amber-300">
            Bu sayfayı görüntülemek için gerekli rol yetkisine sahip değilsiniz.
          </p>
        </div>
      </div>
    );
  }

  return children;
}
