import { describe, it, expect } from "vitest";

import {
  addTextObject,
  addImageObject,
  removeObject,
  moveObject,
  resizeObject,
  updateTextObjectStyle,
} from "../functions/objects.js";

import { createPresentation } from "../functions/presentation.js";

describe("addTextObject", () => {
  // объединяет тесты, относящиеся к одной функции
  it("should add a text object", () => {
    // создает один конкретный тест
    const presentation = createPresentation("Моя презентация");
    const slide = presentation.slides[0];
    const result = addTextObject(slide, {
      type: "text",
      content: "Привет",
      x: 10,
      y: 20,
      width: 200,
      height: 50,
      fontFamily: "Arial",
      fontSize: 20,
      fontColor: "#000000",
    });
    expect(result.objects.length).toBe(1);
    expect(result.objects[0].type).toBe("text");
    if (result.objects[0].type === "text") {
      // Проверяем свойства текстового объекта
      expect(result.objects[0].content).toBe("Привет");
    }
    expect(slide.objects.length).toBe(0); // Проверяем, что исходный слайд не изменился
  });
});

describe("addImageObject", () => {
  it("should add an image object", () => {
    const presentation = createPresentation("Моя презентация");
    const slide = presentation.slides[0];
    const result = addImageObject(slide, "image.png", 10, 20, 300, 200);
    expect(result.objects.length).toBe(1);
    expect(result.objects[0].type).toBe("image");
    if (result.objects[0].type === "image") {
      expect(result.objects[0].imageUrl).toBe("image.png");
    }
    expect(slide.objects.length).toBe(0);
  });
});

describe("removeObject", () => {
  it("should remove an object", () => {
    const presentation = createPresentation("Моя презентация");
    const slide = presentation.slides[0];
    const slideWithObject = addImageObject(
      slide,
      "image.png",
      10,
      20,
      300,
      200,
    );
    const objectId = slideWithObject.objects[0].id;
    const result = removeObject(slideWithObject, objectId);
    expect(result.objects.length).toBe(0);
    expect(slideWithObject.objects.length).toBe(1);
  });
});

describe("moveObject", () => {
  it("should move an object", () => {
    const presentation = createPresentation("Моя презентация");
    const slide = presentation.slides[0];
    const slideWithObject = addImageObject(
      slide,
      "image.png",
      10,
      20,
      300,
      200,
    );
    const objectId = slideWithObject.objects[0].id;
    const result = moveObject(slideWithObject, objectId, 100, 150);
    expect(result.objects[0].x).toBe(100);
    expect(result.objects[0].y).toBe(150);
    expect(slideWithObject.objects[0].x).toBe(10);
    expect(slideWithObject.objects[0].y).toBe(20);
  });
});

describe("resizeObject", () => {
  // проверка изменения размера
  it("should resize an object", () => {
    const presentation = createPresentation("Моя презентация");
    const slide = presentation.slides[0];
    const slideWithObject = addImageObject(
      slide,
      "image.png",
      10,
      20,
      300,
      200,
    );
    const objectId = slideWithObject.objects[0].id;
    const result = resizeObject(slideWithObject, objectId, 500, 400);
    expect(result.objects[0].width).toBe(500);
    expect(result.objects[0].height).toBe(400);
    expect(slideWithObject.objects[0].width).toBe(300);
    expect(slideWithObject.objects[0].height).toBe(200);
  });
});

describe("updateTextObjectStyle", () => {
  it("should update text object style", () => {
    const presentation = createPresentation("Моя презентация");
    const slide = presentation.slides[0];
    const slideWithObject = addTextObject(slide, {
      type: "text",
      content: "Привет",
      x: 10,
      y: 20,
      width: 200,
      height: 50,
      fontFamily: "Arial",
      fontSize: 20,
      fontColor: "#000000",
    });
    const objectId = slideWithObject.objects[0].id;
    const result = updateTextObjectStyle(
      slideWithObject,
      objectId,
      "Times New Roman",
      30,
      "#ff0000",
    );
    if (result.objects[0].type === "text") {
      expect(result.objects[0].fontFamily).toBe("Times New Roman");
      expect(result.objects[0].fontSize).toBe(30);
      expect(result.objects[0].fontColor).toBe("#ff0000");
    }
    if (slideWithObject.objects[0].type === "text") {
      expect(slideWithObject.objects[0].fontFamily).toBe("Arial");
      expect(slideWithObject.objects[0].fontSize).toBe(20);
      expect(slideWithObject.objects[0].fontColor).toBe("#000000");
    }
  });
});
