import { useNavigate } from "react-router-dom";
import { logout } from "../../services/auth.js";
import { useAppDispatch } from "../../store/hooks.js";
import { clearPresentation } from "../../store/slices/presentationSlice.js";
import { Button } from "../Button/Button.js";

function LogoutButton() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  function handleLogout(): void {
    logout();
    dispatch(clearPresentation());
    navigate("/login", { replace: true });
  }

  return <Button text="Выйти" onClick={handleLogout} />;
}

export { LogoutButton };
