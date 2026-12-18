// помогает заново создать страницу редактора при смене аккаунта
import { useLocation } from "react-router-dom";
import { getAuth } from "../../services/auth.js";

function useAuth(): string | null {
  useLocation(); // связывает хук с текущим маршрутом

  return getAuth()?.id ?? null;
}

export { useAuth };
