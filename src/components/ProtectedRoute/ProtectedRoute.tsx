// 	Защита страниц от неавторизованных пользователей
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/UseAuth/useAuth.js";

type ProtectedRouteProps = {
  children: ReactNode; //  описывает страницу, которую передаём внутрь <ProtectedRoute>
};

function ProtectedRoute({ children }: ProtectedRouteProps) {
  const location = useLocation(); // получает адрес, который пользователь пытается открыть
  const userId = useAuth();

  if (!userId) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
export { ProtectedRoute };
