import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "../components/ProtectedRoute/ProtectedRoute.js";
import { useAuth } from "../hooks/UseAuth/useAuth.js";
import { LoginPage } from "../pages/LoginPage/LoginPage.js";
import { RegisterPage } from "../pages/RegisterPage/RegisterPage.js";
import { EditorPage } from "../pages/EditorPage/EditorPage.js";
import { PresentationsPage } from "../pages/PresentationsPage/PresentationsPage.js";
import { ViewPage } from "../pages/ViewPage/ViewPage.js";

function AppRoutes() {
  const userId = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        path="/editor/:id?"
        element={
          // войти в редактор после авторизации, без входа, компонент ProtectedRoute перенаправляет тебя на login
          <ProtectedRoute>
            <EditorPage key={userId} />
          </ProtectedRoute>
        }
      />

      <Route
        path="/"
        element={
          // требует входа для просмотра списка
          <ProtectedRoute>
            <PresentationsPage key={userId} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/view/:id"
        element={
          <ProtectedRoute>
            <ViewPage key={userId} />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export { AppRoutes };
