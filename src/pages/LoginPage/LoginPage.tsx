import { Navigate, useLocation } from "react-router-dom";
import { AuthForm } from "../../components/AuthForm/AuthForm.js";
import { useAuth } from "../../hooks/UseAuth/useAuth.js";

function LoginPage() {
  const userId = useAuth();
  const location = useLocation();

  if (userId) {
    return <Navigate to="/" replace />;
  }

  return (
    <AuthForm
      mode="login"
      message={
        location.state?.registered
          ? "Аккаунт создан. Теперь войдите с вашим email и паролем."
          : undefined
      }
    />
  );
}

export { LoginPage };
