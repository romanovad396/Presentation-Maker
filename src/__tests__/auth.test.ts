import { describe, expect, it } from "vitest";
import { validateAuth } from "../schemas/auth.js";

const values = {
  email: " student@example.com ",
  password: "12345678",
  passwordConfirm: "12345678",
};

describe("Валидация формы авторизации", () => {
  it("выявляет некорректный email", () => {
    const errors = validateAuth({ ...values, email: "student" }, false);

    expect(errors.email).toBe("Введите корректный email");
  });

  it("выявляет слишком короткий пароль", () => {
    const errors = validateAuth({ ...values, password: "1234567" }, false);

    expect(errors.password).toBeTruthy();
  });

  it("сравнивает пароли только при регистрации", () => {
    const input = { ...values, passwordConfirm: "87654321" };

    expect(validateAuth(input, true).passwordConfirm).toBe(
      "Пароли не совпадают",
    );
    expect(validateAuth(input, false)).toEqual({});
  });

  it("принимает корректные данные с пробелами по краям email", () => {
    expect(validateAuth(values, true)).toEqual({});
  });
});
