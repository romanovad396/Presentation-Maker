import { Link } from "react-router-dom";
import { useAuthForm } from "../../hooks/UseAuthForm/useAuthForm.js";
import styles from "./AuthForm.module.css";

type AuthFormProps = {
  mode: "login" | "register";
  message?: string;
};

function AuthForm({ mode, message }: AuthFormProps) {
  const isRegistration = mode === "register";
  const {
    values,
    fieldErrors,
    error,
    isSubmitting,
    changeField,
    handleSubmit,
  } = useAuthForm(isRegistration);

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <div className={styles.brand}>Presentation Maker</div>
        <h1 className={styles.title}>
          {isRegistration ? "Создать аккаунт" : "Вход"}
        </h1>
        <p className={styles.description}>
          {isRegistration
            ? "Зарегистрируйтесь, чтобы работать с презентациями."
            : "Войдите в свой аккаунт, чтобы открыть редактор."}
        </p>
        {message && (
          <p className={styles.success} role="status">
            {message}
          </p>
        )}
        <form
          className={styles.form}
          onSubmit={handleSubmit}
          noValidate
          aria-busy={isSubmitting} // форма обрабатывает запрос
        >
          <label className={styles.field} htmlFor="auth-email">
            Email
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={values.email}
              disabled={isSubmitting}
              onChange={(event) => changeField("email", event.target.value)}
              aria-invalid={Boolean(fieldErrors.email)} // превращаем наличие ошибки в true или false
              aria-describedby={fieldErrors.email ? "email-error" : undefined} // Если есть ошибка, связываем поле с текстом сообщения по ID
            />
            {fieldErrors.email && (
              <span id="email-error" className={styles.fieldError}>
                {fieldErrors.email}
              </span>
            )}
          </label>
          <label className={styles.field} htmlFor="auth-password">
            Пароль
            <input
              id="auth-password"
              name="password"
              type="password"
              minLength={8}
              required
              // autoComplete помогают браузеру правильно распознавать email, существующий пароль и новый пароль
              autoComplete={
                isRegistration ? "new-password" : "current-password"
              }
              value={values.password}
              disabled={isSubmitting}
              onChange={(event) => changeField("password", event.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? "password-error" : undefined
              }
            />
            {fieldErrors.password && (
              <span id="password-error" className={styles.fieldError}>
                {fieldErrors.password}
              </span>
            )}
          </label>
          {isRegistration && (
            <label className={styles.field} htmlFor="auth-password-confirm">
              Повторите пароль
              <input
                id="auth-password-confirm"
                name="passwordConfirm"
                type="password"
                autoComplete="new-password"
                required
                value={values.passwordConfirm}
                disabled={isSubmitting}
                onChange={(event) =>
                  changeField("passwordConfirm", event.target.value)
                }
                aria-invalid={Boolean(fieldErrors.passwordConfirm)}
                aria-describedby={
                  fieldErrors.passwordConfirm
                    ? "password-confirm-error"
                    : undefined
                }
              />
              {fieldErrors.passwordConfirm && (
                <span id="password-confirm-error" className={styles.fieldError}>
                  {fieldErrors.passwordConfirm}
                </span>
              )}
            </label>
          )}
          {error && (
            // выводит общую ошибку от сервера
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          <button
            type="submit"
            className={styles.submit}
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "Подождите…"
              : isRegistration
                ? "Зарегистрироваться"
                : "Войти"}
          </button>
        </form>
        <p className={styles.footer}>
          {isRegistration ? "Уже есть аккаунт? " : "Нет аккаунта? "}
          <Link to={isRegistration ? "/login" : "/register"}>
            {isRegistration ? "Войти" : "Зарегистрироваться"}
          </Link>
        </p>
      </section>
    </main>
  );
}

export { AuthForm };
