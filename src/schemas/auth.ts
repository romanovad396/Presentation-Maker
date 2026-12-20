// Проверка введённых данных для форм логина/регистрации
import { z } from "zod";

const LoginSchema = z.object({
  email: z
    .string()
    .trim()
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Введите корректный email"), // проверка формата
  password: z.string().min(8, "Пароль должен содержать минимум 8 символов"),
});

const RegisterSchema = LoginSchema.extend({
  passwordConfirm: z.string(),
}).refine((values) => values.password === values.passwordConfirm, {
  message: "Пароли не совпадают",
  path: ["passwordConfirm"],
});

type LoginInput = z.infer<typeof LoginSchema>;
type RegisterInput = z.infer<typeof RegisterSchema>;

type AuthFieldErrors = Partial<Record<keyof RegisterInput, string>>; // keyof берёт имена полей. Record связывает каждое имя с сообщением об ошибке

function validateAuth(
  values: RegisterInput,
  isRegistration: boolean,
): AuthFieldErrors {
  const schema = isRegistration ? RegisterSchema : LoginSchema;
  const result = schema.safeParse(values); // возвращает результат проверки

  if (result.success) {
    return {};
  }

  const errors: AuthFieldErrors = {};

  for (const issue of result.error.issues) {
    const field = issue.path[0];

    if (
      field === "email" ||
      field === "password" ||
      field === "passwordConfirm"
    ) {
      errors[field] ??= issue.message; // охраняет первое сообщение для каждого поля
    }
  }

  return errors;
}

export { LoginSchema, RegisterSchema, validateAuth };
export type { LoginInput, RegisterInput, AuthFieldErrors };
