import { describe, it, expect } from "vitest";
import {
  createPresentation,
  updatePresentationName,
  savePresentation,
  loadPresentation,
} from "../functions/presentation.js";

import { addSlide } from "../functions/slide.js";

describe("createPresentation", () => {
  // describe() - создаем группу тестов
  it("should create a presentation with default slide", () => {
    const presentation = createPresentation("My Presentation");
    expect(presentation.name).toBe("My Presentation");
    expect(presentation.slides.length).toBe(1); // length - количество элементов в массиве
  });
});

describe("updatePresentationName", () => {
  it("should update presentation name", () => {
    const presentation = createPresentation("Старая презентация");
    const result = updatePresentationName(presentation, "Новая презентация");
    expect(result.name).toBe("Новая презентация");
    expect(presentation.name).toBe("Старая презентация"); // проверка иммутабельности
  });
});

describe("savePresentation", () => {
  it("should convert presentation to JSON", () => {
    const presentation = createPresentation("Моя презентация");
    const result = savePresentation(presentation);
    expect(result).toContain('"name": "Моя презентация"'); // проверяем, что внутри строки есть указанный текст, а не вся возвращаемая строка
    expect(presentation.name).toBe("Моя презентация");
  });
});

describe("loadPresentation", () => {
  it("should restore presentation from JSON", () => {
    const presentation = createPresentation("Моя презентация");
    const json = savePresentation(presentation);
    const result = loadPresentation(json);
    expect(result.name).toBe("Моя презентация");
    expect(result.slides.length).toBe(1);
  });
});

describe("addSlide", () => {
  // проверка добавления слайда, активный слайд по умолчанию - первый
  it("should add a new slide", () => {
    const presentation = createPresentation("Моя презентация");
    const result = addSlide(presentation, "Слайд 2");
    expect(result.slides.length).toBe(2);
    expect(result.slides[1].name).toBe("Слайд 2");
    expect(presentation.slides.length).toBe(1); // проверка иммутабельности
  });
});
