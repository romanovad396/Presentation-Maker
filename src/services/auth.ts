// Запросы для авторизации пользователей
import { ClientResponseError } from "pocketbase";
import { pb } from "./pocketbase.js";

type User = {
  id: string;
  email: string;
};

async function register(
  email: string,
  password: string,
  passwordConfirm: string,
): Promise<User> {
  return pb.collection<User>("users").create({
    email,
    password,
    passwordConfirm,
  });
}

async function login(email: string, password: string): Promise<User> {
  const result = await pb
    .collection<User>("users")
    .authWithPassword(email, password);

  return result.record; // 	отдаём вызывающему коду запись пользователя
}
function logout(): void {
  pb.authStore.clear();
}

// получение текущего пользователя
function getAuth(): User | null {
  const user = pb.authStore.record; // читаем запись пользователя из хранилища SDK

  if (!pb.authStore.isValid || user?.collectionName !== "users") {
    return null;
  }
  return {
    id: user.id,
    email: user.email,
  };
}

// проверка авторизации
function isAuthenticated(): boolean {
  return getAuth() !== null;
}
function getAuthError(error: unknown, isRegistration: boolean): string {
  // проверяем, что это ошибка SDK
  if (error instanceof ClientResponseError) {
    if (error.status === 0) {
      return "Не удалось связаться с сервером. Проверьте, запущен ли PocketBase.";
    }
    if (
      isRegistration &&
      error.response.data?.email?.code === "validation_not_unique"
    ) {
      return "Пользователь с таким email уже существует.";
    }
    if (isRegistration && error.response.data?.password) {
      return "Пароль не соответствует требованиям сервера. Проверьте минимальную длину пароля в PocketBase.";
    }
    if (!isRegistration && (error.status === 400 || error.status === 401)) {
      return "Неверный email или пароль.";
    }
    if (error.status === 403) {
      return "Сервер запретил операцию. Проверьте настройки коллекции users.";
    }
  }
  return isRegistration
    ? "Не удалось зарегистрироваться. Попробуйте ещё раз."
    : "Не удалось войти. Попробуйте ещё раз.";
}

export { register, login, logout, getAuth, isAuthenticated, getAuthError };
