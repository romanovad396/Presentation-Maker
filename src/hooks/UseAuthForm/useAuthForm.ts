// управление формой
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { validateAuth } from "../../schemas/auth.js";
import type { RegisterInput, AuthFieldErrors } from "../../schemas/auth.js";
import { register, login, getAuthError } from "../../services/auth.js";

function useAuthForm(isRegistration: boolean) {
  const navigate = useNavigate();
  const location = useLocation();

  const [values, setValues] = useState<RegisterInput>({
    email: "",
    password: "",
    passwordConfirm: "",
  });
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [error, setError] = useState<string | null>(null); //  начинаем без общего сообщения об ошибке
  const [isSubmitting, setIsSubmitting] = useState(false); //  позже это значение управляет кнопкой и полями
  const submittingRef = useRef(false); // вводим проверку для повторного нажатия

  // Принимаем имя поля и его новый текст
  function changeField(field: keyof RegisterInput, value: string): void {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined })); // убираем старое сообщение только для поля, которое человек редактирует
    setError(null);
  }

  // Обработчик отправки формы, внутри которого будут запросы к серверу
  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault(); // 	отключаем стандартное действие браузера
    if (submittingRef.current) {
      return;
    }

    const errors = validateAuth(values, isRegistration);

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setFieldErrors({});
    setError(null);

    try {
      const email = values.email.trim();

      if (isRegistration) {
        await register(email, values.password, values.passwordConfirm);
        navigate("/login", { replace: true, state: { registered: true } }); // передаёт странице признак успешной регистрации
      } else {
        await login(email, values.password);

        const from = location.state?.from; // адрес перед переходом на /login
        const destination = from
          ? `${from.pathname}${from.search}${from.hash}`
          : "/";

        navigate(destination, { replace: true });
      }
    } catch (requestError) {
      setError(getAuthError(requestError, isRegistration));
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return {
    values,
    fieldErrors,
    error,
    isSubmitting,
    changeField,
    handleSubmit,
  };
}

export { useAuthForm };
