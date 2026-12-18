import { Navigate } from "react-router-dom";
import { AuthForm } from "../../components/AuthForm/AuthForm.js";
import { useAuth } from "../../hooks/UseAuth/useAuth.js";

function RegisterPage() {
  const userId = useAuth();

  if (userId) {
    return <Navigate to="/" replace />;
  }

  return <AuthForm mode="register" />;
}

export { RegisterPage };
